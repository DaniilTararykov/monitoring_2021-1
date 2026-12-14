# Stills reel that copies reference 3 or 4 exactly (cut frames, every tile's size / position / shape, background,
# sound up to the end-card pause), filled with the December photos in shooting order; no text.
# usage: build_ref34_dec.py ROOT LAYOUT.json AUDIO END_S OUT FACE_MODEL
import subprocess, sys, json, glob, os, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image
ROOT, LAY, audio, END, out, MODEL = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5], sys.argv[6]
W, H, FPS = 1080, 1920, 30
lay = json.load(open(LAY)); BG = tuple(lay["bg"]); segs = lay["segs"]
for i in range(len(segs)):                                  # a mis-detected (transition) box takes its neighbour's
    bx = segs[i][2]
    if bx[2] - bx[0] < 0.45 or bx[3] - bx[1] < 0.18: segs[i][2] = segs[i - 1][2] if i else segs[i + 1][2]
segs[0][0] = 0
for i in range(len(segs) - 1): segs[i][1] = segs[i + 1][0]
segs[-1][1] = int(round(END * FPS))
PICK = ["7067", "7120", "7203", "7208", "7209", "7218", "7238", "7242", "7244", "7245", "7249", "7260", "7262", "7264",
        "7273", "7274", "7296", "7297", "7302", "7303", "7315", "7353", "7355", "7356", "7364", "7365", "7367", "7398",
        "7399", "7404", "7412", "7447", "7450", "7454", "7459", "7460", "7487", "7498", "7502", "7504", "7514", "7515",
        "7520", "7524", "7526", "7544", "7549", "7652", "7663", "7664", "7666", "7674", "7676", "7693", "7695", "7708",
        "7721", "Size", "CA00", "A3B2", "ACE5", "1943", "7905", "7944", "7946", "7949", "8039"]
order = json.load(open(f"{ROOT}/order.json"))["photos"]          # all photos sorted by capture time
import os as _os
used = lambda s: any(s.startswith("IMG_" + p) or s.startswith(p) for p in PICK)
if _os.environ.get("ALT") == "2":                                # third version: all photos, deduped, other picks
    pool, kept = [], []
    for s in order:
        th = np.asarray(Image.open(f"{ROOT}/jpg/{s}.jpg").convert("L").resize((32, 32))).astype(float)
        if any(np.abs(th - k).mean() < 26 for k in kept[-3:]): continue
        pool.append(s); kept.append(th)
    n = len(segs); step = len(pool) / n
    pool = [pool[min(len(pool) - 1, int((k + 0.5) * step))] for k in range(n)] if len(pool) > n else pool
elif _os.environ.get("ALT"):                                       # second version: the photos NOT in the first pick,
    pool, kept = [], []                                          # skipping near-duplicates of the last 3 kept ones
    for s in order:
        if used(s): continue
        th = np.asarray(Image.open(f"{ROOT}/jpg/{s}.jpg").convert("L").resize((32, 32))).astype(float)
        if any(np.abs(th - k).mean() < 30 for k in kept[-3:]): continue
        pool.append(s); kept.append(th)
    need = len(segs) - len(pool)
    if need > 0:                                                 # top up with first-version photos, in time order
        extra = [s for s in order if used(s)]
        extra = [extra[int(k)] for k in np.linspace(0, len(extra) - 1, need)]
        pool = [s for s in order if s in set(pool) | set(extra)]
else:
    pool = [s for s in order if used(s)]
def orient(s):
    w, h = Image.open(f"{ROOT}/jpg/{s}.jpg").size; return "P" if h > w else "L"
ORDER = [(s, orient(s)) for s in pool]
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL)))
def crop_to(img, ar):
    h, w = img.shape[:2]; small = np.ascontiguousarray(img[::4, ::4])
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=small)); fx, fy = 0.5, 0.42
    if r.face_landmarks:
        fx = np.mean([p.x for p in r.face_landmarks[0]]); fy = np.mean([p.y for p in r.face_landmarks[0]])
    if ar < w / h:
        cw = int(h * ar); x0 = int(np.clip(fx * w - cw / 2, 0, w - cw)); return img[:, x0:x0 + cw]
    ch = int(w / ar); y0 = int(np.clip(fy * h - ch / 2, 0, h - ch)); return img[y0:y0 + ch]
idx = sorted(set(int(round(v)) for v in np.linspace(0, len(ORDER) - 1, min(len(segs), len(ORDER)))))
ORDER = [ORDER[k] for k in idx]                                  # spread evenly over the whole trip
plan = []; queue = []
for a, b, box in segs:
    ar = ((box[2] - box[0]) * W) / ((box[3] - box[1]) * H); want = "P" if ar < 0.95 else ("L" if ar > 1.05 else None)
    if not queue: queue = list(ORDER)
    pick = next((q for q in queue if want is None or q[1] == want), queue[0]); queue.remove(pick); plan.append((a, b, box, pick[0]))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for a, b, box, s in plan:
    X0, Y0, X1, Y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
    w, h = (X1 - X0) // 2 * 2, (Y1 - Y0) // 2 * 2
    img = np.asarray(Image.open(f"{ROOT}/jpg/{s}.jpg").convert("RGB"))
    tile = np.asarray(Image.fromarray(np.ascontiguousarray(crop_to(img, w / h))).resize((w, h), Image.LANCZOS))
    canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG; canvas[Y0:Y0 + h, X0:X0 + w] = tile
    fr = canvas.tobytes()
    for _ in range(b - a): enc.stdin.write(fr)
enc.stdin.close(); enc.wait(); print("done", out, len(plan), "pictures,", len(ORDER), "in pool")
