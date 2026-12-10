# Procedural candle flame, blow-out and smoke, composited at a tracked wick position.
import json, numpy as np, cv2
W, H = 1080, 1920
tips = {int(k): v for k, v in json.load(open("tips.json")).items()}
ks = sorted(tips)
arrx = np.array([tips[k][0] for k in ks], float); arry = np.array([tips[k][1] for k in ks], float)
k3 = np.ones(3) / 3
arrx = np.convolve(np.pad(arrx, 1, mode="edge"), k3, "valid"); arry = np.convolve(np.pad(arry, 1, mode="edge"), k3, "valid")
TIP = {k: (arrx[j], arry[j]) for j, k in enumerate(ks)}
ON, BLOW, OUT = 223, 249, 256          # lit (the real flame catches at 223), starts blowing, flame gone
# the tracked point sits ~6 px left of and ~8 px below the real wick (measured on the white candle top, frames 234-262);
# 247-250 add the lag of the fast upward move (motion blur)
WICK_DY = {247: -3, 248: -7, 249: -7, 250: -5, 251: -1}
def wick(i):
    tx, ty = TIP[i]; return tx + 6, ty - 8 + WICK_DY.get(i, 0)
rng = np.random.default_rng(3)
def smooth_noise(n, s):
    x = rng.normal(0, 1, n + 40); x = np.convolve(x, np.ones(s) / s, "same"); return x[20:20 + n] / (x.std() + 1e-6)
N = 500
nh, ns, nb = smooth_noise(N, 4), smooth_noise(N, 6), smooth_noise(N, 3)
S4 = 4                                  # supersampling for the flame sprite
def flame_sprite(h, w, lean, warm):
    """RGBA float sprite, base of the flame at the bottom centre (cx, by)"""
    CW, CH = 140, 200
    yy, xx = np.mgrid[0:CH * S4, 0:CW * S4] / S4
    cx, by = CW / 2, CH - 40
    t = (by - yy) / h                                    # 0 at base, 1 at tip
    lx = cx + lean * np.clip(t, 0, 1) ** 1.6             # tip bends with the lean
    half = w * np.clip(t, 0, 1) ** 0.42 * np.clip(1 - t, 0, 1) ** 0.95 * 1.9
    d = np.abs(xx - lx) / np.maximum(half, 1e-3)
    inside = np.clip(1.15 - d, 0, 1) * (t > -0.08) * (t < 1.0)
    base_fade = np.clip((t + 0.08) / 0.22, 0, 1)
    tip_fade = np.clip((1 - t) / 0.35, 0, 1)
    a = np.clip(inside * 1.4, 0, 1) * base_fade * (0.35 + 0.65 * tip_fade)
    core = np.clip(1 - d * 1.6, 0, 1) * np.clip(1 - np.abs(t - 0.32) / 0.38, 0, 1)
    col = np.zeros(xx.shape + (3,))
    orange = np.array([255, 150 - 30 * warm, 45]); yellow = np.array([255, 214, 120]); white = np.array([255, 250, 228])
    mix = np.clip(t * 1.1 + d * 0.5, 0, 1)[..., None]
    col = yellow * (1 - mix) + orange * mix
    col = col * (1 - core[..., None]) + white * core[..., None]
    blue = np.clip(1 - np.abs(t - 0.02) / 0.1, 0, 1) * np.clip(1 - d, 0, 1) * 0.55 * (1 - warm)
    col = col * (1 - blue[..., None]) + np.array([90, 130, 255]) * blue[..., None]
    rgba = np.dstack([col, a * 255]).astype(np.float32)
    rgba = cv2.resize(rgba, (CW, CH), interpolation=cv2.INTER_AREA)
    return rgba, (CW / 2, CH - 40)
smoke = []                               # particles: x, y, age, vx, phase
REF = None                               # flame-free frame used to erase the real flame
def set_ref(frame_rgb): 
    global REF; REF = frame_rgb.astype(np.float32)
