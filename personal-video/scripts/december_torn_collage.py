"""Torn-paper photo collage reel: pieces of the stills, ripped by hand (white torn rim, drop shadow), land one by
one on the beat and stack up; the whole collage "boils" at 10 fps like stop motion.

  python december_torn_collage.py <img_dir> <audio.wav> <out.mp4> <variant>
variants: scrapbook (warm paper, scattered), stack (black, pieces pile up in the centre),
          strips (each photo arrives as 3 torn strips on the off-beats)
"""
import json, math, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMG, WAV, OUT, VAR = sys.argv[1:5]
W, H, FPS = 1080, 1920, 30
rng = np.random.default_rng({"scrapbook": 3, "stack": 11, "strips": 5}[VAR])
FILES = {"selfie": "1-selfie.jpg", "watercolor": "2-watercolor.jpg", "lamps": "3-lamps.jpg", "tree": "4-tree.jpg",
         "glitter": "5-glitter.jpg", "red": "6-red.jpg"}
SRC = {k: Image.open(f"{IMG}/{v}").convert("RGB") for k, v in FILES.items()}

# (still, crop x0 y0 x1 y1 as fractions, width on screen in px)
PIECES = [
    ("lamps", (0, 0, 1, 1), 600), ("selfie", (0.42, 0.12, 1, 0.78), 560), ("glitter", (0.1, 0.1, 0.7, 0.55), 470),
    ("watercolor", (0.12, 0.05, 0.78, 0.8), 650), ("red", (0, 0, 1, 1), 520), ("tree", (0, 0, 1, 1), 500),
    ("selfie", (0, 0.45, 0.38, 0.86), 360), ("lamps", (0.25, 0.32, 0.85, 0.56), 430), ("red", (0.18, 0.22, 0.85, 0.66), 470),
    ("watercolor", (0, 0, 1, 1), 720), ("glitter", (0, 0.6, 1, 0.78), 660), ("tree", (0.45, 0.05, 1, 0.5), 400),
    ("selfie", (0, 0, 1, 1), 700),
]
VARIANTS = {
    "scrapbook": dict(t0=0.07, t1=12.79, bg="paper",
                      hits=[0.07, 0.98, 1.86, 2.74, 3.58, 4.50, 5.43, 6.39, 7.27, 8.17, 9.08, 10.01, 10.94]),
    "stack": dict(t0=0.86, t1=11.91, bg="black",
                  hits=[0.86, 1.56, 2.25, 2.95, 3.65, 4.37, 5.06, 5.74, 6.43, 7.13, 7.83, 8.52, 9.24]),
    "strips": dict(t0=0.67, t1=10.82, bg="paper",
                   hits=[0.67, 1.70, 2.72, 3.72, 4.74, 5.76, 6.78, 7.80, 8.80], halfbeat=0.255),
}
V = VARIANTS[VAR]
PAPER = (243, 239, 230)


def torn_line(a, b, amp, step=7):
    """points from a to b with a hand-torn wobble perpendicular to the line"""
    (x0, y0), (x1, y1) = a, b
    n = max(2, int(math.hypot(x1 - x0, y1 - y0) / step))
    nx, ny = -(y1 - y0), x1 - x0; l = math.hypot(nx, ny); nx, ny = nx / l, ny / l
    walk = np.cumsum(rng.normal(0, amp * 0.45, n)); walk -= np.linspace(walk[0], walk[-1], n)
    walk = np.clip(walk, -amp * 1.6, amp * 1.6) + rng.normal(0, amp * 0.25, n)
    return [(x0 + (x1 - x0) * i / (n - 1) + nx * walk[i], y0 + (y1 - y0) * i / (n - 1) + ny * walk[i]) for i in range(n)]


def torn_piece(img, amp=6, rim=9):
    """RGBA: photo inside an inner torn outline, white paper rim between inner and outer outline, soft shadow"""
    w, h = img.size; pad = rim * 3 + 30
    cw, ch = w + 2 * pad, h + 2 * pad
    def outline(inset):
        c = [(pad + inset, pad + inset), (pad + w - inset, pad + inset), (pad + w - inset, pad + h - inset), (pad + inset, pad + h - inset)]
        pts = []
        for i in range(4): pts += torn_line(c[i], c[(i + 1) % 4], amp)[:-1]
        return pts
    outer = Image.new("L", (cw, ch), 0); ImageDraw.Draw(outer).polygon(outline(-rim * 0.4), fill=255)
    inner = Image.new("L", (cw, ch), 0); ImageDraw.Draw(inner).polygon(outline(rim * 0.6), fill=255)
    outer = outer.filter(ImageFilter.GaussianBlur(0.6)); inner = inner.filter(ImageFilter.GaussianBlur(0.8))
    fib = (rng.normal(0, 7, (ch, cw)) ).astype(np.float32)
    paper = np.clip(np.array(PAPER, np.float32)[None, None] + fib[..., None], 0, 255).astype(np.uint8)
    canvas = Image.fromarray(paper)
    ph = Image.new("RGB", (cw, ch)); ph.paste(img, (pad, pad))
    canvas = Image.composite(ph, canvas, inner)
    sh = outer.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.45))
    shadow = Image.new("RGBA", (cw, ch), (20, 14, 8, 0)); shadow.putalpha(sh)
    body = canvas.convert("RGBA"); body.putalpha(outer)
    return body, shadow


