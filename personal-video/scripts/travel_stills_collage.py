# "Barcelona vlog" stills collage: one frozen frame per beat on a solid background, each frame its own size,
# shape (portrait / landscape / square, chosen per picture) and position, like the reference reels; title on top.
import subprocess, sys, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
SRC, out, audio, FONTS = sys.argv[1:5]
BG = tuple(int(v) for v in sys.argv[5].split(",")) if len(sys.argv) > 5 else (31, 12, 171)
W, H, FPS, END = 1080, 1920, 30, 9.32
BEAT0, BEAT = 0.42, 0.3015                                 # the track's beat grid (198.8 BPM)
cuts = [0.0] + [round(BEAT0 + k * BEAT, 3) for k in range(40) if BEAT0 + k * BEAT < END - 0.12] + [END]
# (clip, time s, crop: P = 3:4 portrait, V = 4:5, L = 4:3 landscape, S = square, horizontal centre)
PICS = [("IMG_7205", 3.0, "P", 0.5), ("IMG_7206", 2.0, "L", 0.5), ("IMG_7221", 2.5, "V", 0.55), ("IMG_7269", 1.0, "P", 0.45),
        ("IMG_7256", 1.0, "L", 0.5), ("IMG_7261", 2.4, "S", 0.5), ("IMG_7270", 2.5, "V", 0.5), ("IMG_7241", 3.0, "P", 0.45),
        ("IMG_7285", 2.0, "L", 0.5), ("IMG_7288", 1.0, "S", 0.5), ("IMG_7271", 1.6, "P", 0.38), ("IMG_7272", 2.0, "P", 0.5),
        ("IMG_7289", 4.0, "L", 0.5), ("IMG_7300", 13.0, "S", 0.5), ("IMG_7294", 3.0, "P", 0.45), ("IMG_7307", 8.0, "L", 0.5),
        ("IMG_7308", 9.3, "V", 0.45), ("IMG_7366", 2.0, "P", 0.5), ("IMG_7309", 6.0, "L", 0.5), ("IMG_7299", 5.0, "S", 0.5),
        ("IMG_7295", 2.0, "V", 0.5), ("IMG_7306", 1.5, "L", 0.45), ("IMG_7301", 2.0, "L", 0.5), ("IMG_7290", 8.0, "L", 0.5),
        ("IMG_7243", 2.0, "V", 0.5), ("IMG_7293", 1.0, "P", 0.35), ("IMG_7369", 4.0, "S", 0.5), ("IMG_7746", 4.0, "V", 0.5),
        ("IMG_7756", 3.0, "L", 0.5), ("IMG_7298", 2.0, "L", 0.5), ("IMG_7305", 2.0, "S", 0.5)]
if len(sys.argv) > 6: PICS = [tuple(p) for p in json.load(open(sys.argv[6]))]
n = len(cuts) - 1; assert len(PICS) >= n, (len(PICS), n)
AR = {"P": 3 / 4, "V": 4 / 5, "L": 4 / 3, "S": 1.0}
WIDTH = {"P": (0.56, 0.66), "V": (0.60, 0.70), "L": (0.72, 0.82), "S": (0.62, 0.72)}   # share of the frame width

def best_frame(clip, t, kind, cx):
    """sharpest frame within +-0.4 s of t, cropped to the wanted shape"""
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, t - 0.4)), "-i", f"{SRC}/{clip}.mov", "-t", "0.8",
                        "-vf", "scale=-2:1440:flags=lanczos,fps=15", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                       capture_output=True, check=True)
    hh = 1440
    a = np.frombuffer(p.stdout, np.uint8); ww = 2560; k = len(a) // (ww * hh * 3); fr = a[:k * ww * hh * 3].reshape(k, hh, ww, 3)
    sharp = [cv2.Laplacian(cv2.cvtColor(cv2.resize(f, (640, 360)), cv2.COLOR_RGB2GRAY), cv2.CV_64F).var() for f in fr]
    f = fr[int(np.argmax(sharp))]
    cw = int(min(ww, hh * AR[kind])); x0 = int((ww - cw) * cx)
    return f[:, x0:x0 + cw]

rng = np.random.default_rng(5)
title = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(title)
f1 = ImageFont.truetype(f"{FONTS}/InstrumentSerif-Italic.ttf", 132)
f2 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 46); f2.set_variation_by_axes([14, 500])
d.text((W / 2, 300), "Barcelona", font=f1, fill=(255, 255, 255, 255), anchor="ms")
d.text((W / 2, 372), "V L O G", font=f2, fill=(255, 255, 255, 235), anchor="ms")
title = np.asarray(title).astype(np.float32); ta = title[..., 3:4] / 255

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
lastx = 0
for s in range(n):
    clip, t, kind, cx = PICS[s]
    img = best_frame(clip, t, kind, cx)
    wf = rng.uniform(*WIDTH[kind]); ww = int(W * wf) // 2 * 2; hh = int(ww / AR[kind]) // 2 * 2
    tile = np.asarray(Image.fromarray(img).resize((ww, hh), Image.LANCZOS))
    # position: alternate left / right lean, vertical jitter, kept below the title and above the caption zone
    side = -1 if s % 2 == 0 else 1
    xc = W / 2 + side * rng.uniform(10, (W - ww) / 2 - 40 if (W - ww) / 2 > 60 else 20)
    yc = rng.uniform(980, 1080)
    X = int(np.clip(xc - ww / 2, 30, W - ww - 30)); Y = int(np.clip(yc - hh / 2, 440, 1700 - hh))
    canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG; canvas[Y:Y + hh, X:X + ww] = tile
    frame = np.clip(canvas.astype(np.float32) * (1 - ta) + title[..., :3] * ta + 0.5, 0, 255).astype(np.uint8).tobytes()
    for i in range(int(round(cuts[s] * FPS)), int(round(cuts[s + 1] * FPS))): enc.stdin.write(frame)
enc.stdin.close(); enc.wait(); print("done", out, n, "stills")
