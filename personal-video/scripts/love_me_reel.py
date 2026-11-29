"""Lip-sync reel after the "do you love me" reference: two looks cut on the lyrics, the reference song as audio.

Look A (verse) carries the sung line as two small captions left and right of his head; look B (chorus) has a
huge "LOVE ME" behind him (he is cut out with a person segmenter and put back in front of it). The phone heard
the song while he performed, so every take is synced by audio: a segment shows the take at
pass + song_time (+ shift). Every look change is a hand swiped over the lens: the last frame before the cut and
the first after it are both covered by his hand (plan_love_me.py writes the exact cut frames).

usage: python love_me_reel.py <edit.json> <song> <out.mp4> [t_from t_to]   (optional range = quick preview)
edit.json keys: src_dir, seg_model, segments[{t0,t1,take,pass,look,shift?,ease_to?,s0?}],
  captions[{t0,t1,left,right}], titles[{t0,t1,width,yc}], style{...} (see STYLE), grade{...}
Frames are 1920x1080 at 30 fps; song time 0 = first frame.
"""
import json
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

EDIT, SONG, OUT = sys.argv[1:4]
RANGE = (float(sys.argv[4]), float(sys.argv[5])) if len(sys.argv) > 5 else None
E = json.load(open(EDIT))
FPS, W, H = 30, 1920, 1080
DUR = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                     SONG]).decode())
N = int(DUR * FPS)
STYLE = {"title_font": None, "title_var": None, "title_axes": None, "title_text": "LOVE ME", "title_rgb": [100, 2, 4],
         "title_alpha": 0.92, "title_tracking": 0.0,
         "cap_font": "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf", "cap_var": None,
         "cap_axes": None, "cap_size": 0.060, "cap_rgb": [255, 255, 255], "cap_left": 0.30, "cap_right": 0.72,
         "cap_y": 0.53, "cap_case": None, "cap_shadow": 0.0}
STYLE.update(E.get("style", {}))
GRADE = E.get("grade", {})


def reader(take, s0):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{max(0, s0):.3f}", "-i", f"{E['src_dir']}/{take}.MOV",
                          "-vf", f"scale={W}:{H}:flags=lanczos,fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            p.kill()
            return
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)


def font(path, size, var=None, axes=None):
    f = ImageFont.truetype(path, size)
    try:
        if axes:
            f.set_variation_by_axes(axes)
        elif var:
            f.set_variation_by_name(var)
    except Exception as ex:  # a static font has no variations
        if var or axes:
            print("font variation not applied:", path, ex)
    return f


_cache = {}


def text_width(text, f, tracking):
    if not tracking:
        bb = f.getbbox(text)
        return bb[2] - bb[0], bb[0]
    return sum(f.getlength(ch) for ch in text) + tracking * f.size * (len(text) - 1), f.getbbox(text[0])[0]


def draw_text(d, xy, text, f, tracking):
    if not tracking:
        d.text(xy, text, font=f, fill=255)
        return
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=255)
        x += f.getlength(ch) + tracking * f.size


def title_alpha(width, yc, top=None, bottom=None):
    key = ("t", width, yc, top, bottom)
    if key not in _cache:
        txt, tr = STYLE["title_text"], STYLE["title_tracking"]
        f = font(STYLE["title_font"], 400, STYLE["title_var"], STYLE["title_axes"])
        w0, _ = text_width(txt, f, tr)
        f = font(STYLE["title_font"], int(400 * width * W / w0), STYLE["title_var"], STYLE["title_axes"])
        bb = f.getbbox(txt)
        if bottom is not None and bottom * H - (bb[3] - bb[1]) < 0.035 * H:    # keep the masthead inside the frame
            size = int(f.size * (bottom - 0.035) * H / (bb[3] - bb[1]))
            f = font(STYLE["title_font"], size, STYLE["title_var"], STYLE["title_axes"])
            bb = f.getbbox(txt)
        w1, x0 = text_width(txt, f, tr)
        im = Image.new("L", (W, H), 0)
        if bottom is not None:                 # magazine-cover masthead: glyph bottom just into his hair
            y = bottom * H - bb[3]
        elif top is not None:
            y = top * H - bb[1]
        else:
            y = yc * H - (bb[1] + bb[3]) / 2
        draw_text(ImageDraw.Draw(im), ((W - w1) / 2 - x0, y), txt, f, tr)
        _cache[key] = cv2.GaussianBlur(np.asarray(im, np.float32) / 255, (0, 0), 0.7)[..., None]
    return _cache[key]


