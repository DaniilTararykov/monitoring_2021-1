"""Check a love-me edit list before rendering: face sharpness in every segment (the phone hunts for focus after a
hand swipe) and the chin line in every title segment (the title must sit below his chin).

usage: python check_love_me.py <edit.json> <face_landmarker.task> [write]
prints soft stretches per segment; with "write" it stores each title's "top" (just under his lowest chin) in the
edit list.
"""
import json
import subprocess
import sys

import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

EDIT, MODEL = sys.argv[1:3]
WRITE = len(sys.argv) > 3
E = json.load(open(EDIT))
W, H = 960, 540
lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=MODEL), running_mode=vision.RunningMode.IMAGE))


def take_time(s, t):
    sh = s.get("shift", 0.0)
    if "ease_to" in s:
        sh *= float(np.clip((s["ease_to"] - t) / (s["ease_to"] - s["t0"]), 0, 1))
    return s["pass"] + t + sh


def frames(take, t0, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i",
                          f"{E['src_dir']}/{take}.MOV", "-vf", f"scale={W}:{H},fps=15", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


END = 20.67
for i, s in enumerate(E["segments"]):
    t1 = min(s["t1"], END)
    F = frames(s["take"], take_time(s, s["t0"]), t1 - s["t0"])
    sharp, chins, brows, eyes = [], [], [], []
    for j, f in enumerate(F):
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=f.copy()))
        sm = f[::8, ::8].astype(np.int16)
        hand = ((sm[..., 0] > 150) & (sm[..., 0] > sm[..., 1]) & (sm[..., 0] - sm[..., 2] > 35)).mean() > 0.25
        if not r.face_landmarks or hand:
            sharp.append(np.nan)
            continue
        L = r.face_landmarks[0]
        xs, ys = np.array([q.x for q in L]) * W, np.array([q.y for q in L]) * H
        x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
        crop = cv2.cvtColor(f[max(0, y0):y1, max(0, x0):x1], cv2.COLOR_RGB2GRAY)
        crop = cv2.resize(crop, (200, int(200 * crop.shape[0] / max(1, crop.shape[1]))))
        sharp.append(cv2.Laplacian(crop, cv2.CV_32F).var())
        chins.append(L[152].y)
        eyes.append((L[159].y + L[386].y) / 2)
        brows.append(L[10].y - 0.35 * (L[152].y - L[10].y))      # roughly the top of his hair
    sharp = np.array(sharp)
    ref = np.nanpercentile(sharp, 85) if np.isfinite(sharp).any() else 1
    soft = [s["t0"] + j / 15 for j, v in enumerate(sharp) if np.isfinite(v) and v < 0.5 * ref]
    s["soft"] = round(len(soft) / max(1, np.isfinite(sharp).sum()), 3)
    s["chin"] = round(float(np.percentile(chins, 90)), 3) if chins else None
    s["head"] = round(float(np.percentile(brows, 10)), 3) if brows else None
    s["eyes"] = round(float(np.median(eyes)), 3) if eyes else None
    print(f"{i}: {s['take']}@{s['pass']} {s['t0']:.2f}-{t1:.2f} look {s['look']}  soft {s['soft']:.0%}"
          f" {' '.join(f'{t:.2f}' for t in soft)}  chin(90%) {s['chin']}")
if WRITE:
    for ti in E.get("titles", []):
        segs = [s for s in E["segments"] if s["look"] == "B" and s["t0"] < ti["t1"] and min(s["t1"], END) > ti["t0"]
                and s.get("chin")]
        if segs and E.get("title_pos") == "center":
            # the reference look: the word behind him, its middle at his chin line, never above his mouth
            # the word behind his head: its top at his eye line, so the letters frame his face and he covers the middle
            for k in ("yc", "bottom"):
                ti.pop(k, None)
            ti["top"] = round(float(np.median([s["eyes"] for s in segs])), 3)
        elif segs:
            ti.pop("top", None)
            # bottom of the letters a little below the top of his head (the highest it gets in the segment), so his
            # hair overlaps the masthead and his face never does
            ti["bottom"] = round(min(s["head"] for s in segs) + 0.10, 3)
    json.dump(E, open(EDIT, "w"), indent=1)
    print("titles:", [(round(t["t0"], 2), t["width"], t.get("bottom")) for t in E["titles"]])
