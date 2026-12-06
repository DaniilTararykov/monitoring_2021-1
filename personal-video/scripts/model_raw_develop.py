# Develop the Leica RAWs for a model portfolio: one consistent, natural look across the set.
#   1. RAW -> linear RGB (camera white balance, no auto brightness), highlights kept
#   2. white balance from the studio wall; exposure from skin, capped so the background and skin highlights never go paper-white
#   3. gentle tone curve (soft contrast, highlight roll-off: nothing clipped, nothing crushed)
#   4. light skin evening on face and body: mid-frequency blotches reduced, pores, stubble, tattoos kept
#   5. crop: full-length frames to 2:3, the rest to 4:5, subject centred, feet never cut
import sys, os, glob, json
import numpy as np, cv2, rawpy
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image

SRC, OUT, MODEL = sys.argv[1:4]
ONLY = sys.argv[4].split(",") if len(sys.argv) > 4 else None
os.makedirs(OUT, exist_ok=True)
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=MODEL), output_confidence_masks=True))

WARMTH = np.array([1.0, 0.978, 0.952])  # warm whites, like the photographer's edit, same for all frames
FACE_TARGET, BODY_TARGET = 0.50, 0.45    # skin brightness that every frame is brought to
FACE_MIN = 0.44          # never darker than this, even when the limits below ask for it
BG_MAX = 0.80            # the background (wall, backdrop) stays a light grey-white, never paper white
SKIN_HI_MAX = 0.80       # the brightest 2% of skin stays below the shoulder (no glare on sunlit skin)


# frames where the ceiling or studio shelves are in shot: box (x0, y0, x1, y1) inside the automatic crop
MANUAL_CROP = {"L1117061": (129, 223, 3519, 4460), "L1117221": (718, 595, 2690, 3553),
               "L1117234": (649, 942, 2948, 4391), "L1117226": (0, 0, 1790, 3148)}


def to_lin(x): return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
def to_srgb(x): return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(np.clip(x, 0, None), 1 / 2.4) - 0.055)


def segment(rgb8):
    small = cv2.resize(rgb8, (rgb8.shape[1] // 4, rgb8.shape[0] // 4), interpolation=cv2.INTER_AREA)
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(small)))
    cm = [cv2.resize(np.squeeze(c.numpy_view()), (rgb8.shape[1], rgb8.shape[0])) for c in r.confidence_masks]
    return cm   # background, hair, body skin, face skin, clothes, other


def curve(x):
    """soft S in the mids, a long shoulder from 0.70 that lands the brightest white at 0.955 (no clipping)"""
    x = np.clip(x, 0, None)
    s = x + 0.08 * np.sin(np.clip(x, 0, 1) * np.pi) * (x - 0.5)
    knee, top = 0.70, 0.955
    over = s - knee
    sh = knee + (top - knee) * (1 - np.exp(-np.clip(over, 0, None) / (top - knee) * 1.25))
    return np.clip(np.where(s > knee, sh, s), 0, top)


def skin_even(img, cm):
    """reduce mid-frequency unevenness (blotches, redness patches) inside skin; keep fine texture and ink"""
    face = cv2.GaussianBlur((cm[3] > 0.5).astype(np.float32), (0, 0), 6)
    body = cv2.GaussianBlur((cm[2] > 0.5).astype(np.float32), (0, 0), 6)
    k = img.shape[1] / 4000
    fine = cv2.GaussianBlur(img, (0, 0), 1.6 * k)
    low = cv2.GaussianBlur(img, (0, 0), 10 * k)
    mid = fine - low
    lum_mid = mid.mean(2)
    # protect tattoo ink, moles, brows, beard edges: strong dark, low-chroma detail stays as is
    sat = img.max(2) - img.min(2)
    ink = np.clip((-lum_mid - 0.035) / 0.03, 0, 1) * np.clip((0.22 - sat) / 0.12, 0, 1)
    ink = cv2.GaussianBlur(cv2.dilate(ink, np.ones((5, 5), np.uint8)), (0, 0), 2)
    amount = (0.45 * face + 0.28 * body) * (1 - ink)
    return img - mid * amount[..., None]


