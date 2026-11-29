"""Lip-sync reel after the "do you love me" reference: two looks cut on the lyrics, the reference song as audio.

Look A (verse) carries the sung line as two small white serif captions left and right of his head; look B
(chorus) has a huge dark-red "LOVE ME" behind him (he is cut out with a person segmenter and put back in
front of it). The phone heard the song while he performed, so every take is synced by audio: a segment shows
the take at  pass_start + song_time  (+ a small per-segment lip offset).

usage: python love_me_reel.py <edit.json> <ref_song.(mp4|wav)> <out.mp4>
edit.json:
  {"src_dir": ".../src", "seg_model": ".../selfie_multiclass.tflite",
   "title_font": ".../Montserrat.ttf", "caption_font": ".../LiberationSerif-Regular.ttf",
   "segments": [{"t0": 0.0, "t1": 0.70, "take": "IMG_4682", "pass": 1.89, "look": "A", "shift": 0.0}, ...],
   "captions": [{"t0": 0.0, "t1": 0.70, "left": "she say", "right": "do you"}, ...],
   "titles": [{"t0": 0.70, "t1": 3.00, "width": 0.66, "yc": 0.52}, ...]}
Song time 0 = the first frame. Frames are 1920x1080 at 30 fps.
"""
import json
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

EDIT, SONG, OUT = sys.argv[1:4]
E = json.load(open(EDIT))
FPS, W, H = 30, 1920, 1080
DUR = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                     SONG]).decode())
N = int(DUR * FPS)
TITLE_RGB = (100, 2, 4)
TITLE_ALPHA = 0.92


def reader(take, t):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{max(0, t):.3f}", "-i", f"{E['src_dir']}/{take}.MOV",
                          "-vf", f"scale={W}:{H}:flags=lanczos,fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            p.kill()
            return
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)


# --- text layers (alpha masks), cached by their parameters
_cache = {}


def title_alpha(width, yc):
    key = ("t", width, yc)
    if key not in _cache:
        font_path = E["title_font"]
        f = ImageFont.truetype(font_path, 400)
        try:
            f.set_variation_by_name("ExtraBold")
        except Exception:
            pass
        bb = f.getbbox("LOVE ME")
        size = int(400 * width * W / (bb[2] - bb[0]))
        f = ImageFont.truetype(font_path, size)
        try:
            f.set_variation_by_name("ExtraBold")
        except Exception:
            pass
        bb = f.getbbox("LOVE ME")
        im = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(im)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]
        y = yc * H - (bb[1] + bb[3]) / 2
        d.text((x, y), "LOVE ME", font=f, fill=255)
        _cache[key] = np.asarray(im, np.float32)[..., None] / 255
    return _cache[key]


def caption_alpha(left, right):
    key = ("c", left, right)
    if key not in _cache:
        f = ImageFont.truetype(E["caption_font"], int(0.060 * H))
        im = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(im)
        for text, cx in ((left, E.get("cap_left", 0.21)), (right, E.get("cap_right", 0.79))):
            if text:
                bb = f.getbbox(text)
                d.text((cx * W - (bb[2] - bb[0]) / 2 - bb[0], 0.53 * H - bb[3]), text, font=f, fill=255)
        a = np.asarray(im, np.float32) / 255
        _cache[key] = cv2.GaussianBlur(a, (0, 0), 0.6)[..., None]
    return _cache[key]


# --- person segmentation for the title-behind effect
import mediapipe as mp  # noqa: E402
from mediapipe.tasks.python import BaseOptions, vision  # noqa: E402

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=E["seg_model"]), running_mode=vision.RunningMode.VIDEO,
    output_confidence_masks=True))


def person(frame, ts_ms):
    r = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(frame)), ts_ms)
    bg = r.confidence_masks[0].numpy_view()
    m = 1 - cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR)
    m = np.clip((m - 0.25) / 0.5, 0, 1)
    # keep only big blobs (him, his hand): the segmenter also grabs thin neon tubes on the wall
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    keep = np.zeros(n, bool)
    if n > 1:
        areas = st[1:, cv2.CC_STAT_AREA]
        keep[1 + int(np.argmax(areas))] = True              # him
        keep[1:] |= areas > 0.05 * W * H                    # a big hand in front of the lens
    big = cv2.dilate(keep[lab].astype(np.uint8), np.ones((9, 9), np.uint8))
    return cv2.GaussianBlur(m * big, (0, 0), 1.5)[..., None]


def at(items, t):
    return next((x for x in items if x["t0"] <= t < x["t1"]), None)


enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                        "-r", str(FPS), "-i", "-", "-i", SONG, "-map", "0:v", "-map", "1:a", "-t", f"{N / FPS:.3f}",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
def take_time(s, t):
    """take time shown at song time t; "shift" (s) can ease linearly back to 0 by song time "ease_to" (used to line
    up two hand swipes at a transition, then return to exact lip sync)"""
    sh = s.get("shift", 0.0)
    if "ease_to" in s:
        sh *= float(np.clip((s["ease_to"] - t) / (s["ease_to"] - s["t0"]), 0, 1))
    return s["pass"] + t + sh


cur, gen, g0, gi, last = None, None, 0.0, -1, None
for k in range(N):
    t = k / FPS
    s = at(E["segments"], t)
    if s is not cur:
        cur = s
        g0 = take_time(s, t)
        gen, gi = reader(s["take"], g0), -1
    want = int(round((take_time(s, t) - g0) * FPS))
    while gi < want:
        last = next(gen)
        gi += 1
    f = last.astype(np.float32)
    ti = at(E.get("titles", []), t)
    if ti:
        a = title_alpha(ti["width"], ti["yc"]) * TITLE_ALPHA * (1 - person(f.astype(np.uint8), int(t * 1000)))
        f = f * (1 - a) + np.array(TITLE_RGB, np.float32) * a
    c = at(E.get("captions", []), t)
    if c:
        a = caption_alpha(c["left"], c["right"])
        f = f * (1 - a) + 255 * a
    enc.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close()
enc.wait()
print("wrote", OUT, N, "frames")
