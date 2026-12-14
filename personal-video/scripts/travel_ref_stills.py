# Stills reel that copies a reference exactly: its cut frames and every tile's size / position / shape (layout json),
# its background, its sound up to the end-card pause; pictures chosen to suit each tile's orientation, cropped on faces.
# usage: build_refstills.py SRC LAYOUT.json AUDIO END_S OUT FONTS "r,g,b"(title colour)
import subprocess, sys, os, json, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image, ImageDraw, ImageFont
SRC, LAY, audio, END, out, FONTS, FG = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5], sys.argv[6], sys.argv[7]
FG = tuple(int(v) for v in FG.split(","))
MODEL = sys.argv[8]
W, H, FPS = 1080, 1920, 30
lay = json.load(open(LAY)); BG = tuple(lay["bg"]); segs = lay["segs"]
for i in range(len(segs)):                                  # a mis-detected (transition) box takes its neighbour's
    bx = segs[i][2]
    if bx[2] - bx[0] < 0.45 or bx[3] - bx[1] < 0.18: segs[i][2] = segs[i - 1][2] if i else segs[i + 1][2]
segs[0][0] = 0
for i in range(len(segs) - 1): segs[i][1] = segs[i + 1][0]   # no gaps: each picture holds until the next one
segs[-1][1] = int(round(END * FPS))                        # last picture holds until the music stops
ORDER = [("IMG_7205", 3.0, "P"), ("IMG_7206", 2.0, "L"), ("IMG_7221", 2.5, "P"), ("IMG_7269", 1.0, "P"), ("IMG_7256", 1.0, "L"),
         ("IMG_7261", 2.4, "L"), ("IMG_7270", 2.5, "P"), ("IMG_7241", 3.0, "P"), ("IMG_7243", 2.0, "P"), ("IMG_7272", 2.0, "P"),
         ("IMG_7285", 2.0, "L"), ("IMG_7288", 1.0, "L"), ("IMG_7271", 1.6, "P"), ("IMG_7289", 4.0, "L"), ("IMG_7290", 8.0, "L"),
         ("IMG_7293", 1.0, "P"), ("IMG_7294", 3.0, "P"), ("IMG_7295", 2.0, "P"), ("IMG_7298", 2.0, "L"), ("IMG_7299", 5.0, "L"),
         ("IMG_7300", 13.0, "L"), ("IMG_7301", 2.0, "L"), ("IMG_7305", 2.0, "L"), ("IMG_7306", 1.5, "L"), ("IMG_7307", 8.0, "L"),
         ("IMG_7308", 9.3, "P"), ("IMG_7309", 6.0, "L"), ("IMG_7366", 2.0, "P"), ("IMG_7369", 4.0, "P"), ("IMG_7746", 4.0, "P"),
         ("IMG_7756", 3.0, "L")]
DUR = {c: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                         f"{SRC}/{c}.mov"]).decode()) for c, _, _ in ORDER}
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL)))
CACHE = os.path.join(os.path.dirname(out), "frame_cache"); os.makedirs(CACHE, exist_ok=True)

def sharp_frame(clip, t):
    fn = f"{CACHE}/{clip}_{t:.2f}.png"
    if os.path.exists(fn): return np.asarray(Image.open(fn))
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, t - 0.4)), "-i", f"{SRC}/{clip}.mov", "-t", "0.8",
                        "-vf", "scale=2560:1440:flags=lanczos,fps=15", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                       capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); k = len(a) // (2560 * 1440 * 3); fr = a[:k * 2560 * 1440 * 3].reshape(k, 1440, 2560, 3)
    s = [cv2.Laplacian(cv2.cvtColor(cv2.resize(f, (640, 360)), cv2.COLOR_RGB2GRAY), cv2.CV_64F).var() for f in fr]
    img = np.ascontiguousarray(fr[int(np.argmax(s))]); Image.fromarray(img).save(fn); return img

def crop_to(img, ar):
    """crop the 16:9 frame to aspect ar (w/h), centred on a face if there is one"""
    h, w = img.shape[:2]
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img[::2, ::2])))
    fx, fy = (0.5, 0.45)
    if r.face_landmarks:
        xs = [p.x for p in r.face_landmarks[0]]; ys = [p.y for p in r.face_landmarks[0]]; fx, fy = np.mean(xs), np.mean(ys)
    if ar < w / h:
        cw = int(h * ar); x0 = int(np.clip(fx * w - cw / 2, 0, w - cw)); return img[:, x0:x0 + cw]
    ch = int(w / ar); y0 = int(np.clip(fy * h - ch / 2, 0, h - ch)); return img[y0:y0 + ch]

# assign pictures in story order, matching the tile orientation; second pass uses other moments of the clips
used = {c: 0 for c, _, _ in ORDER}; plan = []; queue = []
for a, b, box in segs:
    bw = (box[2] - box[0]) * W; bh = (box[3] - box[1]) * H; ar = bw / bh
    want = "P" if ar < 0.95 else ("L" if ar > 1.05 else None)
    if not queue: queue = list(ORDER)                       # every clip once, then again (other moments)
    pick = next((q for q in queue if want is None or q[2] == want), queue[0])
    queue.remove(pick); c, t, o = pick
    tt = min(DUR[c] - 0.5, t + 1.3 * used[c]); used[c] += 1
    plan.append((a, b, box, c, tt))

# title, high enough to stay clear of the tiles
title = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(title); col = FG + (255,)
d.text((W / 2, 245), "Barcelona", font=ImageFont.truetype(f"{FONTS}/InstrumentSerif-Italic.ttf", 120), fill=col, anchor="ms")
f2 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 40); f2.set_variation_by_axes([14, 500])
d.text((W / 2, 302), "V L O G", font=f2, fill=col, anchor="ms")
title = np.asarray(title).astype(np.float32); ta = title[..., 3:4] / 255

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
written = 0
for a, b, box, c, tt in plan:
    X0, Y0, X1, Y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
    if Y0 < 340: Y1 += 340 - Y0; Y0 = 340                          # keep clear of the title
    w, h = (X1 - X0) // 2 * 2, (Y1 - Y0) // 2 * 2
    tile = np.asarray(Image.fromarray(np.ascontiguousarray(crop_to(sharp_frame(c, tt), w / h))).resize((w, h), Image.LANCZOS))
    canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG; canvas[Y0:Y0 + h, X0:X0 + w] = tile
    frame = np.clip(canvas.astype(np.float32) * (1 - ta) + title[..., :3] * ta + 0.5, 0, 255).astype(np.uint8).tobytes()
    if written < a:                                                   # gap (should not happen): hold this picture
        b = b
    for _ in range(max(0, b - max(a, written))): enc.stdin.write(frame)
    written = max(written, b)
enc.stdin.close(); enc.wait(); print("done", out, len(plan), "pictures", [p[3][4:] for p in plan])
