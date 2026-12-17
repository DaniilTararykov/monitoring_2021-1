"""Three reels from six stills in the looks the client picked from the December set, with the sound of those reels:
  yellow  - ref1 look: yellow 9:16 background, a centred 4:3 window that grows 29% -> 85% in 5 fps steps, then
            cuts; a fast flip-through burst at 7.3-7.97 s like the reference
  white   - ref3 look: near-white 9:16 background, one picture per segment, every tile's size and position copied
            from the reference layout (ref3_layout.json)
  swap    - ref5 look: 4:3 full frame, 3x3 mosaic intro, each next picture peeks in as a small window in a corner,
            grows and takes over while the old one shrinks away; 6 fps steps
With stills, a 1-2 % "boil" (alternating crop) on the step grid keeps the stop-motion feel.

  python december_six_stills_styles.py <img_dir> <style> <audio_src.mp4> <out.mp4> [layout.json]
"""
import json, subprocess, sys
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
    SHOTS = ["face", "swirl", "lamps", "eyes", "lips", "lights", "bulb", "selfie"]
    BURST = ["red", "water", "glitter", "tree", "hand", "frame"]
    FW = 922
    enc = encoder(W, H, FPS, END)
    for i in range(int(round(END * FPS))):
        t = i / FPS; rt = RT[0] <= t < RT[1]
        tq = t if rt else (i // HOLD) * HOLD / FPS
        s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6)
        name = BURST[(i // 2) % len(BURST)] if rt else SHOTS[s]
        ww = int(round(W * (0.29 + 0.56 * min(1.0, tq / 2.8)) / 2)) * 2; hh = int(round(ww * 3 / 4 / 2)) * 2
        canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG
        y0, x0 = (H - hh) // 2, (W - ww) // 2
        canvas[y0:y0 + hh, x0:x0 + ww] = P(name, ww, hh, 0 if rt else (i // HOLD) % 2)
        enc.stdin.write(canvas.tobytes())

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
    ORDER = ["face", "lamps", "swirl", "eyes", "tree", "lips", "hand", "bulb", "water", "glitter", "red", "lights",
             "frame", "selfie"]
    enc = encoder(W, H, FPS, END); last = []
    for j, (a, b, box) in enumerate(segs):
        name = "selfie" if j == len(segs) - 1 else ORDER[j % (len(ORDER) - 1)]
        X0, Y0, X1, Y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
        w, h = (X1 - X0) // 2 * 2, (Y1 - Y0) // 2 * 2
        canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG; canvas[Y0:Y0 + h, X0:X0 + w] = P(name, w, h)
        for _ in range(b - a): enc.stdin.write(canvas.tobytes())

else:  # swap
    import cv2
    W, H, FPS, END, HOLD = 1440, 1080, 30, 16.0, 5
    CUTS = [0.0, 2.2, 3.55, 4.85, 6.2, 7.55, 9.1, 10.6, 11.85, 13.3, 14.7, END]
    SHOTS = ["swirl", "face", "water", "lights", "lips", "bulb", "eyes", "hand", "red", "frame", "selfie"]
    CORNERS = [(0.62, 0.08), (0.06, 0.62), (0.60, 0.60), (0.08, 0.10)]
    def box(c, sc):
        pw, ph = int(W * sc) // 2 * 2, int(H * sc) // 2 * 2
        x, y = int(c[0] * (W - pw) / 0.68), int(c[1] * (H - ph) / 0.68)
        return min(max(30, x), W - pw - 30), min(max(30, y), H - ph - 30), pw, ph
    enc = encoder(W, H, FPS, END)
    for i in range(int(round(END * FPS))):
        tq = (i // HOLD) * HOLD / FPS; bo = (i // HOLD) % 2
        s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6)
        base = P(SHOTS[s], W, H, bo).copy()
        if s == 0 and tq < 1.4:
            t3 = cv2.resize(base, (W // 3, H // 3), interpolation=cv2.INTER_AREA)
            base = np.vstack([np.hstack([t3] * 3)] * 3)[:H, :W].copy()
        p = (tq - CUTS[s]) / 0.5
        if s > 0 and p < 1:
            x, y, pw, ph = box(CORNERS[(s + 1) % 4], 0.42 * (1 - p) + 0.14)
            base[y:y + ph, x:x + pw] = P(SHOTS[s - 1], pw, ph)
        q = (tq - (CUTS[s + 1] - 0.5)) / 0.5
        if 0 <= q < 1 and s + 1 < len(SHOTS):
            x, y, pw, ph = box(CORNERS[s % 4], 0.16 + 0.3 * q)
            base[y:y + ph, x:x + pw] = P(SHOTS[s + 1], pw, ph)
        enc.stdin.write(np.ascontiguousarray(base).tobytes())

enc.stdin.close(); enc.wait(); print("done", OUT)