def caption_alpha(left, right, frame=None):
    """two captions at cap_left / cap_right; given the frame, each one steps toward his head until it is clear of
    the bright pink neon tubes on the wall (they sit at different places in different takes)"""
    f = font(STYLE["cap_font"], int(STYLE["cap_size"] * H), STYLE["cap_var"], STYLE["cap_axes"])
    texts = []
    for text, cx, step in ((left, STYLE["cap_left"], 0.02), (right, STYLE["cap_right"], -0.02)):
        if not text:
            continue
        if STYLE["cap_case"] == "lower":
            text = text.lower()
        elif STYLE["cap_case"] == "upper":
            text = text.upper()
        bb = f.getbbox(text)
        y = STYLE["cap_y"] * H - bb[3]
        if frame is not None:
            r, g, b = frame[..., 0].astype(np.int16), frame[..., 1].astype(np.int16), frame[..., 2].astype(np.int16)
            neon = (r > 200) & (b > 170) & (r - g > 45) & (b - g > 30)   # the tube's bright pink halo (core is white)
            neon = cv2.dilate(neon.astype(np.uint8), np.ones((31, 31), np.uint8)) > 0
            half = (bb[2] - bb[0]) / 2 / W
            # first further out (away from his head), then in toward it
            out = [cx - step * i for i in range(0, 8)]
            cands = [c for c in out if 0.02 + half < c < 0.98 - half] + [cx + step * i for i in range(1, 8)]
            for c in cands:
                x0, x1 = int((c - half) * W) - 30, int((c + half) * W) + 30
                if not neon[int(y + bb[1]) - 20:int(y + bb[3]) + 20, max(0, x0):min(W, x1)].any():
                    cx = c
                    break
        texts.append((text, cx, bb, y))
    key = ("c",) + tuple((t, round(c, 3)) for t, c, _, _ in texts)
    if key not in _cache:
        im = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(im)
        for text, cx, bb, y in texts:
            d.text((cx * W - (bb[2] - bb[0]) / 2 - bb[0], y), text, font=f, fill=255)
        a = np.asarray(im, np.float32) / 255
        _cache[key] = (cv2.GaussianBlur(a, (0, 0), 0.6)[..., None],
                       cv2.GaussianBlur(a, (0, 0), 6)[..., None] * STYLE["cap_shadow"] if STYLE["cap_shadow"] else None)
    return _cache[key]


# --- grade: desaturate, exposure, contrast around mid grey, tint, lift, vignette (before any text);
# a per-look dict ("A"/"B") overrides the shared values
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 - GRADE.get("vignette", 0.0) * np.clip(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2 - 0.25,
                                                0, 1))[..., None]


def grade(f, look):
    g = {k: v for k, v in GRADE.items() if not isinstance(v, dict)}
    g.update(GRADE.get(look, {}))
    if not g:
        return f
    x = f / 255
    lum = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = lum + (x - lum) * g.get("sat", 1.0)
    x = x * g.get("exp", 1.0)
    x = 0.5 + (x - 0.5) * g.get("contrast", 1.0)
    x = x * np.array(g.get("tint", [1, 1, 1]), np.float32) + g.get("lift", 0.0)
    return np.clip(x * VIG, 0, 1) * 255


# --- person segmentation for the title-behind effect
import mediapipe as mp  # noqa: E402
from mediapipe.tasks.python import BaseOptions, vision  # noqa: E402

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=E["seg_model"]), running_mode=vision.RunningMode.VIDEO,
    output_confidence_masks=True))


def skin_share(frame, step=8):
    sm = frame[::step, ::step]
    r, g, b = sm[..., 0].astype(np.int16), sm[..., 1].astype(np.int16), sm[..., 2].astype(np.int16)
    return ((r > 150) & (r > g) & (r - b > 35)).mean()


def person(frame, ts_ms):
    r = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(frame)), ts_ms)
    bg = r.confidence_masks[0].numpy_view()
    m = 1 - cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR)
    m = np.clip((m - 0.3) / 0.3, 0, 1)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))    # no holes for the title to show through
    # keep only big blobs (him, his hand): the segmenter also grabs thin neon tubes on the wall
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    keep = np.zeros(n, bool)
    if n > 1:
        areas = st[1:, cv2.CC_STAT_AREA]
        keep[1 + int(np.argmax(areas))] = True
        keep[1:] |= areas > 0.05 * W * H
    m = m * cv2.dilate(keep[lab].astype(np.uint8), np.ones((9, 9), np.uint8))
    # a hand swiped right in front of the lens is a blurred skin wash the segmenter misses: keep it in front too
    r_, g_, b_ = frame[..., 0].astype(np.int16), frame[..., 1].astype(np.int16), frame[..., 2].astype(np.int16)
    skin = ((r_ > 150) & (r_ > g_) & (r_ - b_ > 35)).astype(np.uint8)
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(skin, 8)
    if n2 > 1:
        k2 = np.zeros(n2, bool)
        k2[1:] = st2[1:, cv2.CC_STAT_AREA] > 0.08 * W * H
        m = np.maximum(m, cv2.dilate(k2[lab2].astype(np.float32), np.ones((25, 25), np.uint8)))
    m = cv2.GaussianBlur(m, (0, 0), 1.5)
    global _prev_m, _prev_ts
    if _prev_m is not None and 0 < ts_ms - _prev_ts < 60:                 # steady edges from frame to frame
        m = np.maximum(m, 0.5 * m + 0.5 * _prev_m)
    _prev_m, _prev_ts = m, ts_ms
    return m[..., None]


