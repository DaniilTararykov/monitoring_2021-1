# face crops for SyncNet: 25 fps, 224x224 BGR, cropped like syncnet_python (box from face landmarks)
import subprocess, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, model, out = sys.argv[1:4]
_wh = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                               "-of", "csv=p=0", src]).decode().split(",")
W, H = (1080, 1920) if int(_wh[1]) > int(_wh[0]) else (1920, 1080)      # portrait or landscape, never squashed
lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.IMAGE))
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=25,scale={W}:{H}", "-f", "rawvideo",
                      "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
boxes, frames = [], []
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3:
        break
    img = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=img.copy()))
    if r.face_landmarks:
        xs = np.array([q.x for q in r.face_landmarks[0]]) * W
        ys = np.array([q.y for q in r.face_landmarks[0]]) * H
        boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
    else:
        boxes.append(None)
    frames.append(cv2.resize(img, (W // 2, H // 2)))
# fill gaps and smooth the box like the original pipeline
idx = [i for i, bx in enumerate(boxes) if bx is not None]
arr = np.array([boxes[i] for i in idx], float)
full = np.stack([np.interp(range(len(boxes)), idx, arr[:, c]) for c in range(4)], 1)
from scipy.signal import medfilt
full = np.stack([medfilt(full[:, c], 13) for c in range(4)], 1) / 2
crops = []
cs = 0.4
for img, (x0, y0, x1, y1) in zip(frames, full):
    bs = max(x1 - x0, y1 - y0) / 2
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bp = int(bs * (1 + 2 * cs))
    pad = np.pad(img, ((bp, bp), (bp, bp), (0, 0)), constant_values=110)
    my, mx = cy + bp, cx + bp
    c = pad[int(my - bs):int(my + bs * (1 + 2 * cs)), int(mx - bs * (1 + cs)):int(mx + bs * (1 + cs))]
    crops.append(cv2.cvtColor(cv2.resize(c, (224, 224)), cv2.COLOR_RGB2BGR))
np.save(out, np.stack(crops))
print(out, len(crops), "frames,", len(idx), "with a face")
