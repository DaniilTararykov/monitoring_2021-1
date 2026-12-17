"""Three reels from six stills in the looks the client picked from the December set, with the sound of those reels:
  yellow  - ref1 look: yellow 9:16 background, a centred 4:3 window that grows 29% -> 85% in 5 fps steps, then
            cuts; a fast flip-through burst at 7.3-7.97 s like the reference
  white   - ref3 look: near-white 9:16 background, one picture per segment, every tile's size and position copied
            from the reference layout (ref3_layout.json)
  swap    - ref5 look: 4:3 full frame, 3x3 mosaic intro, each next picture peeks in as a small window in a corner,
            grows and takes over while the old one shrinks away; 6 fps steps
Every photo is shown whole, in its own proportions (fitted inside the window / tile, never cropped).

  python december_six_stills_styles.py <img_dir> <style> <audio_src.mp4> <out.mp4> [layout.json]
"""
import json, math, subprocess, sys
import numpy as np
from PIL import Image

IMG, STYLE, AUD, OUT = sys.argv[1:5]
FILES = {"selfie": "1-selfie.jpg", "watercolor": "2-watercolor.jpg", "lamps": "3-lamps.jpg", "tree": "4-tree.jpg",
         "glitter": "5-glitter.jpg", "red": "6-red.jpg"}
SRC = {k: Image.open(f"{IMG}/{v}").convert("RGB") for k, v in FILES.items()}
# pictures: whole photos and details cut from them (region x0 y0 x1 y1 as fractions)
PIC = {
    "selfie": ("selfie", (0, 0, 1, 1)), "face": ("selfie", (0.42, 0.12, 1, 0.78)), "hand": ("selfie", (0, 0.45, 0.38, 0.86)),
    "water": ("watercolor", (0, 0, 1, 1)), "eyes": ("watercolor", (0.12, 0.05, 0.78, 0.8)),
    "lamps": ("lamps", (0, 0, 1, 1)), "bulb": ("lamps", (0.22, 0.17, 0.62, 0.55)), "frame": ("lamps", (0.52, 0.42, 0.9, 0.8)),
    "tree": ("tree", (0, 0, 1, 1)), "lights": ("tree", (0.45, 0.05, 1, 0.5)),
    "glitter": ("glitter", (0, 0, 1, 1)), "swirl": ("glitter", (0.1, 0.1, 0.7, 0.55)),
    "red": ("red", (0, 0, 1, 1)), "lips": ("red", (0.18, 0.22, 0.85, 0.66)),
}


def pic(name, w, h, boil=0):
    """the picture cropped to w:h inside its region (centred), 'boil' = tiny alternate crop for stop-motion"""
    still, (x0, y0, x1, y1) = PIC[name]; im = SRC[still]; iw, ih = im.size
    rx0, ry0, rw, rh = x0 * iw, y0 * ih, (x1 - x0) * iw, (y1 - y0) * ih
    ar = w / h
    cw, ch = (rh * ar, rh) if rw / rh > ar else (rw, rw / ar)
    if cw > iw: cw, ch = iw, iw / ar
    if ch > ih: cw, ch = ih * ar, ih
    z = 1 - 0.018 * boil
    cw, ch = cw * z, ch * z
    cx, cy = rx0 + rw / 2 + boil * 0.006 * iw, ry0 + rh / 2 - boil * 0.004 * ih
    x = min(max(cx - cw / 2, 0), iw - cw); y = min(max(cy - ch / 2, 0), ih - ch)
    return np.asarray(im.crop((int(x), int(y), int(x + cw), int(y + ch))).resize((w, h), Image.LANCZOS))


def fit(name, bw, bh):
    """the whole photo, own proportions, as large as fits in bw x bh"""
    im = SRC[PIC[name][0]]; iw, ih = im.size; sc = min(bw / iw, bh / ih)
    w, h = max(2, int(iw * sc) // 2 * 2), max(2, int(ih * sc) // 2 * 2)
    return np.asarray(im.resize((w, h), Image.LANCZOS))


def put(canvas, img, cx, cy):
    h, w = img.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); canvas[y:y + h, x:x + w] = img


