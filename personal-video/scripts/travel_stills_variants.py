# "Barcelona vlog" stills reel in several looks: one frozen frame per beat, each picture cropped to the shape it suits.
# usage: build_variants.py SRC OUT AUDIO FONTS VARIANT   (VARIANT: A B C D E, see LOOKS)
import subprocess, sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
SRC, out, audio, FONTS, V = sys.argv[1:6]
W, H, FPS, END = 1080, 1920, 30, 9.32
BEAT0, BEAT = 0.42, 0.3015                                 # beat grid of the track (198.8 BPM)
cuts = [0.0] + [round(BEAT0 + k * BEAT, 3) for k in range(40) if BEAT0 + k * BEAT < END - 0.12] + [END]
PICS = [("IMG_7205", 3.0, "P", 0.5), ("IMG_7206", 2.0, "L", 0.5), ("IMG_7221", 2.5, "V", 0.55), ("IMG_7269", 1.0, "P", 0.45),
        ("IMG_7256", 1.0, "L", 0.5), ("IMG_7261", 2.4, "S", 0.5), ("IMG_7270", 2.5, "V", 0.5), ("IMG_7241", 3.0, "P", 0.45),
        ("IMG_7285", 2.0, "L", 0.5), ("IMG_7288", 1.0, "S", 0.5), ("IMG_7271", 1.6, "P", 0.38), ("IMG_7272", 2.0, "P", 0.5),
        ("IMG_7289", 4.0, "L", 0.5), ("IMG_7300", 13.0, "S", 0.5), ("IMG_7294", 3.0, "P", 0.45), ("IMG_7307", 8.0, "L", 0.5),
        ("IMG_7308", 9.3, "V", 0.45), ("IMG_7366", 2.0, "P", 0.5), ("IMG_7309", 6.0, "L", 0.5), ("IMG_7299", 5.0, "S", 0.5),
        ("IMG_7295", 2.0, "V", 0.5), ("IMG_7306", 1.5, "L", 0.45), ("IMG_7301", 2.0, "L", 0.5), ("IMG_7290", 8.0, "L", 0.5),
        ("IMG_7243", 2.0, "V", 0.5), ("IMG_7293", 1.0, "P", 0.35), ("IMG_7369", 4.0, "S", 0.5), ("IMG_7746", 4.0, "V", 0.5),
        ("IMG_7756", 3.0, "L", 0.5), ("IMG_7298", 2.0, "L", 0.5), ("IMG_7305", 2.0, "S", 0.5)]
AR = {"P": 3 / 4, "V": 4 / 5, "L": 4 / 3, "S": 1.0}
LOOKS = {   # background, title colour, title style, layout
    "A": ((249, 246, 251), (20, 20, 20), "serif", "scatter"),
    "B": ((190, 82, 52), (255, 243, 228), "serif", "center"),
    "C": ((12, 12, 12), (245, 245, 240), "bebas", "stack"),
    "D": ((241, 233, 218), (40, 32, 26), "script", "grid"),
    "E": ((176, 28, 36), (252, 214, 70), "bebas", "bands"),
}
BG, FG, TSTYLE, LAYOUT = LOOKS[V]
CACHE = os.path.join(os.path.dirname(out), "stills_cache"); os.makedirs(CACHE, exist_ok=True)

def still(clip, t, kind, cx):
    fn = f"{CACHE}/{clip}_{t}_{kind}_{cx}.png"
    if os.path.exists(fn): return np.asarray(Image.open(fn))
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, t - 0.4)), "-i", f"{SRC}/{clip}.mov", "-t", "0.8",
                        "-vf", "scale=2560:1440:flags=lanczos,fps=15", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                       capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); k = len(a) // (2560 * 1440 * 3); fr = a[:k * 2560 * 1440 * 3].reshape(k, 1440, 2560, 3)
    sharp = [cv2.Laplacian(cv2.cvtColor(cv2.resize(f, (640, 360)), cv2.COLOR_RGB2GRAY), cv2.CV_64F).var() for f in fr]
    f = fr[int(np.argmax(sharp))]; cw = int(min(2560, 1440 * AR[kind])); x0 = int((2560 - cw) * cx)
    img = np.ascontiguousarray(f[:, x0:x0 + cw]); Image.fromarray(img).save(fn); return img

def fit(img, w, h):
    return np.asarray(Image.fromarray(img).resize((w, h), Image.LANCZOS))

# ---- title layer
title = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(title); col = FG + (255,)
if TSTYLE == "serif":
    d.text((W / 2, 300), "Barcelona", font=ImageFont.truetype(f"{FONTS}/InstrumentSerif-Italic.ttf", 132), fill=col, anchor="ms")
    f2 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 46); f2.set_variation_by_axes([14, 500])
    d.text((W / 2, 372), "V L O G", font=f2, fill=col, anchor="ms")
elif TSTYLE == "bebas":
    d.text((W / 2, 330), "BARCELONA VLOG", font=ImageFont.truetype(f"{FONTS}/BebasNeue-Regular.ttf", 150), fill=col, anchor="ms")
