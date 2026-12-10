# Distant fireworks over the sea, behind him, after he blows the candle out and turns around.
# Particles are simulated in background coordinates (pinned to the sky with the measured camera motion),
# drawn as short motion streaks, bloomed, and screen-blended only where the person mask says "background".
import numpy as np, cv2
W, H = 1080, 1920
_d = np.load("fw_masks.npz")
IDX = {int(k): j for j, k in enumerate(_d["idx"])}; MASKS = _d["m"]; SHIFT = _d["s"]
HORIZON = 985                                   # sea line at frame 280 (y, full res)
PAL = {"gold": (255, 165, 55), "white": (255, 236, 200), "red": (255, 55, 40), "pink": (255, 70, 160),
       "green": (90, 255, 140), "violet": (150, 110, 255)}
# (burst frame, x, y at frame 280, radius px, colour, second colour or None, particles, crackle)
BURSTS = [(298, 260, 560, 210, "gold", None, 170, True), (311, 160, 420, 170, "red", "white", 140, False),
          (322, 420, 470, 190, "pink", None, 150, False), (333, 760, 380, 230, "gold", "white", 190, True),
          (344, 230, 640, 150, "green", None, 120, False), (353, 900, 560, 180, "violet", "pink", 150, False),
          (362, 560, 330, 240, "white", "gold", 200, True), (372, 120, 520, 170, "red", None, 140, False),
          (381, 820, 470, 200, "gold", None, 170, True), (389, 380, 400, 210, "pink", "violet", 170, False)]
