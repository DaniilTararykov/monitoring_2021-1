"""Choppy ("rip") reel from six stills, cut to music taken from the client's reference videos.

Each beat in CUTS is a hard cut to the next still; every onset between two cuts adds a stutter
(tight re-crop, horizontal tear, RGB split, a 2-frame flash of another still, or a white flash),
so the picture hits on the music. A shared grain and slight shake keep the six looks together.

  python december_rip_stills.py <img_dir> <audio.wav> <out.mp4> <variant>
"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

IMG, WAV, OUT, VAR = sys.argv[1:5]
W, H, FPS = 1080, 1920, 30
rng = np.random.default_rng(7)

# still: file, crop centre (x, y as fraction), detail point for tight re-crops
STILLS = {
    "selfie":     ("1-selfie.jpg",     (0.60, 0.50), (0.78, 0.42)),
    "watercolor": ("2-watercolor.jpg", (0.42, 0.50), (0.38, 0.45)),
    "lamps":      ("3-lamps.jpg",      (0.50, 0.50), (0.42, 0.40)),
    "tree":       ("4-tree.jpg",       (0.62, 0.50), (0.80, 0.45)),
    "glitter":    ("5-glitter.jpg",    (0.50, 0.50), (0.45, 0.35)),
    "red":        ("6-red.jpg",        (0.50, 0.50), (0.48, 0.42)),
}

# variant: audio start/end (s), cut times are beats picked from librosa's grid, onsets for stutters
VARIANTS = {
    "dream": dict(t0=0.07, t1=12.79, order=["glitter", "selfie", "red", "lamps", "watercolor", "tree"],
                  cuts=[0.07, 0.98, 1.86, 2.74, 3.11, 3.58, 4.02, 4.50, 4.97, 5.43, 5.90, 6.39, 6.83, 7.71,
                        8.64, 9.54, 10.47, 11.42, 12.35]),
    "noir86": dict(t0=0.86, t1=11.91, order=["selfie", "watercolor", "tree", "red", "lamps", "glitter"],
                   cuts=[0.86, 1.56, 2.25, 2.95, 3.65, 4.37, 5.06, 5.74, 6.43, 7.13, 7.83, 8.52, 9.24, 9.94,
                         10.63, 11.33]),
    "pulse117": dict(t0=0.67, t1=10.82, order=["lamps", "selfie", "glitter", "watercolor", "red", "tree"],
                     cuts=[0.67, 1.18, 1.70, 2.21, 2.72, 3.23, 3.72, 4.23, 4.74, 5.25, 5.76, 6.27, 6.78, 7.29,
                           7.80, 8.31, 8.80, 9.31, 9.82, 10.33]),
}
V = VARIANTS[VAR]

import librosa
y, sr = librosa.load(WAV, sr=22050)
ONS = [t for t in librosa.onset.onset_detect(y=y, sr=sr, units="time") if V["t0"] < t < V["t1"]]


def cover(name, zoom=1.0, focus=None):
    f, c, _ = STILLS[name]
    im = Image.open(f"{IMG}/{f}").convert("RGB")
    iw, ih = im.size
    cw, ch = (iw, iw * H / W) if iw / ih < W / H else (ih * W / H, ih)
    cw, ch = cw / zoom, ch / zoom
    fx, fy = focus or c
    x = min(max(fx * iw - cw / 2, 0), iw - cw); yy = min(max(fy * ih - ch / 2, 0), ih - ch)
    return np.asarray(im.crop((int(x), int(yy), int(x + cw), int(yy + ch))).resize((W, H), Image.LANCZOS)).astype(np.float32)


cache = {}
def base(name, kind="wide"):
    k = (name, kind)
    if k not in cache:
        cache[k] = cover(name) if kind == "wide" else cover(name, 1.45, STILLS[name][2])
    return cache[k]


def tear(fr):
    out = fr.copy()
    for _ in range(rng.integers(4, 8)):
        y0 = rng.integers(0, H - 60); hh = rng.integers(20, 160); dx = int(rng.integers(-140, 140))
        out[y0:y0 + hh] = np.roll(fr[y0:y0 + hh], dx, axis=1)
    return out


def rgbsplit(fr, d=14):
    out = fr.copy(); out[..., 0] = np.roll(fr[..., 0], d, axis=1); out[..., 2] = np.roll(fr[..., 2], -d, axis=1)
    return out


GRAIN = [rng.normal(0, 9, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(6)]

order, cuts = V["order"], V["cuts"] + [V["t1"]]
n = int(round((V["t1"] - V["t0"]) * FPS))
seq = [order[i % len(order)] for i in range(len(cuts) - 1)]
for i in range(1, len(seq)):                       # never the same still twice in a row
    if seq[i] == seq[i - 1]: seq[i] = order[(order.index(seq[i]) + 1) % len(order)]
if seq[-1] != "selfie":                            # always end on him
    seq[-1] = "selfie" if seq[-2] != "selfie" else seq[-1]

# stutter plan: frame -> (effect, length in frames)
FX = ["tight", "tear", "ghost", "rgb", "tight", "flash"]
plan, k = {}, 0
for t in ONS:
    if any(abs(t - c) < 0.09 for c in cuts): continue      # the cut itself is the hit
    f = int(round((t - V["t0"]) * FPS)); plan[f] = FX[k % len(FX)]; k += 1

ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-ss", str(V["t0"]), "-t", str(n / FPS), "-i", WAV,
                       "-map", "0:v", "-map", "1:a", "-af", "afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.03" % (n / FPS - 0.03),
                       "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p",
                       "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
active = None
for f in range(n):
    t = V["t0"] + f / FPS
    i = max(j for j in range(len(cuts) - 1) if cuts[j] <= t + 1e-6)
    name = seq[i]; since_cut = f - int(round((cuts[i] - V["t0"]) * FPS))
    if f in plan: active = (plan[f], f)
    if active and f - active[1] >= (3 if active[0] in ("tight", "ghost") else 2): active = None
    if since_cut == 0: active = None
    fr = base(name)
    if active:
        e = active[0]
        if e == "tight": fr = base(name, "tight")
        elif e == "tear": fr = tear(fr)
        elif e == "rgb": fr = rgbsplit(fr)
        elif e == "ghost": fr = base(seq[(i + 2) % len(seq)])
        elif e == "flash": fr = fr * 0.45 + 255 * 0.55 if f == active[1] else fr
    if since_cut == 0: fr = rgbsplit(fr, 10)       # tiny colour kick on every cut
    sx, sy = (int(v) for v in rng.integers(-6, 7, 2)) if since_cut < 3 else (0, 0)
    if sx or sy: fr = np.roll(np.roll(fr, sx, axis=1), sy, axis=0)
    g = np.repeat(np.repeat(GRAIN[f % 6], 2, 0), 2, 1)
    fr = np.clip((fr - 128) * 1.06 + 128 + g, 0, 255).astype(np.uint8)
    ff.stdin.write(fr.tobytes())
ff.stdin.close(); ff.wait()
print(json.dumps({"out": OUT, "seconds": n / FPS, "cuts": len(cuts) - 1, "stutters": len(plan), "seq": seq}))