_prev_m, _prev_ts = None, -1


def at(items, t):
    return next((x for x in items if x["t0"] <= t < x["t1"]), None)


def take_time(s, t):
    """take time shown at song time t; "shift" eases linearly back to 0 by song time "ease_to" (lines up two hand
    swipes at a cut, then returns to exact lip sync)"""
    sh = s.get("shift", 0.0)
    if "ease_to" in s:
        sh *= float(np.clip((s["ease_to"] - t) / (s["ease_to"] - s["t0"]), 0, 1))
    if "end_shift" in s:                       # ease in before the cut so his hand peaks on the last frame
        last = s["t1"] - 0.5 / FPS
        sh += s["end_shift"] * float(np.clip((t - s["ease_from"]) / (last - s["ease_from"]), 0, 1))
    return s["pass"] + t + sh


def seg_s0(s):
    """frames are indexed from s0 (half a second before the segment's first frame unless the planner set it): the
    planner analyses the very same decode, so a frame index means the same picture there and here"""
    return s.get("s0", take_time(s, s["t0"]) - 0.5)


if __name__ == "__main__":
    k_from, k_to = (int(round(RANGE[0] * FPS)), int(round(RANGE[1] * FPS))) if RANGE else (0, N)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-ss", f"{k_from / FPS:.3f}", "-i", SONG, "-map", "0:v",
                            "-map", "1:a", "-t", f"{(k_to - k_from) / FPS:.3f}", "-c:v", "libx264", "-preset", "slow",
                            "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags",
                            "+faststart", OUT], stdin=subprocess.PIPE)
    cur, gen, s0, gi, last, prev_raw = None, None, 0.0, -1, None, None
    cap_cur, cap_frame = None, None
    BLEND = {}
    for x in E["segments"][1:]:
        kc = int(round(x["t0"] * FPS + 0.5))
        BLEND[kc], BLEND[kc + 1] = 0.5, 0.25
    for k in range(k_from, k_to):
        t = k / FPS
        s = at(E["segments"], t)
        if s is not cur:
            cur, s0 = s, seg_s0(s)
            gen, gi = reader(s["take"], s0), -1
        want = int(round((take_time(s, t) - s0) * FPS))
        while gi < want:
            last = next(gen)
            gi += 1
        raw = last
        # a hand-to-hand cut: the early take's covered frame dissolves into the late one over two frames, so the
        # two swipes read as one movement
        if k in BLEND and prev_raw is not None and skin_share(raw) > 0.4 and skin_share(prev_raw) > 0.4:
            raw = (BLEND[k] * prev_raw.astype(np.float32) + (1 - BLEND[k]) * raw).astype(np.uint8)
        if not any(k == int(round(x["t0"] * FPS + 0.5)) + d for x in E["segments"] for d in (0, 1)):
            prev_raw = last
        f = grade(raw.astype(np.float32), s.get("look", "A"))
        ti = at(E.get("titles", []), t)
        if ti and k not in BLEND:              # no title on the two dissolved hand frames of a cut
            a = title_alpha(ti["width"], ti.get("yc", 0.5), ti.get("top"), ti.get("bottom")) * STYLE["title_alpha"] * (1 - person(raw, int(t * 1000)))
            f = f * (1 - a) + np.array(STYLE["title_rgb"], np.float32) * a
        c = at(E.get("captions", []), t)
        if c and skin_share(raw) < 0.3:              # no captions on a hand swiped over the lens
            if c is not cap_cur:               # place each caption once, on its first frame
                cap_cur, cap_frame = c, raw
            a, sh = caption_alpha(c["left"], c["right"], cap_frame)
            if sh is not None:
                f = f * (1 - sh)
            f = f * (1 - a) + np.array(STYLE["cap_rgb"], np.float32) * a
        enc.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT, k_to - k_from, "frames")