def crop_box(cm, w, h):
    person = 1 - cm[0]
    m = (person > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    i = 1 + int(np.argmax(st[1:, 4]))
    x, y, bw, bh = st[i, :4]
    full_length = (y + bh) < 0.985 * h and bh > 0.55 * h   # whole figure, feet inside the frame
    ar = 2 / 3 if full_length else 4 / 5
    if full_length:     # headroom 7%, keep the feet with a margin
        top = max(0, y - 0.07 * bh)
        bot = min(h, y + bh + 0.045 * bh)
        ch = bot - top
        cw = ch * ar
        if cw > w:
            cw = w; ch = cw / ar
    else:               # keep the full height, trim the width to 4:5
        ch = h; cw = min(w, ch * ar)
        if cw == w: ch = cw / ar
        top = max(0, min(y - 0.12 * ch, h - ch)) if ch < h else 0
    cx = x + bw / 2
    left = int(np.clip(cx - cw / 2, 0, w - cw))
    top = int(np.clip(top, 0, h - ch))
    return left, top, int(cw), int(ch), full_length


report = {}
files = sorted(glob.glob(f"{SRC}/*.RWL"))
for f in files:
    name = os.path.basename(f)[:-4]
    if ONLY and name not in ONLY:
        continue
    with rawpy.imread(f) as raw:
        lin = raw.postprocess(use_camera_wb=True, no_auto_bright=True, output_bps=16, gamma=(1, 1),
                              output_color=rawpy.ColorSpace.sRGB, highlight_mode=rawpy.HighlightMode.Blend,
                              user_flip=None).astype(np.float32) / 65535
    h, w = lin.shape[:2]
    prev8 = (np.clip(to_srgb(lin * 2.2), 0, 1) * 255).astype(np.uint8)
    cm = segment(prev8)
    bgmask = (cm[0] > 0.8)
    # the wall: background in the upper 60% that is not in a sun patch or deep shadow
    ys = np.arange(h)[:, None] < 0.6 * h
    lum = lin.mean(2)
    cand = bgmask & ys
    vals = lum[cand]
    lo, hi = np.percentile(vals, [20, 80])
    wall = cand & (lum >= lo) & (lum <= hi)
    wrgb = np.median(lin[wall], 0)
    # white balance: wall -> neutral with the shared warmth
    gain = (wrgb.mean() / wrgb) * WARMTH
    lin = lin * gain
    # black point: deepen the lifted blacks a little (flare), never below what is in the frame
    blk = float(np.percentile(lin.mean(2)[::8, ::8], 0.3)) * 0.7
    lin = np.clip((lin - blk) / (1 - blk), 0, None)
    small = lin[::6, ::6]
    face_m = (cm[3] > 0.6)[::6, ::6]; body_m = (cm[2] > 0.6)[::6, ::6]
    lum = lambda x: x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    def look(x, ev):
        y = curve(to_srgb(x * ev))
        lu = y.mean(-1)
        return y
    bg_m = (cm[0] > 0.8)[::6, ::6]
    skin_m = ((cm[2] > 0.6) | (cm[3] > 0.6))[::6, ::6]
    def solve(stat, target):
        lo_ev, hi_ev = 0.25, 40.0
        for _ in range(22):
            mid_ev = (lo_ev * hi_ev) ** 0.5
            if stat(lum(look(small, mid_ev))) < target: lo_ev = mid_ev
            else: hi_ev = mid_ev
        return (lo_ev * hi_ev) ** 0.5
    if face_m.sum() > 200: main = lambda l_: np.median(l_[face_m]); tgt = FACE_TARGET
    elif body_m.sum() > 200: main = lambda l_: np.median(l_[body_m]); tgt = BODY_TARGET
    else: main = lambda l_: np.median(l_[bg_m]); tgt = 0.80
    ev_main = solve(main, tgt)                          # exposure so the skin lands on the shared target
    limits = [ev_main]
    if bg_m.sum() > 500: limits.append(solve(lambda l_: np.median(l_[bg_m]), BG_MAX))
    if skin_m.sum() > 500: limits.append(solve(lambda l_: np.percentile(l_[skin_m], 98), SKIN_HI_MAX))
    ev = min(limits)
    ev_floor = solve(main, FACE_MIN * tgt / FACE_TARGET)   # do not go darker than the floor
    ev = max(ev, min(ev_floor, ev_main))
    lim_log = [round(float(np.log2(e)), 2) for e in limits]
    img = look(lin, ev)
    # background still paper-white (lit backdrop, sun on the wall): bring it down to a light grey-white
    #   a monotone highlight curve (tones below 0.6 untouched) applied over the background and a band
    #   around the figure, so the bright rim next to the body is compressed too (no halo) and skin is not
    bgl = float(np.median(img.mean(2)[cm[0] > 0.8]))
    burn = 0.0
    tgt_bg = BG_MAX + 0.02
    if bgl > tgt_bg:
        r = int(w / 70) | 1
        region = cv2.dilate((cm[0] > 0.5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))
        region = cv2.GaussianBlur(region.astype(np.float32), (0, 0), w / 200)
        p = 0.6
        slope = (tgt_bg - p) / (bgl - p)
        lu = img.mean(2)
        g = np.where(lu > p, p + (lu - p) * slope, lu)
        ratio = np.where(lu > 1e-4, g / np.maximum(lu, 1e-4), 1.0)
        img = img * (1 + (ratio - 1) * region)[..., None]
        burn = round(1 - slope, 2)
    # a touch more colour (the RAW is flatter than a finished edit), skin hue untouched
    lu = img.mean(2, keepdims=True)
    img = np.clip(lu + (img - lu) * 1.08, 0, 1)
    img = skin_even(img.astype(np.float32), cm)
    l, t, cw, ch, fl = crop_box(cm, w, h)
    img = np.clip(img[t:t + ch, l:l + cw], 0, 1)
    if name in MANUAL_CROP:
        x0, y0, x1, y1 = MANUAL_CROP[name]
        img = img[y0:y1, x0:x1]; cw, ch = x1 - x0, y1 - y0
    out8 = (img * 255 + 0.5).astype(np.uint8)
    Image.fromarray(out8).save(f"{OUT}/{name}.jpg", quality=93, subsampling=0)
    clip_hi = float((out8.max(2) >= 252).mean()); clip_lo = float((out8.max(2) <= 6).mean())
    report[name] = dict(ev=round(float(np.log2(ev)), 2), ev_cut=round(float(np.log2(ev_main / ev)), 2), limits=lim_log, burn=round(burn, 2), wb=[round(float(g), 3) for g in gain],
                        size=[cw, ch], full_length=bool(fl), clip_hi=round(clip_hi, 4), clip_lo=round(clip_lo, 4))
    print(name, report[name], flush=True)
json.dump(report, open(f"{OUT}/report.json", "w"), indent=1)
