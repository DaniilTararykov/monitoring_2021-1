# "Barcelona vlog" collage reel: terracotta background, choppy 5 fps held frames (like the reference),
# every shot its own layout: portrait (3:4) crops for selfies / glass / camera / facade, landscape (4:3) for sea, food, beach;
# growing window, staggered pairs, offset tiles, a tile landing over the previous one; title on top.
import subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
SRC, out, audio, FONTS = sys.argv[1:5]
W, H, FPS, HOLD, END = 1080, 1920, 30, 6, 9.32
BG = (190, 82, 52); CREAM = (255, 243, 228)
RT = (7.3, 7.97)                                          # real-time burst, as in the reference

def frames(clip, start, dur, cx, orient, w):
    h = int(round(w * 3 / 4)) if orient == "L" else int(round(w * 4 / 3))
    h -= h % 2
    crop = "crop=ih*4/3:ih:(iw-ih*4/3)*%s:0" % cx if orient == "L" else "crop=ih*3/4:ih:(iw-ih*3/4)*%s:0" % cx
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", f"{SRC}/{clip}.mov", "-t", str(dur + 0.5), "-vf",
                        f"{crop},scale={w}:{h}:flags=lanczos,fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                       capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); n = len(a) // (w * h * 3)
    return a[:n * w * h * 3].reshape(n, h, w, 3)

# shot: (t0, t1, tiles, keep_previous); tile: (clip, start, cx, orient, x, y, width, appear_after_s, grow)
SHOTS = [
    (0.0, 1.4, [("IMG_7294", 2.0, 0.45, "P", 540, 960, 640, 0, True)], False),                 # selfie grows from small
    (1.4, 2.4, [("IMG_7288", 0.5, 0.5, "L", 60, 520, 680, 0, False),                          # paella + market, stepped
                ("IMG_7285", 1.5, 0.5, "L", 340, 1040, 680, 0.4, False)], False),
    (2.4, 3.2, [("IMG_7271", 1.0, 0.35, "P", 450, 500, 570, 0, False)], False),                # wine, offset right
    (3.2, 5.0, [("IMG_7270", 1.5, 0.5, "P", 540, 975, 690, 0, False)], False),                 # big selfie, centred
    (5.0, 6.0, [("IMG_7307", 6.0, 0.5, "L", 340, 500, 680, 0, False),                         # gulls + waves, stepped
                ("IMG_7298", 1.0, 0.5, "L", 60, 1040, 680, 0.4, False)], False),
    (6.0, 6.8, [("IMG_7366", 2.0, 0.5, "P", 70, 520, 560, 0, False)], False),                  # Casa Batllo, left
    (6.8, 7.2, [("IMG_7221", 2.0, 0.55, "P", 560, 900, 450, 0, False)], True),                 # film camera lands on it
    (7.2, END, [("IMG_7293", 0.6, 0.35, "L", 540, 975, 960, 0, False)], False),                # beach, wide
]
# title
title = Image.new("RGBA", (W, H))
d = ImageDraw.Draw(title)
f1 = ImageFont.truetype(f"{FONTS}/InstrumentSerif-Italic.ttf", 132)
f2 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 46); f2.set_variation_by_axes([14, 500])
w1 = d.textlength("Barcelona", font=f1)
d.text((W / 2, 300), "Barcelona", font=f1, fill=CREAM + (255,), anchor="ms")
vl = "V L O G"; d.text((W / 2, 372), vl, font=f2, fill=CREAM + (235,), anchor="ms")
title = np.asarray(title).astype(np.float32); ta = title[..., 3:4] / 255

cache = {}
def tile_frames(s, j, tl, dur):
    if (s, j) not in cache:
        clip, st, cx, orient, x, y, w, app, grow = tl
        cache[(s, j)] = frames(clip, st, dur, cx, orient, w)
    return cache[(s, j)]

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
N = int(round(END * FPS)); prev_layer = None
for i in range(N):
    t = i / FPS; rt = RT[0] <= t < RT[1]
    tq = t if rt else (i // HOLD) * HOLD / FPS               # held time grid (5 fps)
    s = max(k for k, sh in enumerate(SHOTS) if sh[0] <= t + 1e-6)
    t0, t1, tiles, keep = SHOTS[s]
    canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG
    if keep and prev_layer is not None: canvas = prev_layer.copy()
    for j, tl in enumerate(tiles):
        clip, st, cx, orient, x, y, w, app, grow = tl
        if tq < t0 + app - 1e-6: continue
        fr = tile_frames(s, j, tl, t1 - t0)
        a = int(round(t0 * FPS)); k = (i - a) if rt else int(round((tq - t0) * FPS))
        img = fr[int(np.clip(k, 0, len(fr) - 1))]
        if grow:                                              # grows from 34% of its size, centred on (x, y)
            g = 0.34 + 0.66 * min(1.0, (tq - t0) / (t1 - t0 - 0.2))
            ww = max(2, int(round(img.shape[1] * g / 2)) * 2); hh = max(2, int(round(img.shape[0] * g / 2)) * 2)
            img = np.asarray(Image.fromarray(img).resize((ww, hh), Image.LANCZOS)); X, Y = x - ww // 2, y - hh // 2
        elif orient == "L" and w == 960 or (orient == "P" and x == 540):
            X, Y = x - img.shape[1] // 2, y - img.shape[0] // 2      # centred tiles
        else:
            X, Y = x, y
        canvas[Y:Y + img.shape[0], X:X + img.shape[1]] = img
    if not keep: prev_layer = canvas.copy()
    out_img = canvas.astype(np.float32) * (1 - ta) + title[..., :3] * ta
    enc.stdin.write(np.clip(out_img + 0.5, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); print("done", out)
