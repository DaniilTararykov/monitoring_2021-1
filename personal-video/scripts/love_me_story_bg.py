# story backgrounds (1080x1920) for reposting the "Love me" reel; the reel card sits in the middle band
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = sys.argv[1]
F = sys.argv[2]
W, H = 1080, 1920
CARD = (40, 690, 1040, 1150)          # where Instagram puts the reel card (for the preview only)
RED = (178, 14, 22)
CREAM = (248, 244, 240)
goth = lambda s: ImageFont.truetype(f"{F}/UnifrakturMaguntia-Book.ttf", s)
ital = lambda s: ImageFont.truetype(f"{F}/CormorantGaramond-Italic.ttf", s)
rng = np.random.default_rng(7)


def grade(im, sat=0.55, exp=0.8):
    a = np.asarray(im.convert("RGB"), np.float32) / 255
    l = (a @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    a = (l + (a - l) * sat) * exp
    a = 0.5 + (a - 0.5) * 1.2
    a = a * np.array([1.04, 0.95, 0.99])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def finish(im, vig=0.75, grain=10):
    a = np.asarray(im, np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = 1 - vig * np.clip(((xx - W / 2) / (W / 2)) ** 2 * 0.6 + ((yy - H / 2) / (H / 2)) ** 2 - 0.15, 0, 1)
    a = a * v[..., None] + rng.normal(0, grain, (H, W, 1))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def cover(path, blur):
    im = Image.open(path).convert("RGB")
    s = H / im.height
    im = im.resize((int(im.width * s), H), Image.LANCZOS)
    x = (im.width - W) // 2
    return grade(im.crop((x, 0, x + W, H)).filter(ImageFilter.GaussianBlur(blur)), 0.55, 0.62)


def text(d, xy, s, font, fill, anchor="mm", shadow=0):
    if shadow:
        sh = Image.new("L", (W, H), 0)
        ImageDraw.Draw(sh).text(xy, s, font=font, fill=255, anchor=anchor)
        return sh.filter(ImageFilter.GaussianBlur(shadow))
    d.text(xy, s, font=font, fill=fill, anchor=anchor)


def glow_text(im, xy, s, font, fill, glow=18, strength=0.55):
    g = Image.new("L", (W, H), 0)
    ImageDraw.Draw(g).text(xy, s, font=font, fill=255, anchor="mm")
    g = np.asarray(g.filter(ImageFilter.GaussianBlur(glow)), np.float32)[..., None] / 255 * strength
    a = np.asarray(im, np.float32)
    a = a * (1 - g) + np.array(fill, np.float32) * g
    im = Image.fromarray(a.astype(np.uint8))
    ImageDraw.Draw(im).text(xy, s, font=font, fill=fill, anchor="mm")
    return im


def polaroid(path, w, crop_box, label):
    im = grade(Image.open(path).convert("RGB").crop(crop_box), 0.6, 0.85)
    h = int(w * im.height / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    pad, bot = 16, 70
    card = Image.new("RGB", (w + 2 * pad, h + pad + bot), (236, 230, 224))
    card.paste(im, (pad, pad))
    ImageDraw.Draw(card).text(((w + 2 * pad) // 2, h + pad + bot // 2), label, font=ital(40), fill=(40, 30, 36),
                              anchor="mm")
    return card


def paste_rot(base, card, center, angle):
    c = card.convert("RGBA").rotate(angle, resample=Image.BICUBIC, expand=True)
    sh = Image.new("RGBA", c.size, (0, 0, 0, 0))
    sh.putalpha(c.split()[3].point(lambda v: int(v * 0.55)))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    x, y = int(center[0] - c.width / 2), int(center[1] - c.height / 2)
    base.paste((0, 0, 0), (x + 10, y + 18), sh)
    base.paste(c, (x, y), c)


# --- 1: gothic. the suit look blurred into the dark, a glowing red "Love me?" above, "only partly." below
im = finish(cover(f"{D}/f19.7.png", 38), 0.8, 9)
im = glow_text(im, (W // 2, 420), "Love me?", goth(250), RED, 26, 0.7)
d = ImageDraw.Draw(im)
d.text((W // 2, 1330), "— only partly.", font=ital(92), fill=CREAM, anchor="mm")
d.line([(W // 2 - 60, 1430), (W // 2 + 60, 1430)], fill=RED, width=3)
d.text((W // 2, 1500), "new reel", font=ital(52), fill=(200, 190, 196), anchor="mm")
im.save(f"{D}/story-1-gothic.png")

# --- 2: three looks. dark plum, three tilted polaroids of the looks, "swiped my outfit, not my mind"
base = Image.new("RGB", (W, H))
a = np.zeros((H, W, 3), np.float32)
t = np.linspace(0, 1, H)[:, None, None]
a[:] = (1 - t) * np.array([18, 12, 34]) + t * np.array([46, 14, 30])
im = finish(Image.fromarray(a.astype(np.uint8)), 0.6, 9)
im = glow_text(im, (W // 2, 330), "Love me", goth(230), RED, 24, 0.6)
d = ImageDraw.Draw(im)
d.text((W // 2, 520), "swiped my outfit, not my mind", font=ital(58), fill=CREAM, anchor="mm")
looks = [(f"{D}/f11.0.png", (610, 60, 1310, 960), "i."),
         (f"{D}/f5.0.png", (640, 60, 1290, 900), "ii."),
         (f"{D}/f19.7.png", (640, 60, 1290, 900), "iii.")]
for (p, box, lab), cx, cy, ang in zip(looks, (225, 540, 855), (1500, 1450, 1500), (8, -3, -9)):
    paste_rot(im, polaroid(p, 270, box, lab), (cx, cy), ang)
ImageDraw.Draw(im).text((W // 2, 1800), "which one? ↑", font=ital(50), fill=(210, 200, 205), anchor="mm")
im.save(f"{D}/story-2-looks.png")

# --- 3: swipe. a real frame of his hand swiping over the lens, as a soft skin-tone wash at the bottom
im = finish(cover(f"{D}/f19.7.png", 50), 0.8, 9)
hand = Image.open(f"{D}/h2.70.png").convert("RGB")
s = W / hand.width * 1.6
hand = hand.resize((int(hand.width * s), int(hand.height * s)), Image.LANCZOS)
hand = grade(hand.crop(((hand.width - W) // 2, 0, (hand.width + W) // 2, 760)), 0.8, 0.9)
m = np.clip((np.linspace(0, 1, 760) - 0.05) / 0.45, 0, 1)[:, None] * np.ones((1, W))
im.paste(hand, (0, H - 760), Image.fromarray((m * 255).astype(np.uint8)))
im = glow_text(im, (W // 2, 400), "Love me", goth(260), RED, 26, 0.7)
d = ImageDraw.Draw(im)
d.text((W // 2, 580), "swipe, swipe, still partly", font=ital(60), fill=CREAM, anchor="mm")
d.text((W // 2, 1290), "new reel ↑", font=ital(52), fill=CREAM, anchor="mm")
im.save(f"{D}/story-3-swipe.png")

# previews with a stand-in card where the reel sits
prev = []
for n in ("story-1-gothic", "story-2-looks", "story-3-swipe"):
    p = Image.open(f"{D}/{n}.png").copy()
    fr = grade(Image.open(f"{D}/f11.0.png").convert("RGB").resize((CARD[2] - CARD[0], CARD[3] - CARD[1])), 0.6, 0.9)
    msk = Image.new("L", fr.size, 0)
    ImageDraw.Draw(msk).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), 28, fill=255)
    p.paste(fr, CARD[:2], msk)
    prev.append(p.resize((360, 640), Image.LANCZOS))
sheet = Image.new("RGB", (360 * 3 + 40, 640), (20, 20, 20))
for i, p in enumerate(prev):
    sheet.paste(p, (i * 380, 0))
sheet.save(f"{D}/preview.png")
