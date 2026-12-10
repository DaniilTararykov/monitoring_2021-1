# person masks + background (sky/horizon) motion for the fireworks section
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path='../models/selfie_multiclass.tflite'),
    running_mode=vision.RunningMode.VIDEO, output_confidence_masks=True))
A, B = 280, 398
c = cv2.VideoCapture('base.mp4'); idx, M, Sh = [], [], []
prev = pkeep = None; acc = np.zeros(2)
for i in range(B):
    ok, f = c.read()
    if i < A: continue
    rgb = cv2.cvtColor(f, cv2.COLOR_BGR2RGB)
    r = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / 30))
    person = 1 - r.confidence_masks[0].numpy_view()
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    keep = cv2.erode((cv2.resize(person, (1080, 1920)) < 0.2).astype(np.uint8), np.ones((31, 31), np.uint8))
    if prev is not None:
        pts = cv2.goodFeaturesToTrack(prev, 500, 0.01, 10, mask=pkeep)
        if pts is not None:
            nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, pts, None, winSize=(21, 21), maxLevel=3)
            d = (nxt - pts)[st[:, 0] == 1][:, 0]
            if len(d) > 10: acc = acc + np.median(d, 0)
    idx.append(i); M.append(cv2.resize(person, (270, 480)).astype(np.float16)); Sh.append(acc.copy())
    prev, pkeep = g, keep
np.savez_compressed('fw_masks.npz', idx=np.array(idx), m=np.stack(M), s=np.stack(Sh))
for k in range(0, len(idx), 10): print(idx[k], np.round(Sh[k], 1))
