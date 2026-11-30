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
import os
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


def cap_font():
    return font(STYLE["cap_font"], int(STYLE["cap_size"] * H), STYLE["cap_var"], STYLE["cap_axes"])


def cased(text):
    if STYLE["cap_case"] == "lower":
        return text.lower()
    if STYLE["cap_case"] == "upper":
        return text.upper()
    return text


def caption_layout(caps, frame):
    """the two lines hang off two fixed edges symmetric about his head: the left line ends (right-aligned) at
    cap_left, the right line starts (left-aligned) at 1 - cap_left, so they sit as far apart as asked and never
    jump from line to line. If the pink neon tube is in the way in this take, the pair moves out (or in) together."""
    f = cap_font()
    wl = max(f.getbbox(cased(c["left"]))[2] - f.getbbox(cased(c["left"]))[0] for c in caps) / W
    wr = max(f.getbbox(cased(c["right"]))[2] - f.getbbox(cased(c["right"]))[0] for c in caps) / W
    r, g, b = frame[..., 0].astype(np.int16), frame[..., 1].astype(np.int16), frame[..., 2].astype(np.int16)
    neon = cv2.dilate(((r > 200) & (b > 170) & (r - g > 45) & (b - g > 30)).astype(np.uint8),   # the tube's pink halo
                      np.ones((31, 31), np.uint8))
    base = STYLE["cap_left"]

    def clear(e, y):
        band = neon[int(y * H - 0.07 * H):int(y * H + 0.012 * H)].any(0)
        spans = [(e - wl, e), (1 - e, 1 - e + wr)]
        if e - wl < 0.025 or 1 - e + wr > 0.975:
            return False
        return not any(band[max(0, int(x0 * W) - 40):int(x1 * W) + 40].any() for x0, x1 in spans)   # a clear gap

    y = STYLE["cap_y"]
    for e in [base] + [x for i in range(1, 26) for x in (base - 0.01 * i, base + 0.01 * i)]:   # out first, then in
        if e <= base + 0.03 and clear(e, y):
            return e, 1 - e, y
    # the neon is in the way at the edges: keep the lines at the edges and move the pair up (or down) past the tube
    # instead of pulling them in against his face
    for dy in [d * 0.01 * k for k in range(2, 26) for d in (-1, 1)]:
        for e in [base - 0.01 * i for i in range(0, 6)]:
            if 0.12 < y + dy < 0.85 and clear(e, y + dy):
                return e, 1 - e, y + dy
    return base, 1 - base, y


def caption_alpha(left, right, el, er, cy=None):
    cy = STYLE["cap_y"] if cy is None else cy
    key = ("c", left, right, round(el, 3), round(er, 3), round(cy, 3))
    if key not in _cache:
        f = cap_font()
        im = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(im)
        for text, edge, side in ((left, el, "L"), (right, er, "R")):
            if not text:
                continue
            text = cased(text)
            bb = f.getbbox(text)
            x = edge * W - bb[2] if side == "L" else edge * W - bb[0]
            d.text((x, cy * H - bb[3]), text, font=f, fill=255)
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
    cm = [np.squeeze(x.numpy_view()) for x in r.confidence_masks]          # background, hair, body skin, face skin, clothes, other
    pm = 1 - cm[0]
    # the dark arch behind his head is sometimes taken for his hair or his jacket and grows out of the side of his
    # head into the letters: hair is his only within a little of his face's sides, the jacket only from his nose down
    face = (cm[3] > 0.5).astype(np.uint8)
    n_, lab_, st_, _ = cv2.connectedComponentsWithStats(face, 8)
    hh, ww = pm.shape
    if n_ > 1:
        i = 1 + int(np.argmax(st_[1:, cv2.CC_STAT_AREA]))
        fx, fy, fw, fh = st_[i, 0], st_[i, 1], st_[i, 2], st_[i, 3]
        if fw > 0.04 * ww:
            yy_, xx_ = np.mgrid[0:hh, 0:ww]
            ok_hair = cv2.GaussianBlur(((xx_ > fx - 0.12 * fw) & (xx_ < fx + fw + 0.12 * fw)).astype(np.float32), (0, 0), 1.5)
            ok_coat = cv2.GaussianBlur((yy_ > fy + 0.55 * fh).astype(np.float32), (0, 0), 1.5)
            pm = np.clip(pm - cm[1] * (1 - ok_hair) - cm[4] * (1 - ok_coat), 0, 1)
    m = cv2.resize(pm, (W, H), interpolation=cv2.INTER_LINEAR)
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
    if _prev_m is not None and 0 < ts_ms - _prev_ts < 60:                 # steady edges from frame to frame:
        # only right at his edge: the outline holds steady, but no trail is left behind where he was when he moves
        near = cv2.dilate((m > 0.5).astype(np.uint8), np.ones((13, 13), np.uint8)).astype(np.float32)
        m = np.maximum(m, 0.5 * (m + _prev_m) * near)
    _prev_m, _prev_ts = m, ts_ms
    return m[..., None]


