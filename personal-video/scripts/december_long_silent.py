# Longer, silent versions of the five reference styles (he adds his own sound), from the December folder.
# usage: long5.py ROOT STYLE OUT       STYLE: yellow | vlog | white | blue | swap
import subprocess, sys, json, glob, os, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image
ROOT, STYLE, OUT = sys.argv[1:4]
MOV = f"{ROOT}/mov"; TR = f"{ROOT}/../tr"; MODEL = f"{ROOT}/../models/face.task"
FPS = 30

def clip_frames(stem, start, dur, w, h, cx=0.5, cy=0.5):
    vf = (f"crop='min(iw,ih*{w}/{h})':'min(ih,iw*{h}/{w})':(iw-ow)*{cx}:(ih-oh)*{cy},"
          f"scale={w}:{h}:flags=lanczos,fps={FPS}")
    full = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                          f"{MOV}/{stem}.mov"]).decode())
    start = max(0.0, min(start, full - dur - 0.15))          # never run past the end of the clip (no frozen frame)
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", f"{MOV}/{stem}.mov", "-t", str(dur + 0.3), "-vf", vf,
                        "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); n = len(a) // (w * h * 3); return a[:n * w * h * 3].reshape(n, h, w, 3)

def encoder(W, H, END):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                             "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
                             "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-t", str(END),
                             "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)

