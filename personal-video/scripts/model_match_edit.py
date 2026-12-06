# Bring outlier frames of a Lightroom-edited set to the set's own look:
# white balance from the wall, then one smooth global tone curve that puts the face and the wall
# on the set's median brightness (no masks, so no halos; hair blacks stay where they are).
import sys, glob, os, json, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from scipy.interpolate import PchipInterpolator
from PIL import Image
SRC, OUT, MODEL = sys.argv[1:4]
FRAMES = sys.argv[4].split(",")
STRENGTH = {f.split(":")[0]: float(f.split(":")[1]) if ":" in f else 1.0 for f in FRAMES}
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=MODEL), output_confidence_masks=True))
W = np.array([.2126, .7152, .0722])
FACE_MAX_GAIN = 1.38    # never lift a face by more than this (a very dark face stays a touch darker than the set)
def to_lin(x): return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
def to_srgb(x): return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(np.clip(x, 0, None), 1 / 2.4) - 0.055)
def measure(a8):
    sm = cv2.resize(a8, (600, int(600 * a8.shape[0] / a8.shape[1])), interpolation=cv2.INTER_AREA)
    cm = [np.squeeze(c.numpy_view()) for c in seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(sm))).confidence_masks]
    x = sm.astype(np.float64)
    bg = (cm[0] > .8) & (np.arange(sm.shape[0])[:, None] < .6 * sm.shape[0])
    face = cm[3] > .6
    if face.sum() < 100: face = (cm[2] > .6) | face
    hair = cm[1] > .7
    l = x @ W
    return np.median(x[bg], 0), float(np.median(l[face])), float(np.percentile(l[hair], 10)) if hair.sum() > 50 else 15.0
# the set's look = median over every frame that is not being fixed
ref = []
for f in sorted(glob.glob(f"{SRC}/*.jpg")):
    n = os.path.basename(f)[:4]
    if n in STRENGTH: continue
    im = Image.open(f); im.draft("RGB", (im.width // 4, im.height // 4)); ref.append(measure(np.asarray(im.convert("RGB"))))
bg_t = np.median([r[0] for r in ref], 0); face_t = float(np.median([r[1] for r in ref]))
print("target wall", bg_t.round(1), "L", round(float(bg_t @ W), 1), "face", round(face_t, 1))
log = {}
for n, k in STRENGTH.items():
    f = f"{SRC}/{n}.jpg"; im = Image.open(f); a8 = np.asarray(im.convert("RGB"))
    bg, face, hair = measure(a8)
    # 1. white balance: wall colour -> the set's wall colour (ratios only, brightness handled by the curve)
    g = (to_lin(bg_t / 255) / to_lin(bg / 255)); g = g / (g @ W)
    g = 1 + (g - 1) * k
    lin = to_lin(a8.astype(np.float32) / 255) * g.astype(np.float32)
    a = np.clip(to_srgb(lin), 0, 1) * 255
    bg2, face2, hair2 = measure(np.clip(a, 0, 255).astype(np.uint8))
    # 2. one global monotone curve on luminance through (hair -> hair), (face -> target), (wall -> target)
    bgL2 = float(bg2 @ W)
    ft = face2 + (min(face_t, face2 * FACE_MAX_GAIN) - face2) * k; bt = bgL2 + (float(bg_t @ W) - bgL2) * k
    xs = [0, hair2, face2, bgL2, 255]; ys = [0, hair2, ft, bt, 255 - (255 - bgL2) * (255 - bt) / max(255 - bgL2, 1) * 0 if False else min(255, bt + (255 - bgL2) * 1.0)]
    ys[-1] = 255.0 if bt >= bgL2 else min(255.0, max(bt + 1, 255 - (bgL2 - bt) * 0.5))
    p99 = float(np.percentile(a @ W, 99.3))
    if p99 > bgL2 + 12 and p99 > bt + 6: xs.append(p99); ys.append(max(p99, bt + 6))   # brightest areas (sun patches) stay as they were
    pts = sorted(zip(xs, ys)); xs = [p[0] for p in pts]; ys = np.maximum.accumulate([p[1] for p in pts])
    curve = PchipInterpolator(xs, ys)
    L = a @ W.astype(np.float32)
    L2 = curve(np.clip(L, 0, 255))
    r = L2 / np.maximum(L, 1)
    # brightness from the curve, colour kept close to the original (chroma scaled by sqrt of the gain, never more)
    out = np.clip(L2[..., None] + (a - L[..., None]) * (np.clip(r, 0, 1.6) ** 0.6)[..., None], 0, 255)
    m = out.max(2)    # soft roll-off of the brightest channel, so warmed-up highlights never clip
    sc = np.where(m > 236, (236 + 18 * np.tanh((m - 236) / 18)) / np.maximum(m, 1), 1.0)
    out = out * sc[..., None]
    o8 = (out + 0.5).astype(np.uint8)
    kw = dict(quality=95, subsampling=0)
    if im.info.get("icc_profile"): kw["icc_profile"] = im.info["icc_profile"]
    if im.info.get("exif"): kw["exif"] = im.info["exif"]
    Image.fromarray(o8).save(f"{OUT}/{n}.jpg", **kw)
    bg3, face3, _ = measure(o8)
    log[n] = dict(before=dict(wall=bg.round(1).tolist(), face=round(face, 1)), after=dict(wall=bg3.round(1).tolist(), face=round(face3, 1)))
    print(n, "wall", bg.round(0), "->", bg3.round(0), " face", round(face), "->", round(face3), flush=True)
json.dump(log, open(f"{OUT}/match_log.json", "w"), indent=1)