else:
    d.text((W / 2, 320), "Barcelona", font=ImageFont.truetype(f"{FONTS}/PinyonScript-Regular.ttf", 150), fill=col, anchor="ms")
    f2 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 40); f2.set_variation_by_axes([14, 500])
    d.text((W / 2, 392), "v l o g", font=f2, fill=col, anchor="ms")
title = np.asarray(title).astype(np.float32); ta = title[..., 3:4] / 255

rng = np.random.default_rng({"A": 11, "B": 12, "C": 13, "D": 14, "E": 15}[V])
def blank():
    c = np.empty((H, W, 3), np.uint8); c[:] = BG; return c

def paste(canvas, tile, X, Y, angle=0.0):
    if angle:
        im = Image.fromarray(tile).convert("RGBA").rotate(angle, resample=Image.BICUBIC, expand=True)
        a = np.asarray(im).astype(np.float32); al = a[..., 3:4] / 255
        h, w = a.shape[:2]; X -= (w - tile.shape[1]) // 2; Y -= (h - tile.shape[0]) // 2
        x0, y0 = max(0, X), max(0, Y); x1, y1 = min(W, X + w), min(H, Y + h)
        reg = canvas[y0:y1, x0:x1].astype(np.float32); s = a[y0 - Y:y1 - Y, x0 - X:x1 - X]
        canvas[y0:y1, x0:x1] = (reg * (1 - s[..., 3:4] / 255) + s[..., :3] * (s[..., 3:4] / 255)).astype(np.uint8)
    else:
        canvas[Y:Y + tile.shape[0], X:X + tile.shape[1]] = tile

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
n = len(cuts) - 1; canvas = blank()
for s in range(n):
    clip, t, kind, cx = PICS[s % len(PICS)]; img = still(clip, t, kind, cx)
    if LAYOUT == "scatter":                       # one picture, own size, leaning left / right, vertical jitter
        canvas = blank(); wf = rng.uniform(*{"P": (.56, .66), "V": (.6, .7), "L": (.72, .82), "S": (.62, .72)}[kind])
        w = int(W * wf) // 2 * 2; h = int(w / AR[kind]) // 2 * 2
        xc = W / 2 + (-1) ** s * rng.uniform(20, max(30, (W - w) / 2 - 40)); yc = rng.uniform(900, 1160)
        paste(canvas, fit(img, w, h), int(np.clip(xc - w / 2, 30, W - w - 30)), int(np.clip(yc - h / 2, 450, 1720 - h)))
    elif LAYOUT == "center":                      # dead centre, size breathes from beat to beat
        canvas = blank(); h = int(rng.choice([760, 860, 960])) // 2 * 2; w = int(h * AR[kind]) // 2 * 2
        if w > 960: w = 960; h = int(w / AR[kind]) // 2 * 2
        paste(canvas, fit(img, w, h), (W - w) // 2, 1010 - h // 2)
    elif LAYOUT == "stack":                       # pile of prints, slightly rotated; the pile clears every 4 beats
        if s % 4 == 0: canvas = blank()
        w = int(W * {"P": .6, "V": .64, "L": .78, "S": .66}[kind]) // 2 * 2; h = int(w / AR[kind]) // 2 * 2
        tile = fit(img, w, h); bw = 14
        framed = np.full((h + 2 * bw, w + 2 * bw, 3), 250, np.uint8); framed[bw:-bw, bw:-bw] = tile   # white print border
        paste(canvas, framed, int(W / 2 - framed.shape[1] / 2 + rng.uniform(-70, 70)),
              int(1010 - framed.shape[0] / 2 + rng.uniform(-90, 90)), angle=float(rng.uniform(-7, 7)))
    elif LAYOUT == "grid":                        # 2x2 grid fills one cell per beat, then a new grid
        if s % 4 == 0: canvas = blank()
        cell = (W - 3 * 40) // 2; X = 40 + (s % 2) * (cell + 40); Y = 520 + ((s // 2) % 2) * (cell + 40)
        sq = img; side = min(sq.shape[:2]); y0 = (sq.shape[0] - side) // 2; x0 = (sq.shape[1] - side) // 2
        paste(canvas, fit(np.ascontiguousarray(sq[y0:y0 + side, x0:x0 + side]), cell, cell), X, Y)
    else:                                         # bands: alternately top and bottom, landscape strips
        if s % 2 == 0: canvas = blank()
        w = 1000; h = 600; ch = img
        th = int(ch.shape[1] / (w / h)); th = min(th, ch.shape[0]); y0 = (ch.shape[0] - th) // 2
        tw = int(th * w / h); x0 = (ch.shape[1] - tw) // 2
        paste(canvas, fit(np.ascontiguousarray(ch[y0:y0 + th, x0:x0 + tw]), w, h), 40, 470 if s % 2 == 0 else 1110)
    frame = np.clip(canvas.astype(np.float32) * (1 - ta) + title[..., :3] * ta + 0.5, 0, 255).astype(np.uint8).tobytes()
    for i in range(int(round(cuts[s] * FPS)), int(round(cuts[s + 1] * FPS))): enc.stdin.write(frame)
enc.stdin.close(); enc.wait(); print("done", V, out)