if STYLE == "yellow":            # ref 1: yellow, centred 4:3 window grows over the first 2.8 s, 5 fps holds, real-time bursts
    W, H, HOLD = 1080, 1920, 6; BG = (252, 226, 114); FW, FH = 922, 692
    SH = [("IMG_7065", 1.0, .5, .5), ("IMG_7206", 4.0), ("IMG_7234", 6.0, .5, .6), ("IMG_7255", 2.0), ("IMG_7272", 4.0),
          ("IMG_7286", 4.0), ("IMG_7292", 6.0, .5, .4), ("IMG_7298", 3.5), ("IMG_7307", 25.0), ("IMG_7310", 13.0, .5, .45),
          ("IMG_7351", 8.0, .5, .35), ("IMG_7369", 8.0), ("IMG_7696", 5.0), ("IMG_7745", 3.0), ("IMG_7901", 10.0),
          ("IMG_8048", 10.0), ("IMG_8050", 4.0), ("IMG_7904", 7.0)]
    D = 1.2; cuts = [k * D for k in range(len(SH) + 1)]; END = cuts[-1] + 0.8; cuts[-1] = END
    RT = [(cuts[8] + 0.2, cuts[8] + 0.85), (cuts[-2] + 0.3, cuts[-2] + 0.95)]   # two real-time bursts, as in the reference
    enc = encoder(W, H, END)
    for s, sh in enumerate(SH):
        a, b = int(round(cuts[s] * FPS)), int(round(cuts[s + 1] * FPS))
        fr = clip_frames(sh[0], sh[1], (b - a) / FPS, FW, FH, *(sh[2:] or (.5, .5)))
        for i in range(a, b):
            t = i / FPS; rt = any(x <= t < y for x, y in RT)
            k = (i - a) if rt else (i // HOLD) * HOLD - a; img = fr[int(np.clip(k, 0, len(fr) - 1))]
            tq = t if rt else (i // HOLD) * HOLD / FPS
            ww = int(round(W * (0.29 + 0.56 * min(1.0, tq / 2.8)) / 2)) * 2; hh = int(round(ww * 3 / 4 / 2)) * 2
            win = cv2.resize(img, (ww, hh), interpolation=cv2.INTER_AREA) if ww != FW else img
            c = np.empty((H, W, 3), np.uint8); c[:] = BG; y0, x0 = (H - hh) // 2, (W - ww) // 2; c[y0:y0 + hh, x0:x0 + ww] = win
            enc.stdin.write(c.tobytes())

elif STYLE == "vlog":            # ref 2: 4:3 full frame, 6 fps holds, the reference's irregular cut rhythm repeated
    W, H, HOLD = 1440, 1080, 5
    SH = [("IMG_7205", 8.0), ("IMG_7206", 6.0), ("IMG_7243", 14.0), ("IMG_7261", 5.0), ("IMG_7269", 3.0), ("IMG_7285", 3.0),
          ("IMG_7287", 1.0), ("IMG_7289", 2.0), ("IMG_7290", 3.0), ("IMG_7291", 18.0), ("IMG_7295", 4.0), ("IMG_7299", 12.0),
          ("IMG_7300", 18.0), ("IMG_7301", 4.0), ("IMG_7305", 3.0), ("IMG_7306", 3.0), ("IMG_7308", 6.0), ("IMG_7309", 15.0),
          ("IMG_7352", 20.0, .5, .15), ("IMG_7358", 9.0, .5, .62), ("IMG_7366", 6.0), ("IMG_7696", 15.0), ("IMG_7757", 8.0),
          ("IMG_7903", 10.0), ("IMG_7945", 2.0), ("IMG_8049", 3.0), ("IMG_8051", 6.0, .5, .41), ("IMG_8052", 3.5),
          ("copy_4FA635CC-D353-4E04-9A48-39FCDA8CFE65", 8.0), ("IMG_7904", 9.0)]
    PAT = [.67, .62, .5, .63, .5, .5, 1.12, .79, .5, .46, .5, .29, .34, .29, .5, .33, .38, .37, .5, .33, .5]
    durs = [PAT[k % len(PAT)] * 1.2 for k in range(len(SH))]; durs[-1] = 1.2
    cuts = [0.0]; [cuts.append(cuts[-1] + d) for d in durs]; END = cuts[-1]
    enc = encoder(W, H, END)
    for s, sh in enumerate(SH):
        a, b = int(round(cuts[s] * FPS)), int(round(cuts[s + 1] * FPS))
        fr = clip_frames(sh[0], sh[1], (b - a) / FPS, W, H, *(sh[2:] or (.5, .5)))
        for i in range(a, b):
            k = ((i - a) // HOLD) * HOLD; enc.stdin.write(np.ascontiguousarray(fr[min(k, len(fr) - 1)]).tobytes())

elif STYLE in ("white", "blue"):  # refs 3 / 4: one still per step, tile shapes and places taken from the reference, cycled
    W, H = 1080, 1920
    lay = json.load(open(f"{TR}/ref{3 if STYLE == 'white' else 4}_layout.json")); BG = tuple(lay["bg"])
    boxes = [sg[2] for sg in lay["segs"] if sg[2][2] - sg[2][0] >= 0.45 and sg[2][3] - sg[2][1] >= 0.18]
    STEP = 0.3 if STYLE == "white" else 0.2; N = 72 if STYLE == "white" else 105
    order = json.load(open(f"{ROOT}/order.json"))["photos"]; pool, kept = [], []
    for s in order:                                          # every distinct photo, one per burst
        th = np.asarray(Image.open(f"{ROOT}/jpg/{s}.jpg").convert("L").resize((32, 32))).astype(float)
        if any(np.abs(th - k).mean() < 24 for k in kept[-3:]): continue
        pool.append(s); kept.append(th)
    if len(pool) > N: pool = [pool[int((k + (0.25 if STYLE == "blue" else 0.75)) * len(pool) / N)] for k in range(N)]
    det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL)))
    def crop_to(img, ar):
        h, w = img.shape[:2]; r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img[::4, ::4])))
        fx, fy = 0.5, 0.42
        if r.face_landmarks: fx = np.mean([p.x for p in r.face_landmarks[0]]); fy = np.mean([p.y for p in r.face_landmarks[0]])
        if ar < w / h: cw = int(h * ar); x0 = int(np.clip(fx * w - cw / 2, 0, w - cw)); return img[:, x0:x0 + cw]
        ch = int(w / ar); y0 = int(np.clip(fy * h - ch / 2, 0, h - ch)); return img[y0:y0 + ch]
    orient = lambda s: "P" if Image.open(f"{ROOT}/jpg/{s}.jpg").size[1] > Image.open(f"{ROOT}/jpg/{s}.jpg").size[0] else "L"
    queue = [(s, orient(s)) for s in pool]; n = len(queue); END = n * STEP
    enc = encoder(W, H, END); bi = 0
    for k in range(n):
        box = boxes[bi % len(boxes)]; ar = ((box[2] - box[0]) * W) / ((box[3] - box[1]) * H)
        want = "P" if ar < 0.95 else ("L" if ar > 1.05 else None)
        pick = next((q for q in queue[:4] if want is None or q[1] == want), queue[0]); queue.remove(pick); bi += 1
        X0, Y0, X1, Y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H); w, h = (X1 - X0) // 2 * 2, (Y1 - Y0) // 2 * 2
        img = np.asarray(Image.open(f"{ROOT}/jpg/{pick[0]}.jpg").convert("RGB"))
        tile = np.asarray(Image.fromarray(np.ascontiguousarray(crop_to(img, w / h))).resize((w, h), Image.LANCZOS))
        c = np.empty((H, W, 3), np.uint8); c[:] = BG; c[Y0:Y0 + h, X0:X0 + w] = tile; fr = c.tobytes()
        for _ in range(int(round((k + 1) * STEP * FPS)) - int(round(k * STEP * FPS))): enc.stdin.write(fr)

