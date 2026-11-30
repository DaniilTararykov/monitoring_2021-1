# reel covers (1080x1920) from 4K stills: the red gothic "Love me" behind his head, like in the reel
import sys
import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import BaseOptions, vision
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D, F, MODEL = sys.argv[1:4]
W, H = 1080, 1920
RED = np.array([178, 14, 22], np.float32)
CREAM = (248, 244, 240)
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=MODEL), output_confidence_masks=True))


def grade(a):
    x = a.astype(np.float32) / 255
    l = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = (l + (x - l) * 0.58) * 0.8
    x = 0.5 + (x - 0.5) * 1.2
    x = x * np.array([1.04, 0.95, 0.99], np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = 1 - 0.5 * np.clip(((xx - W / 2) / (W / 2)) ** 2 * 0.5 + ((yy - H / 2) / (H / 2)) ** 2 - 0.2, 0, 1)
    return np.clip(x * v[..., None], 0, 1) * 255


def person(rgb):
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    cm = [np.squeeze(x.numpy_view()) for x in r.confidence_masks]
    pm = 1 - cm[0]
    face = (cm[3] > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(face, 8)
    if n > 1:                                      # the dark arch is not his hair or his jacket
        i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        fx, fy, fw, fh = st[i, :4]
        yy, xx = np.mgrid[0:pm.shape[0], 0:pm.shape[1]]
        ok_hair = cv2.GaussianBlur(((xx > fx - 0.12 * fw) & (xx < fx + fw + 0.12 * fw)).astype(np.float32), (0, 0), 1.5)
        ok_coat = cv2.GaussianBlur((yy > fy + 0.55 * fh).astype(np.float32), (0, 0), 1.5)
        pm = np.clip(pm - cm[1] * (1 - ok_hair) - cm[4] * (1 - ok_coat), 0, 1)
    m = cv2.resize(pm, (W, H), interpolation=cv2.INTER_LINEAR)
    m = np.clip((m - 0.35) / 0.3, 0, 1)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n > 1:
        keep = np.zeros(n, bool)
        keep[1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))] = True
        m = m * keep[lab]
    return cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]


def words(text, font, box_w, y, anchor="mt"):
    """alpha of the text, scaled to box_w wide, its top (or middle) at y"""
    f = ImageFont.truetype(font, 400)
    l, t, r, b = f.getbbox(text)
    f = ImageFont.truetype(font, int(400 * box_w / (r - l)))
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    l, t, r, b = f.getbbox(text)
    yy = y - t if anchor == "mt" else y - (t + b) / 2
    d.text(((W - (r - l)) / 2 - l, yy), text, font=f, fill=255)
    a = np.asarray(im, np.float32) / 255
    return cv2.GaussianBlur(a, (0, 0), 0.7)[..., None], (yy + t, yy + b)


def cover(src, cx, title_top, title_w, sub, out, drop=300):
    """the whole 4K height scaled to the cover, moved down by `drop` px; the ceiling above is continued from its
    top rows (blurred, darkening), so there is room for the masthead and his hair overlaps its letters"""
    im = Image.open(src).convert("RGB")
    cw = int(im.height * W / H)
    x0 = int(cx - cw / 2)
    shot = np.asarray(im.crop((x0, 0, x0 + cw, im.height)).resize((W, H), Image.LANCZOS))
    top = shot[:40].astype(np.float32).mean(0, keepdims=True)
    top = cv2.GaussianBlur(np.repeat(top, drop + 60, 0), (0, 0), 25)
    fade = np.linspace(0.55, 1.0, drop + 60)[:, None, None]
    ext = top * fade
    crop = np.zeros((H, W, 3), np.float32)
    crop[drop:] = shot[:H - drop]
    crop[:drop + 60] = ext
    blend = np.clip((np.arange(drop, drop + 60) - drop) / 60, 0, 1)[:, None, None]
    crop[drop:drop + 60] = ext[drop:] * (1 - blend) + shot[:60] * blend
    crop = np.clip(crop, 0, 255).astype(np.uint8)
    m = person(crop)
    m[:drop + 30] *= np.clip((np.arange(drop + 30)[:, None, None] - drop + 30) / 60, 0, 1)
    f = grade(crop)
    ta, (t0, t1) = words("Love me", f"{F}/UnifrakturMaguntia-Book.ttf", title_w, title_top)
    g = cv2.GaussianBlur(ta, (0, 0), 30)[..., None] * 0.5          # a faint red glow on the wall behind
    f = f * (1 - g * (1 - m)) + RED * g * (1 - m)
    a = ta * 0.96 * (1 - m)
    f = f * (1 - a) + RED * a
    if sub:                                        # under "me", on the dark wall, right-aligned with the title
        im_ = Image.new("L", (W, H), 0)
        fnt = ImageFont.truetype(f"{F}/CormorantGaramond-Italic.ttf", 66)
        right = int(np.where(ta[..., 0].max(0) > 0.5)[0].max())
        ImageDraw.Draw(im_).text((right, int(t1) + 70), sub, font=fnt, fill=255, anchor="rm")
        sa = cv2.GaussianBlur(np.asarray(im_, np.float32) / 255, (0, 0), 0.6)[..., None]
        sh = cv2.GaussianBlur(sa, (0, 0), 8)[..., None] * 0.6
        f = f * (1 - sh)
        f = f * (1 - sa) + np.array(CREAM, np.float32) * sa
    rng = np.random.default_rng(3)
    f = f + rng.normal(0, 5, (H, W, 1))
    Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)).save(out)
    print(out, "title", int(t0), int(t1))


cover(f"{D}/c3.png", 1910, 370, 1000, "only partly.", f"{D}/cover-1.png")
cover(f"{D}/c7.png", 1890, 330, 1000, "only partly.", f"{D}/cover-2.png")
cover(f"{D}/c8.png", 2010, 350, 1000, "only partly.", f"{D}/cover-3.png")

# preview: full 9:16 and the 3:4 grid crop the profile shows
tiles = []
for n in (1, 2, 3):
    c = Image.open(f"{D}/cover-{n}.png")
    full = c.resize((360, 640), Image.LANCZOS)
    grid = c.crop((0, 240, 1080, 1680)).resize((360, 480), Image.LANCZOS)
    t = Image.new("RGB", (360, 1140), (25, 25, 25))
    t.paste(full, (0, 0))
    t.paste(grid, (0, 660))
    tiles.append(t)
sheet = Image.new("RGB", (3 * 380, 1140), (25, 25, 25))
for i, t in enumerate(tiles):
    sheet.paste(t, (i * 380, 0))
sheet.save(f"{D}/preview.png")