fcache = {}
def F(name, bw, bh):
    k = (name, bw, bh)
    if k not in fcache:
        if len(fcache) > 300: fcache.clear()
        fcache[k] = fit(name, bw, bh)
    return fcache[k]


cache = {}
def P(name, w, h, boil=0):
    k = (name, w, h, boil)
    if k not in cache:
        if len(cache) > 400: cache.clear()
        cache[k] = pic(name, w, h, boil)
    return cache[k]


def encoder(W, H, FPS, END):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-t", str(END), "-i", AUD, "-map", "0:v", "-map", "1:a",
                             "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow",
                             "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", str(END),
                             "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)


if STYLE == "yellow":
    W, H, FPS, HOLD, END = 1080, 1920, 30, 6, 9.32
    BG = (252, 226, 114); RT = (7.3, 7.97)
    CUTS = [0, 1.4, 2.4, 3.2, 5.0, 6.0, 6.8, 7.2, END]
    SHOTS = ["selfie", "glitter", "lamps", "water", "red", "tree", "lamps", "selfie"]
    BURST = ["red", "water", "glitter", "tree", "lamps", "selfie"]
    FW = 922
    enc = encoder(W, H, FPS, END)
    for i in range(int(round(END * FPS))):
        t = i / FPS; rt = RT[0] <= t < RT[1]
        tq = t if rt else (i // HOLD) * HOLD / FPS
        s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6)
        name = BURST[(i // 2) % len(BURST)] if rt else SHOTS[s]
        g = 0.29 + 0.56 * min(1.0, tq / 2.8)               # grows to a box 85 % wide, 62 % high
        canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG
        put(canvas, F(name, int(W * g), int(H * 0.62 * g / 0.85)), W / 2, H / 2)
        enc.stdin.write(canvas.tobytes())

elif STYLE == "yellowlive":
    # the yellow look exactly as before (centred window growing in 5 fps steps, same cuts, burst, whole photos),
    # but every photo is alive inside its frame: tree lights twinkle, bulbs flicker and glow, glitter sparkles and
    # flows, the paintings "breathe" (slow liquid warp), the selfie drifts like a hand-held shot.
    import cv2
    W, H, FPS, HOLD, END = 1080, 1920, 30, 6, 9.32
    BG = (252, 226, 114); RT = (7.3, 7.97)
    CUTS = [0, 1.4, 2.4, 3.2, 5.0, 6.0, 6.8, 7.2, END]
    SHOTS = ["selfie", "glitter", "lamps", "water", "red", "tree", "lamps", "selfie"]
    BURST = ["red", "water", "glitter", "tree", "lamps", "selfie"]
    MW, MH = 918, 1190
    rng = np.random.default_rng(12)
    BASE = {n: fit(n, MW, MH).astype(np.float32) for n in ["selfie", "glitter", "lamps", "water", "red", "tree"]}
    def noise_field(h, w, t, seed, cells=6, speed=0.5):
        """smooth 2-channel noise in time: blend of random grids at integer keyframes"""
        k = t * speed; a = int(np.floor(k)); f = k - a; f = f * f * (3 - 2 * f)
        g = lambda i: np.random.default_rng(seed * 1000 + i).normal(0, 1, (cells, cells, 2)).astype(np.float32)
        grid = g(a) * (1 - f) + g(a + 1) * f
        return cv2.resize(grid, (w, h), interpolation=cv2.INTER_CUBIC)
    def warp(img, dx, dy):
        h, w = img.shape[:2]; xs, ys = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        return cv2.remap(img, xs + dx, ys + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    def lights(img, thr):
        lum = img.mean(2); m = (lum > thr).astype(np.uint8)
        n, lab = cv2.connectedComponents(m); return n, lab
    LAB = {"tree": lights(BASE["tree"], 215), "lamps": lights(BASE["lamps"], 225)}
    PH = {k: rng.uniform(0, 6.28, LAB[k][0] + 1) for k in LAB}
    FQ = {k: rng.uniform(5, 13, LAB[k][0] + 1) for k in LAB}
    def alive(name, t):
        img = BASE[name]; h, w = img.shape[:2]
        if name in ("water", "red"):                          # breathing painting
            n = noise_field(h, w, t, 3 if name == "water" else 5, 5, 0.9) * (7 if name == "water" else 5)
            out = warp(img, n[..., 0], n[..., 1])
            return out * (1 + 0.025 * math.sin(t * 2.1))
        if name == "glitter":                                 # liquid flow + sparkle
            n = noise_field(h, w, t, 7, 7, 1.3) * 6; out = warp(img, n[..., 0], n[..., 1])
            sp = np.random.default_rng(int(t * 30)).random((h // 3, w // 3)).astype(np.float32)
            sp = cv2.resize((sp > 0.985).astype(np.float32), (w, h), interpolation=cv2.INTER_NEAREST)
            sp = cv2.GaussianBlur(sp, (0, 0), 1.6) * 3
            return out * (1 + 0.15 * sp[..., None]) + 120 * sp[..., None]
        if name in ("tree", "lamps"):                         # twinkle / flicker with glow
            n, lab = LAB[name]; amp = np.ones(n + 1, np.float32)
            amp[1:] = 0.55 + 0.45 * np.sin(t * FQ[name][1:] + PH[name][1:]) if name == "tree" else \
                0.85 + 0.15 * np.sin(t * FQ[name][1:] * 2.3 + PH[name][1:]) * np.sin(t * 3.1 + PH[name][1:])
            m = amp[lab]; m[lab == 0] = 0
            glow = cv2.GaussianBlur((lab > 0).astype(np.float32) * m, (0, 0), 9 if name == "tree" else 28)
            out = img.copy(); on = lab > 0
            out[on] = img[on] * (0.35 + 0.65 * m[on][:, None])
            g = 1.0 if name == "tree" else (1 + 0.06 * math.sin(t * 9) * math.sin(t * 4.3))
            return out * g + glow[..., None] * np.array([255, 225, 170]) * (0.9 if name == "tree" else 1.4)
        # selfie: hand-held drift (tiny rotation / shift, 3 % overscan)
        a = 0.7 * math.sin(t * 1.7) + 0.3 * math.sin(t * 4.1); sx = 6 * math.sin(t * 1.3); sy = 5 * math.sin(t * 2.2 + 1)
        M = cv2.getRotationMatrix2D((w / 2, h / 2), a, 1.035); M[:, 2] += (sx, sy)
        return cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    enc = encoder(W, H, FPS, END)
    for i in range(int(round(END * FPS))):
        t = i / FPS; rt = RT[0] <= t < RT[1]
        tq = t if rt else (i // HOLD) * HOLD / FPS
        s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6)
        name = BURST[(i // 2) % len(BURST)] if rt else SHOTS[s]
        g = 0.29 + 0.56 * min(1.0, tq / 2.8)
        bw, bh = int(W * g), int(H * 0.62 * g / 0.85)
        img = np.clip(alive(name, t), 0, 255).astype(np.uint8)
        sc = min(bw / img.shape[1], bh / img.shape[0])
        img = cv2.resize(img, (max(2, int(img.shape[1] * sc)) // 2 * 2, max(2, int(img.shape[0] * sc)) // 2 * 2),
                         interpolation=cv2.INTER_AREA)
        canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG
        put(canvas, img, W / 2, H / 2)
        enc.stdin.write(canvas.tobytes())

elif STYLE in ("yellowmove", "yellowzoom"):
    # yellow look with motion: the window still grows 29% -> 85% over 2.8 s, but now smoothly at 30 fps; every photo
    # slides in (alternating sides, 0.3 s ease-out with a small turn), then floats: drifts up, sways +-1.5 deg,
    # grows 4 %, and pulses on every beat of the track. yellowzoom also moves the picture inside the frame
    # (slow push-in 0 -> 9 % with a pan), the frame itself keeps the photo's proportions.
    from PIL import ImageFilter
    import librosa
    W, H, FPS, END = 1080, 1920, 30, 9.32
    BG = (252, 226, 114); RT = (7.3, 7.97)
    CUTS = [0, 1.4, 2.4, 3.2, 5.0, 6.0, 6.8, 7.2, END]
    SHOTS = ["selfie", "glitter", "lamps", "water", "red", "tree", "lamps", "selfie"]
    BURST = ["red", "water", "glitter", "tree", "lamps", "selfie"]
    wav = OUT + ".wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", AUD, "-ac", "1", "-ar", "22050", wav], check=True)
    yv, sr = librosa.load(wav, sr=22050); BEATS = librosa.beat.beat_track(y=yv, sr=sr, units="time")[1]
    import os; os.remove(wav)
    DIRS = [(0, 1), (1, 0), (0, -1), (-1, 0)]
    rng = np.random.default_rng(9); ANG = [rng.uniform(-2.5, 2.5) for _ in SHOTS]
    ease = lambda x: 1 - (1 - min(max(x, 0), 1)) ** 3
    def framed(name, bw, bh, z, pan):
        im = SRC[PIC[name][0]]; iw, ih = im.size; sc = min(bw / iw, bh / ih)
        w, h = max(2, int(iw * sc)), max(2, int(ih * sc))
        if z > 1:                                            # push-in inside the frame, frame size unchanged
            cw, ch = iw / z, ih / z; x = (iw - cw) * (0.5 + 0.5 * pan[0]); y = (ih - ch) * (0.5 + 0.5 * pan[1])
            im = im.crop((int(x), int(y), int(x + cw), int(y + ch)))
        return im.resize((w, h), Image.BICUBIC).convert("RGBA")
    enc = encoder(W, H, FPS, END)
    base = Image.new("RGBA", (W, H), BG + (255,))
    for i in range(int(round(END * FPS))):
        t = i / FPS; rt = RT[0] <= t < RT[1]
        s = max(k for k, c in enumerate(CUTS[:-1]) if t >= c - 1e-6); u = t - CUTS[s]; dur = CUTS[s + 1] - CUTS[s]
        g = 0.29 + 0.56 * ease(t / 2.8) if t < 2.8 else 0.85
        pulse = max([0.0] + [0.045 * (1 - (t - b) / 0.18) for b in BEATS if 0 <= t - b < 0.18])
        if rt:
            k = (i // 2) % len(BURST); name = BURST[k]; dx = dy = 0; ang = rng.uniform(-4, 4); scl = 1.0 + pulse; z = 1.0; pan = (0, 0)
        else:
            name = SHOTS[s]; e = ease(u / 0.3); d = DIRS[s % 4]
            dx, dy = d[0] * 320 * (1 - e), d[1] * 420 * (1 - e) - 34 * u
            ang = ANG[s] + (1 - e) * 7 * (1 if s % 2 else -1) + 1.5 * math.sin(u * 2.3)
            scl = (1 + 0.04 * u / dur) * (1 + pulse)
            z = 1 + 0.09 * u / dur if STYLE == "yellowzoom" else 1.0
            pan = ((-1) ** s * u / dur * 0.6, (-1) ** (s // 2) * u / dur * 0.4)
        ph = framed(name, int(W * g * scl), int(H * 0.62 * g / 0.85 * scl), z, pan).rotate(ang, Image.BICUBIC, expand=True)
        fr = base.copy()
        sh = Image.new("RGBA", ph.size, (90, 60, 0, 0)); sh.putalpha(ph.getchannel("A").point(lambda v: v * 0.35))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        x, y = int(W / 2 + dx - ph.width / 2), int(H / 2 + dy - ph.height / 2)
        for img, ox, oy in ((sh, 12, 22), (ph, 0, 0)):
            X, Y = x + ox, y + oy; x0, y0 = max(X, 0), max(Y, 0); x1, y1 = min(X + img.width, W), min(Y + img.height, H)
            if x1 > x0 and y1 > y0: fr.alpha_composite(img.crop((x0 - X, y0 - Y, x1 - X, y1 - Y)), (x0, y0))
        enc.stdin.write(np.asarray(fr.convert("RGB")).tobytes())

elif STYLE == "white":
    W, H, FPS = 1080, 1920, 30
    lay = json.load(open(sys.argv[5])); BG = tuple(lay["bg"]); segs = lay["segs"]
    END = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", AUD],
                               capture_output=True, text=True).stdout)
    for i in range(len(segs)):                                  # a mis-detected (transition) box takes its neighbour's
        bx = segs[i][2]
        if bx[2] - bx[0] < 0.45 or bx[3] - bx[1] < 0.18: segs[i][2] = segs[i - 1][2] if i else segs[i + 1][2]
    segs[0][0] = 0
    for i in range(len(segs) - 1): segs[i][1] = segs[i + 1][0]
    segs[-1][1] = int(round(END * FPS))
    ORDER = ["selfie", "lamps", "glitter", "water", "tree", "red", "selfie"]
    enc = encoder(W, H, FPS, END); last = []
    for j, (a, b, box) in enumerate(segs):
        name = "selfie" if j == len(segs) - 1 else ORDER[j % (len(ORDER) - 1)]
        X0, Y0, X1, Y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
        w, h = (X1 - X0) // 2 * 2, (Y1 - Y0) // 2 * 2
        canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG; put(canvas, F(name, w, h), (X0 + X1) / 2, (Y0 + Y1) / 2)
        for _ in range(b - a): enc.stdin.write(canvas.tobytes())

elif STYLE == "prints":
    # own look: deep festive red, whole photos as white-bordered prints; on every beat a new print slaps down in the
    # centre (2-frame overshoot), the last two stay behind it, shifted and tilted; a camera flash on every 4th beat;
    # 10 fps "boil" like stop motion; the selfie closes it alone.
    W, H, FPS = 1080, 1920, 30
    import librosa
    y, sr = librosa.load(AUD, sr=22050)
    T0 = 0.07; END = 12.79 - T0
    beats = [b - T0 for b in librosa.beat.beat_track(y=y, sr=sr, units="time")[1] if T0 - 0.01 <= b < 12.79]
    hits = beats[::2] if len(beats) > 20 else beats
    ORDER = ["glitter", "selfie", "red", "lamps", "water", "tree"]
    seq = [ORDER[i % 6] for i in range(len(hits) - 1)] + ["selfie"]
    if seq[-2] == "selfie": seq[-2] = "tree"
    rng = np.random.default_rng(4)
    pose = [(rng.uniform(-70, 70), rng.uniform(-90, 90), rng.uniform(-7, 7)) for _ in seq]
    BG = np.array([58, 18, 16], np.float32)
    bg = np.clip(BG[None, None] + rng.normal(0, 5, (H, W, 1)), 0, 255).astype(np.uint8)
    yy, xx = np.mgrid[0:H, 0:W]; vig = 1 - 0.45 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 2.2
    bg = (bg * vig[..., None]).astype(np.uint8)
    def printed(name, scale):
        ph = F(name, int(840 * scale), int(1180 * scale)); b = max(14, int(22 * scale))
        im = Image.new("RGBA", (ph.shape[1] + 2 * b, ph.shape[0] + 2 * b), (246, 243, 236, 255))
        im.paste(Image.fromarray(ph), (b, b)); return im
    pc = {}
    def layer(name, ang, scale):
        k = (name, round(ang, 1), round(scale, 3))
        if k not in pc:
            if len(pc) > 200: pc.clear()
            pc[k] = printed(name, scale).rotate(ang, Image.BICUBIC, expand=True)
        return pc[k]
    AUD_SS = T0
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-ss", str(T0), "-t", str(END), "-i", AUD, "-map", "0:v", "-map", "1:a",
                            "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow",
                            "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", str(END),
                            "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
    G = [rng.normal(0, 7, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(4)]
    for f in range(int(round(END * FPS))):
        t = f / FPS; i = max(j for j, h in enumerate(hits) if h <= t + 1e-6)
        age = f - int(round(hits[i] * FPS)); boil = (f // 3) % 2
        fr = Image.fromarray(bg).convert("RGBA")
        final = i == len(hits) - 1
        for j in ([i] if final else range(max(0, i - 2), i + 1)):
            dx, dy, ang = pose[j] if j < i else (0, 0, pose[j][2] * 0.35)
            if j < i: dx, dy = dx * (i - j), dy * (i - j)
            sc = (1.08 if age == 0 else 1.03 if age == 1 else 1.0) if j == i else 0.94
            if final: sc *= 1.06
            L = layer(seq[j], ang + (0.4 if boil else -0.4), sc)
            x, y = int(W / 2 + dx - L.width / 2 + (2 if boil else -2)), int(H / 2 + dy - L.height / 2)
            sh = Image.new("RGBA", L.size, (0, 0, 0, 0)); sh.putalpha(L.getchannel("A").point(lambda v: v * 0.5))
            fr.alpha_composite(sh.filter(__import__("PIL.ImageFilter", fromlist=["x"]).GaussianBlur(12)), (max(x + 10, 0), max(y + 18, 0))) if x + 10 >= 0 and y + 18 >= 0 else None
            fr.alpha_composite(L, (max(x, 0), max(y, 0)), (max(0, -x), max(0, -y)))
        a = np.asarray(fr.convert("RGB")).astype(np.float32)
        if i % 4 == 0 and age < 2: a = a * 0.4 + 255 * 0.6 if age == 0 else a * 0.75 + 255 * 0.25
        a += np.repeat(np.repeat(G[f % 4], 2, 0), 2, 1)
        enc.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())

else:  # swap
    import cv2
    W, H, FPS, END, HOLD = 1440, 1080, 30, 16.0, 5
    CUTS = [0.0, 2.2, 3.55, 4.85, 6.2, 7.55, 9.1, 10.6, 11.85, 13.3, 14.7, END]
    SHOTS = ["glitter", "selfie", "water", "tree", "red", "lamps", "water", "glitter", "red", "tree", "selfie"]
    BG = (16, 15, 14)
    CORNERS = [(0.62, 0.08), (0.06, 0.62), (0.60, 0.60), (0.08, 0.10)]
    def box(c, sc):
        pw, ph = int(W * sc) // 2 * 2, int(H * sc) // 2 * 2
        x, y = int(c[0] * (W - pw) / 0.68), int(c[1] * (H - ph) / 0.68)
        return min(max(30, x), W - pw - 30), min(max(30, y), H - ph - 30), pw, ph
    enc = encoder(W, H, FPS, END)
    for i in range(int(round(END * FPS))):
        tq = (i // HOLD) * HOLD / FPS; bo = (i // HOLD) % 2
        s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6)
        base = np.empty((H, W, 3), np.uint8); base[:] = BG; put(base, F(SHOTS[s], W, H), W / 2, H / 2)
        if s == 0 and tq < 1.4:
            t3 = cv2.resize(base, (W // 3, H // 3), interpolation=cv2.INTER_AREA)
            base = np.vstack([np.hstack([t3] * 3)] * 3)[:H, :W].copy()
        p = (tq - CUTS[s]) / 0.5
        if s > 0 and p < 1:
            x, y, pw, ph = box(CORNERS[(s + 1) % 4], 0.42 * (1 - p) + 0.14)
            put(base, F(SHOTS[s - 1], pw, ph), x + pw / 2, y + ph / 2)
        q = (tq - (CUTS[s + 1] - 0.5)) / 0.5
        if 0 <= q < 1 and s + 1 < len(SHOTS):
            x, y, pw, ph = box(CORNERS[s % 4], 0.16 + 0.3 * q)
            put(base, F(SHOTS[s + 1], pw, ph), x + pw / 2, y + ph / 2)
        enc.stdin.write(np.ascontiguousarray(base).tobytes())

enc.stdin.close(); enc.wait(); print("done", OUT)