def crop(name, box, width):
    im = SRC[name]; iw, ih = im.size
    c = im.crop((int(box[0] * iw), int(box[1] * ih), int(box[2] * iw), int(box[3] * ih)))
    return c.resize((width, int(width * c.size[1] / c.size[0])), Image.LANCZOS)


def background():
    if V["bg"] == "black":
        a = np.full((H, W, 3), 14, np.float32) + rng.normal(0, 4, (H, W, 1))
    else:
        a = np.array([233, 226, 213], np.float32)[None, None] + rng.normal(0, 5, (H, W, 1))
        blot = Image.fromarray(rng.normal(0, 1, (H // 24, W // 24)).astype(np.float32)).resize((W, H), Image.BICUBIC)
        a += np.asarray(blot)[..., None] * 6
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")


# ---------- build the list of layers: (arrival frame, body, shadow, centre, angle) ----------
layers = []
def place(i, n):
    if VAR == "stack":
        return (W / 2 + rng.uniform(-150, 150), H / 2 + rng.uniform(-260, 260)), rng.uniform(-6, 6)
    zones = [(0.30, 0.22), (0.70, 0.30), (0.28, 0.52), (0.72, 0.58), (0.35, 0.80), (0.68, 0.82), (0.50, 0.42)]
    zx, zy = zones[i % len(zones)]
    return (zx * W + rng.uniform(-60, 60), zy * H + rng.uniform(-70, 70)), rng.uniform(-9, 9)

hits = V["hits"]
for i, t in enumerate(hits):
    name, box, width = PIECES[i % len(PIECES)]
    last = i == len(hits) - 1
    if last: name, box, width = "selfie", (0, 0, 1, 1), 760         # always end on him, whole photo
    if VAR == "stack": width = int(width * (1.0 + 0.04 * i))
    img = crop(name, box, width)
    (cx, cy), ang = place(i, len(hits))
    if last: (cx, cy), ang = (W / 2, H / 2 + 40), rng.uniform(-3, 3)
    f0 = int(round((t - V["t0"]) * FPS))
    if VAR == "strips" and not last:
        w, h = img.size; cuts = [0] + sorted(rng.uniform(0.28, 0.72, 2) * h) + [h]
        for k in range(3):
            band = img.crop((0, int(cuts[k]), w, int(cuts[k + 1])))
            b, s = torn_piece(band, amp=5, rim=7)
            dy = (cuts[k] + cuts[k + 1]) / 2 - h / 2
            a = math.radians(ang)
            pos = (cx - dy * math.sin(a) + rng.uniform(-14, 14), cy + dy * math.cos(a))
            fk = f0 + int(round(k * V["halfbeat"] * FPS / 2))
            layers.append((fk, b, s, pos, ang + rng.uniform(-1.5, 1.5)))
    else:
        b, s = torn_piece(img, amp=7 if not last else 8, rim=10)
        layers.append((f0, b, s, (cx, cy), ang))

# pre-rotate every layer in 3 "boil" states (stop-motion wobble)
for j, (f0, b, s, pos, ang) in enumerate(layers):
    states = []
    for k in range(3):
        a = ang + rng.uniform(-0.5, 0.5); off = rng.uniform(-2.5, 2.5, 2)
        states.append((b.rotate(a, Image.BICUBIC, expand=True), s.rotate(a, Image.BICUBIC, expand=True), off))
    layers[j] = (f0, states, pos)

def paste(dst, src, x, y):
    x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + src.width, W), min(y + src.height, H)
    if x1 <= x0 or y1 <= y0: return
    dst.alpha_composite(src.crop((x0 - x, y0 - y, x1 - x, y1 - y)), (x0, y0))


BG = [background() for _ in range(3)]
n = int(round((V["t1"] - V["t0"]) * FPS))
POP = [1.10, 1.035, 1.0]                                   # slap-down: 2 frames bigger, then lands
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-ss", str(V["t0"]), "-t", str(n / FPS), "-i", WAV,
                       "-map", "0:v", "-map", "1:a", "-af", "afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.03" % (n / FPS - 0.03),
                       "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p",
                       "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
GRAIN = [rng.normal(0, 6, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(4)]
for f in range(n):
    boil = (f // 3) % 3                                     # 10 fps hold
    fr = BG[boil].copy()
    for f0, states, (cx, cy) in layers:
        if f < f0: continue
        b, s, off = states[(boil + f0) % 3]
        age = f - f0
        if age < len(POP) and POP[age] != 1.0:
            sc = POP[age]; b = b.resize((int(b.width * sc), int(b.height * sc)), Image.BILINEAR)
            s = s.resize(b.size, Image.BILINEAR)
            so = 28 if age == 0 else 18
        else:
            so = 12
        x = int(cx - b.width / 2 + off[0]); y = int(cy - b.height / 2 + off[1])
        paste(fr, s, x + so // 2, y + so)
        paste(fr, b, x, y)
    a = np.asarray(fr.convert("RGB")).astype(np.float32)
    a += np.repeat(np.repeat(GRAIN[f % 4], 2, 0), 2, 1)
    ff.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
print(json.dumps({"out": OUT, "seconds": round(n / FPS, 2), "layers": len(layers)}))