RISE = 16                                       # frames of the launch trail before each burst
rng = np.random.default_rng(11)
SIM = []                                        # per burst: positions[t, n, 2], brightness[t, n], colours[n, 3]
for (f0, x, y, R, c1, c2, n, crackle) in BURSTS:
    T = 64
    u = rng.normal(size=(n, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True)
    sp = R * 0.15 * np.clip(rng.normal(1.0, 0.13, n), 0.55, 1.3)              # uneven shell: not a perfect ball
    v = u[:, :2] * sp[:, None] + rng.normal(0, 0.25, (n, 2))
    p = np.zeros((n, 2)); pos = np.zeros((T, n, 2)); br = np.zeros((T, n))
    life = rng.gamma(9, 5.0, n).clip(24, 62)
    for t in range(T):
        pos[t] = p
        a = np.clip(1 - t / life, 0, 1) ** 1.6 * (1 - np.exp(-(t + 1) / 1.5))
        if crackle: a = a * np.where((t > life * 0.5) & (rng.random(n) < 0.5), rng.uniform(0.0, 2.2, n), 1)
        else: a = a * rng.uniform(0.85, 1.1, n)                                # slight shimmer
        br[t] = a
        p = p + v; v = v * 0.9; v[:, 1] += 0.13; v[:, 0] += 0.02          # drag, gravity, light wind
    col = np.array([PAL[c1]] * n, np.float32)
    if c2: col[rng.random(n) < 0.4] = PAL[c2]
    SIM.append((pos + np.array([x, y]), br, col))
TRAIL = 8                                       # long-exposure streaks
def _layer(i):
    L = np.zeros((H, W, 3), np.float32); flash = []
    s = SHIFT[IDX[i]]
    for (f0, x, y, R, c1, c2, n, crackle), (pos, br, col) in zip(BURSTS, SIM):
        # launch trail: a dim rising spark with a short tail, slightly wobbling
        if f0 - RISE <= i < f0:
            k = i - (f0 - RISE); fr = k / RISE
            yy = HORIZON + 40 - (HORIZON + 40 - y) * (1 - (1 - fr) ** 2); xx = x + 6 * np.sin(k * 0.7) * (1 - fr)
            for j in range(5):
                q = max(0, fr - j * 0.03); ty = HORIZON + 40 - (HORIZON + 40 - y) * (1 - (1 - q) ** 2)
                cv2.circle(L, (int(xx + s[0]), int(ty + s[1])), 1, tuple(float(c) * (0.55 - j * 0.1) for c in PAL["gold"]), -1, cv2.LINE_AA)
        t = i - f0
        if 0 <= t < pos.shape[0]:
            if t < 3: flash.append((x + s[0], y + s[1], (1 - t / 3), PAL[c1]))
            if t < 2:
                cv2.circle(L, (int(x + s[0]), int(y + s[1])), 3 - t, (255, 250, 235), -1, cv2.LINE_AA)
            hot = max(0.0, 1 - t / 3)                                           # white-hot right after the burst
            for j in range(pos.shape[1]):
                if br[t, j] < 0.03: continue
                cj = col[j] * (1 - hot) + np.array([255, 245, 225]) * hot
                for k in range(min(TRAIL, t)):
                    g = br[t - k, j] * 0.5 * (1 - k / TRAIL) ** 2.2
                    if g < 0.02: break
                    c = tuple(float(v) * min(1.0, g) for v in cj * (1 - 0.25 * k / TRAIL))
                    p0 = (int(pos[t - k - 1, j, 0] + s[0]), int(pos[t - k - 1, j, 1] + s[1]))
                    p1 = (int(pos[t - k, j, 0] + s[0]), int(pos[t - k, j, 1] + s[1]))
                    cv2.line(L, p0, p1, c, 1, cv2.LINE_AA)
                hb = br[t, j] * 1.6                                                 # the bright star at the head
                cv2.circle(L, (int(pos[t, j, 0] + s[0]), int(pos[t, j, 1] + s[1])), 1, tuple(float(v) * hb for v in cj), -1, cv2.LINE_AA)
            if t > 3: flash.append((x + s[0], y + s[1] + t * 1.5, 0.35 * max(0, 1 - t / 40), PAL[c1]))
    return L, flash

def apply(img, i):
    """img: HxWx3 float32 RGB 0..255"""
    if i not in IDX: return img
    L, flash = _layer(i)
    if not flash and L.max() == 0: return img
    L = cv2.GaussianBlur(L, (0, 0), 0.8)                                       # distant = slightly soft
    L = L + cv2.GaussianBlur(L, (0, 0), 3) * 1.1 + cv2.GaussianBlur(L, (0, 0), 18) * 0.45   # bloom
    yy, xx = np.mgrid[0:H:8, 0:W:8].astype(np.float32)
    glow = np.zeros(yy.shape + (3,), np.float32)                              # the burst lights up the dusk sky a little
    for (fx, fy, k, c) in flash:
        g = np.exp(-((xx - fx) ** 2 + (yy - fy) ** 2) / (2 * 320 ** 2)) * k * 0.10
        glow += g[..., None] * np.array(c, np.float32)
    L = L + cv2.resize(glow, (W, H))
    s = SHIFT[IDX[i]]
    # drifting smoke left by each shell, faintly lit by the bursts
    sm = np.zeros(yy.shape, np.float32)
    for (f0, x, y, R, *_r) in BURSTS:
        t = i - f0
        if t > 2:
            g = np.exp(-((xx - (x + s[0] + t * 0.6)) ** 2 + (yy - (y + s[1] + 15 - t * 0.3)) ** 2) / (2 * (R * 0.55 + t * 0.8) ** 2))
            sm += g * min(1, t / 10) * 0.10 * np.exp(-max(0, t - 30) / 60)
    sm = cv2.resize(np.clip(sm, 0, 0.18), (W, H))[..., None]
    lit = np.clip(L.mean(2, keepdims=True) / 255 * 3, 0, 1)
    smoke_col = np.array([150, 145, 155], np.float32) * (0.55 + 0.45 * lit)
    # soft reflection on the sea right below the horizon
    hz = int(HORIZON + s[1]); refl = np.zeros_like(L)
    band = L[max(0, hz - 260):hz][::-1]
    if len(band): refl[hz:hz + len(band)] = cv2.GaussianBlur(cv2.resize(band, (W, len(band))), (0, 0), sigmaX=6, sigmaY=14) * 0.12
    sky = np.clip((HORIZON + s[1] - np.arange(H, dtype=np.float32)) / 40, 0, 1)[:, None, None]   # only above the sea line
    person = cv2.resize(MASKS[IDX[i]].astype(np.float32), (W, H))
    person = cv2.GaussianBlur(np.clip((person - 0.25) / 0.5, 0, 1), (0, 0), 2)[..., None]
    L = L * 0.85
    k = np.clip(L / 255, 0, 1) * sky * (1 - person)
    smk = sm * sky * (1 - person)
    img = img * (1 - smk) + smoke_col * smk                                          # smoke
    sea = (1 - sky) * (1 - person) * np.clip((np.arange(H, dtype=np.float32)[:, None, None] - hz) / 10, 0, 1)
    k = k + np.clip(refl / 255, 0, 1) * sea
    k = np.clip(k + rng.normal(0, 0.012, k.shape[:2])[..., None] * (k > 0.02), 0, 1)   # match the video grain
    return 255 - (255 - img) * (1 - k)