_prev_m, _prev_ts = None, -1


def drop_slivers(a):
    """hide the small bits of a letter that peek out between him and the dark chair behind him: they come and go
    with the mask from frame to frame and read as flicker. Whole letters and big parts of them stay."""
    v = (a[..., 0] > 0.3).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(v, 8)
    if n <= 1:
        return a
    small = np.zeros(n, np.float32)
    small[1:] = np.clip((900 - st[1:, cv2.CC_STAT_AREA]) / 500, 0, 1)          # < 400 px gone, > 900 px kept
    k = cv2.GaussianBlur(small[lab], (0, 0), 2)
    return a * (1 - k[..., None])


def occluder(frame, bg):
    """what is right in front of the lens in this frame (his hand or sleeve sweeping across): large, very different
    from the clean frame before the swipe, and touching the frame edge (his face and body are not)"""
    d = np.abs(frame.astype(np.float32) - bg).max(2)
    m = (cv2.GaussianBlur(d, (0, 0), 3) > 55).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros(n, bool)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        edge = x == 0 or y == 0 or x + w >= W or y + h >= H
        keep[i] = edge and a > 0.03 * W * H
    m = keep[lab].astype(np.float32)
    m = cv2.dilate(m, np.ones((21, 21), np.uint8))
    return cv2.GaussianBlur(m, (0, 0), 6)[..., None]


def at(items, t):
    return next((x for x in items if x["t0"] <= t < x["t1"]), None)


def take_time(s, t):
    """take time shown at song time t; "shift" eases linearly back to 0 by song time "ease_to" (lines up two hand
    swipes at a cut, then returns to exact lip sync)"""
    sh = s.get("shift", 0.0)
    if "ease_to" in s:
        u = float(np.clip((t - s["t0"]) / (s["ease_to"] - s["t0"]), 0, 1))
        # "smooth": the speed changes gently in and out instead of dropping at once, so the slow-down is not seen
        sh *= 1 - (u * u * (3 - 2 * u) if s.get("ease_curve") == "smooth" else u)
    if "end_shift" in s:                       # ease in before the cut so his hand peaks on the last frame
        last = s["t1"] - 0.5 / FPS
        sh += s["end_shift"] * float(np.clip((t - s["ease_from"]) / (last - s["ease_from"]), 0, 1))
    return s["pass"] + t + sh + s.get("lip", 0.0)      # lip: this take's own lips-vs-song offset (SyncNet)


def frame_index(tt, s0):
    """source frame shown for take time tt; the tiny bias keeps a constant offset that sits exactly on half a frame
    from flipping between two frames from one output frame to the next (that showed as a repeated frame every
    few frames)"""
    return int(np.floor((tt - s0) * FPS + 0.5 + 1e-4))


def seg_s0(s):
    """frames are indexed from s0 (half a second before the segment's first frame unless the planner set it): the
    planner analyses the very same decode, so a frame index means the same picture there and here"""
    return s.get("s0", take_time(s, s["t0"]) - 0.5)