else:                            # ref 5: 4:3, 6 fps, mosaic intro, next shot peeks in as a window and takes over
    W, H, HOLD = 1440, 1080, 5
    SH = [("IMG_7300", 18.0), ("IMG_7234", 6.0, .5, .6), ("IMG_7261", 5.0), ("IMG_7272", 4.0), ("IMG_7287", 1.0),
          ("IMG_7290", 3.0), ("IMG_7299", 12.0), ("IMG_7306", 3.0), ("IMG_7292", 6.0, .5, .4), ("IMG_7308", 6.0),
          ("IMG_7310", 13.0, .5, .45), ("IMG_7358", 9.0, .5, .62), ("IMG_7366", 6.0), ("IMG_7757", 8.0), ("IMG_7903", 10.0),
          ("IMG_7945", 2.0)]
    cuts = [0.0, 2.2] + [2.2 + 1.35 * k for k in range(1, len(SH))]; END = cuts[-1]
    cache = {}
    def at(s, k):
        if s not in cache:
            sh = SH[s]; cache[s] = clip_frames(sh[0], sh[1], cuts[s + 1] - cuts[s] + 1.2, W, H, *(sh[2:] or (.5, .5)))
            for q in [q for q in cache if q < s - 1]: cache.pop(q)
        fr = cache[s]; return fr[int(np.clip(k, 0, len(fr) - 1))]
    CORN = [(0.62, 0.08), (0.06, 0.62), (0.60, 0.60), (0.08, 0.10)]
    def place(c, img, sc, corner):
        pw, ph = int(W * sc) // 2 * 2, int(H * sc) // 2 * 2; cx, cy = corner
        x = min(max(30, int(cx * (W - pw) / 0.68)), W - pw - 30); y = min(max(30, int(cy * (H - ph) / 0.68)), H - ph - 30)
        c[y:y + ph, x:x + pw] = cv2.resize(img, (pw, ph), interpolation=cv2.INTER_AREA)
    enc = encoder(W, H, END)
    for i in range(int(round(END * FPS))):
        tq = (i // HOLD) * HOLD / FPS; s = max(k for k, c in enumerate(cuts[:-1]) if tq >= c - 1e-6)
        k = int(round((tq - cuts[s]) * FPS)); base = at(s, k).copy()
        if s == 0 and tq < 1.4:
            t3 = cv2.resize(base, (W // 3, H // 3), interpolation=cv2.INTER_AREA); base = np.vstack([np.hstack([t3] * 3)] * 3)[:H, :W]
        p = (tq - cuts[s]) / 0.5
        if s > 0 and p < 1: place(base, at(s - 1, k + int((cuts[s] - cuts[s - 1]) * FPS)), 0.42 * (1 - p) + 0.14, CORN[(s + 1) % 4])
        q = (tq - (cuts[s + 1] - 0.5)) / 0.5
        if 0 <= q < 1 and s + 1 < len(SH): place(base, at(s + 1, 0), 0.16 + 0.3 * q, CORN[s % 4])
        enc.stdin.write(np.ascontiguousarray(base).tobytes())
enc.stdin.close(); enc.wait(); print("done", STYLE, OUT, round(END, 2), "s")