def apply(img, i):
    """img: HxWx3 float32 RGB (0..255). returns img"""
    if i < ON or i not in TIP: return img
    tx, ty = TIP[i]
    # hand-over from the real flame to ours: the real one fades out while ours fades in over 223-227 (no hard cut)
    r = float(np.clip((i - ON + 1) / 4, 0, 1))
    if 223 <= i <= 238 and REF is not None:   # (221-222: the lighter flame stays untouched, as filmed)
        # find the real flame: compare with the flame-free frame aligned on the CANDLE (so the candle cancels out),
        # then fill those pixels from the current frame's own surroundings (inpaint) - no pasted patch, no second candle
        rx, ry = TIP[240]; dx, dy = int(round(tx - rx)), int(round(ty - ry))
        x0, y0 = int(tx) - 40, int(ty) - 80; x1, y1 = int(tx) + 64, int(ty) + 22
        cur = img[y0:y1, x0:x1]; ref = REF[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        if ref.shape == cur.shape:
            lum = cur.mean(2)
            core = ((lum - ref.mean(2) > 40) & (lum > 205)).astype(np.uint8)       # the flame itself: much brighter than the clean frame
            n, lab, st, cen = cv2.connectedComponentsWithStats(core)
            wx, wy = tx + 6 - x0, ty - 8 - y0                                     # real wick inside the window
            keep = [j for j in range(1, n) if st[j][4] >= 8 and np.hypot(cen[j][0] - wx, cen[j][1] - wy) < 40]
            m = np.isin(lab, keep).astype(np.uint8)
            m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))  # + its glow halo
            # fill with the clean frame aligned on the candle (the flame sat on the candle top), matched in brightness
            ring = (cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0) & (m == 0)
            fill = ref.copy()
            if ring.sum() > 10: fill += (cur[ring].mean(0) - ref[ring].mean(0)) * 0.7
            mm = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.0) * r)[..., None]
            img[y0:y1, x0:x1] = cur * (1 - mm) + fill * mm
    tx, ty = wick(i)                          # our flame, ember and smoke sit exactly on the real wick
    if i < OUT:
        k = i - ON; f = 1.0
        h = 46 * (1 + 0.07 * nh[k]); w = 7.2 * (1 + 0.05 * ns[k]); lean = 2.5 * nb[k]; warm = 0.0
        if k < 4: h *= (1.32, 1.2, 1.1, 1.04)[k]; w *= (1.45, 1.3, 1.15, 1.05)[k]; lean -= (8, 4, 2, 0)[k]   # catching: bigger, then settles
        if i >= BLOW:
            p = (i - BLOW) / (OUT - BLOW)                              # blown: leans, shrinks, darkens, flickers
            lean = 6 + 30 * p + 6 * nb[k]; h *= (1 - 0.65 * p) * (1 + 0.25 * nh[k + 7]); w *= 1 - 0.3 * p; warm = p; f = 1 - p ** 1.3
        # motion lag: the flame trails the candle's movement (lean against velocity, stretch when moving up)
        px, py = wick(i - 1) if i - 1 in TIP else (tx, ty); vx, vy = tx - px, ty - py
        lean += float(np.clip(-1.3 * vx, -14, 14)); h *= float(np.clip(1 - 0.012 * vy, 0.85, 1.2))
        spr, (ox, oy) = flame_sprite(h, w, lean, warm)
        x0, y0 = int(round(tx - ox)), int(round(ty - 1 - oy))
        hh, ww = spr.shape[:2]
        if 0 <= x0 and x0 + ww < W and 0 <= y0 and y0 + hh < H:
            yy = np.arange(hh, dtype=np.float32)[:, None]
            base = np.clip((oy - yy) / (0.24 * h), 0.25, 1.0)        # dim, see-through base so the wick shows
            a = (spr[..., 3] / 255 * base * f)[..., None]
            blue = (np.clip(1 - (oy - yy) / (0.18 * h), 0, 1) * 0.35 * (1 - warm))[..., None]
            col = spr[..., :3] * (1 - blue) + np.array([120, 140, 230], np.float32) * blue
            grain = rng.normal(0, 5, (hh, ww, 1)).astype(np.float32) * a
            reg = img[y0:y0 + hh, x0:x0 + ww]
            comp = reg * (1 - a) + (col + grain) * a
            bloom = cv2.GaussianBlur(col * a, (0, 0), 4.5) * 0.55     # soft lens bloom, screen-blended
            img[y0:y0 + hh, x0:x0 + ww] = 255 - (255 - comp) * (1 - np.clip(bloom / 255, 0, 1))
        # faint warm light on the scene around the flame
        gl = 0.10 * f * (1 + 0.12 * nh[k])
        R = 90; gx0, gy0 = int(tx + lean * 0.5 - R), int(ty - 22 - R)
        yy, xx = np.mgrid[0:2 * R, 0:2 * R]
        g = np.exp(-((xx - R) ** 2 + (yy - R) ** 2) / (2 * (R * 0.32) ** 2)) * gl
        sx0, sy0 = max(0, gx0), max(0, gy0); sx1, sy1 = min(W, gx0 + 2 * R), min(H, gy0 + 2 * R)
        gg = g[sy0 - gy0:sy1 - gy0, sx0 - gx0:sx1 - gx0][..., None]
        reg = img[sy0:sy1, sx0:sx1]
        img[sy0:sy1, sx0:sx1] = reg + (np.array([255, 170, 90]) - reg * 0.35) * gg
    # ember and smoke after the blow
    if i >= OUT - 1:
        e = i - (OUT - 1)
        if e < 30:
            amp = (1 - e / 30) ** 1.5
            em = np.zeros((H, W), np.float32); cv2.circle(em, (int(tx), int(ty)), 3, float(amp), -1, lineType=cv2.LINE_AA)
            em = cv2.GaussianBlur(em, (0, 0), 1.5)[..., None]
            img[:] = img * (1 - em) + np.array([255, 120, 40], np.float32) * em
        if e < 34:
            for _ in range(2): smoke.append([tx + rng.normal(0, 0.4), ty - 2, 0, rng.normal(0, 0.08), e * 1.0, max(0.25, 1 - e / 34)])
    if smoke:
        lay = np.zeros((H, W), np.float32)
        for p in smoke:
            p[2] += 1; age = p[2]
            p[1] -= 2.4 + 0.02 * age; p[0] += p[3] + 1.4 * np.sin(p[4] * 0.2 + age * 0.21) * min(1, age / 10)
            r = 1.1 + age * 0.09; a = p[5] * 0.55 * np.exp(-age / 24)
            if a > 0.004 and 0 < p[0] < W and 0 < p[1] < H: cv2.circle(lay, (int(p[0]), int(p[1])), int(r), float(a), -1, lineType=cv2.LINE_AA)
        smoke[:] = [p for p in smoke if p[2] < 90]
        lay = np.clip(cv2.GaussianBlur(lay, (0, 0), 1.8), 0, 0.45)[..., None]
        img[:] = 255 - (255 - img) * (1 - lay * np.array([0.80, 0.79, 0.77], np.float32))      # smoke only lightens, no colour cast
    return img