if __name__ == "__main__":
    k_from, k_to = (int(round(RANGE[0] * FPS)), int(round(RANGE[1] * FPS))) if RANGE else (0, N)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-ss", f"{k_from / FPS:.3f}", "-i", SONG, "-map", "0:v",
                            "-map", "1:a", "-t", f"{(k_to - k_from) / FPS:.3f}", "-c:v", "libx264", "-preset", "slow",
                            "-crf", os.environ.get("CRF", "16"), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags",
                            "+faststart", OUT], stdin=subprocess.PIPE)
    cur, gen, s0, gi, last, prev_raw, prev_src = None, None, 0.0, -1, None, None, None
    from collections import deque
    hist, wipe = deque(maxlen=16), None
    cap_seg, cap_pos = None, None
    hand_run, cap_vis = 0, 1.0
    BLEND = {}
    for x in (E["segments"][1:] if E.get("dissolve") else []):     # off by default: plain cuts, as the reference
        kc = int(round(x["t0"] * FPS + 0.5))
        BLEND[kc], BLEND[kc + 1] = 0.5, 0.25
    for k in range(k_from, k_to):
        t = k / FPS
        s = at(E["segments"], t)
        if s is not cur:
            if cur is not None and E.get("wipe"):
                # the early take keeps playing for a few frames: its hand/sleeve sweeping off the lens is the wipe
                wipe = {"seg": cur, "s0": s0, "gen": gen, "gi": gi, "last": last, "k0": k,
                        "bg": np.median(np.stack(list(hist)[:5]), 0).astype(np.float32) if len(hist) >= 5 else None}
            cur, s0 = s, seg_s0(s)
            gen, gi = reader(s["take"], s0), -1
        want = frame_index(take_time(s, t), s0)
        while gi < want:
            prev_src, last = last, next(gen)
            gi += 1
        raw = last
        hist.append(last)
        # while a take is being eased (shift / end_shift) its frames fall between source frames: show the in-between
        # as a mix of the two neighbours instead of repeating one (a repeated frame reads as a stutter)
        # Only where the take is slowed down: sped up, it just skips a source frame now and then, and mixing two
        # frames there only doubles the picture on a fast move.
        slow = (take_time(s, t + 1 / FPS) - take_time(s, t)) * FPS < 0.97
        if slow and (("ease_to" in s and t < s["ease_to"]) or ("end_shift" in s and t >= s.get("ease_from", 99))):
            exact = (take_time(s, t) - s0) * FPS
            frac = exact - np.floor(exact + 1e-4)
            nxt_needed = frac > 0.15 and frac < 0.85
            if nxt_needed:
                if gi == int(np.floor(exact + 1e-4)):
                    prev_src, last = last, next(gen)       # fetch the next source frame (stays current next time)
                    gi += 1
                    raw = (prev_src.astype(np.float32) * (1 - frac) + last.astype(np.float32) * frac).astype(np.uint8)
                elif prev_src is not None:
                    raw = (prev_src.astype(np.float32) * (1 - frac) + last.astype(np.float32) * frac).astype(np.uint8)
        # a hand-to-hand cut: the early take's covered frame dissolves into the late one over two frames, so the
        # two swipes read as one movement
        if k in BLEND and prev_raw is not None and skin_share(raw) > 0.4 and skin_share(prev_raw) > 0.4:
            raw = (BLEND[k] * prev_raw.astype(np.float32) + (1 - BLEND[k]) * raw).astype(np.uint8)
        if not any(k == int(round(x["t0"] * FPS + 0.5)) + d for x in E["segments"] for d in (0, 1)):
            prev_raw = last
        wipe_m = None
        if wipe is not None and k - wipe["k0"] < 10 and wipe["bg"] is not None:
            w_s = wipe["seg"]
            w_want = frame_index(take_time(w_s, t), wipe["s0"])
            try:
                while wipe["gi"] < w_want:
                    wipe["last"] = next(wipe["gen"])
                    wipe["gi"] += 1
            except StopIteration:
                wipe = None
            if wipe is not None:
                ef = wipe["last"]
                wipe_m = occluder(ef, wipe["bg"])
                if wipe_m.mean() < 0.01:       # his hand has left the lens: the wipe is over
                    wipe, wipe_m = None, None
                else:
                    raw = (ef.astype(np.float32) * wipe_m + raw.astype(np.float32) * (1 - wipe_m)).astype(np.uint8)
        elif wipe is not None:
            wipe = None
        f = grade(raw.astype(np.float32), s.get("look", "A"))
        ti = at(E.get("titles", []), t)
        if ti and "width_to" in ti:            # the title grows smoothly through the interval
            u = float(np.clip((t - ti["t0"]) / (min(ti["t1"], N / FPS) - ti["t0"]), 0, 1))
            ti = dict(ti, width=round(ti["width"] + (ti["width_to"] - ti["width"]) * u, 3))
        if ti and (k not in BLEND or skin_share(raw) < 0.3):   # no title on the dissolved hand frames of a cut
            pm = person(raw, int(t * 1000))
            a = title_alpha(ti["width"], ti.get("yc", 0.5), ti.get("top"), ti.get("bottom")) * STYLE["title_alpha"] * (1 - pm)
            if os.environ.get("MASKDEBUG"):        # paint what the mask counts as him in green
                f = f * (1 - 0.5 * pm) + np.array([0, 255, 0], np.float32) * 0.5 * pm
            a = drop_slivers(a)
            if wipe_m is not None:
                a = a * (1 - wipe_m)
            f = f * (1 - a) + np.array(STYLE["title_rgb"], np.float32) * a
        c = at(E.get("captions", []), t)
        # no captions on a hand swiped over the lens, but never a blink: a hand has to stay for two frames before
        # the lines go, and they fade out and back in over three frames instead of switching off and on
        hand_run = hand_run + 1 if c and skin_share(raw) >= 0.3 else 0
        cap_vis = 0.0 if not c else float(np.clip(cap_vis + (-0.34 if hand_run >= 2 else 0.34), 0, 1))
        if c and cap_vis > 0:
            if s is not cap_seg:               # one layout per take, from its first captioned frame
                cap_seg = s
                caps = [x for x in E["captions"] if x["t0"] < s["t1"] and x["t1"] > s["t0"]]
                cap_pos = caption_layout(caps, raw)
            a, sh = caption_alpha(c["left"], c["right"], *cap_pos)
            a = a * cap_vis
            sh = sh * cap_vis if sh is not None else None
            if wipe_m is not None:
                a = a * (1 - wipe_m)
                sh = sh * (1 - wipe_m) if sh is not None else None
            if sh is not None:
                f = f * (1 - sh)
            f = f * (1 - a) + np.array(STYLE["cap_rgb"], np.float32) * a
        enc.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait()
    print("wrote", OUT, k_to - k_from, "frames")
