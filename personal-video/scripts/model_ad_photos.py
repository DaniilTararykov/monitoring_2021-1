# model ad creatives (him only, from the studio test shoot): 9:16 and 4:5, black-and-white editorial look
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

D, F = sys.argv[1], sys.argv[2]
WHITE, INK = (250, 249, 247), (16, 16, 16)


def bodoni(size, italic=False, weight=400):
    f = ImageFont.truetype(f"{F}/BodoniModa{'-Italic' if italic else ''}.ttf", size)
    f.set_variation_by_axes([weight, 96])            # display optical size: the high-contrast fashion cut
    return f


def inter(size, weight=400):
    f = ImageFont.truetype(f"{F}/Inter.ttf", size)
    f.set_variation_by_axes([14, weight])             # axes: optical size, weight
    return f


def bw(im, contrast=1.15, lift=6):
    g = np.asarray(ImageOps.grayscale(im), np.float32)
    g = 128 + (g - 128) * contrast + lift
    g = g + np.random.default_rng(1).normal(0, 4, g.shape)
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert("RGB")


def crop(path, w, h, cx=0.5, top=0.2, zoom=1.0):
    """fill w x h from the 2160x3840 frame; `top` is where the crop starts (0.2 cuts the wooden ceiling)"""
    im = Image.open(path).convert("RGB")
    s = max(w / im.width, h / im.height) * zoom
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int(np.clip(cx * im.width - w / 2, 0, im.width - w))
    y = int(np.clip(top * im.height, 0, im.height - h))
    return im.crop((x, y, x + w, y + h))


def spaced(s):
    return " ".join(s)


def t(im, xy, s, font, fill, anchor="mm", spacing=6):
    ImageDraw.Draw(im).text(xy, s, font=font, fill=fill, anchor=anchor, spacing=spacing,
                            align="left" if anchor[0] == "l" else "center")


def make(fmt, w, h):
    top_safe = 280 if h > 1500 else 90                  # stories: keep clear of the profile row
    bot_safe = h - (390 if h > 1500 else 110)           # stories: keep clear of the button

    # 1: NEW FACE  (front, full bleed; black type low on the light backdrop, clear of his face)
    im = bw(crop(f"{D}/s26.5.png", w, h, 0.52, 0.0 if h > 1500 else 0.06, 1.0))
    ty = 575 if h > 1500 else 462
    t(im, (w // 2, ty - 92), spaced("MILANO") + "   ·   " + spaced("OPEN TO REPRESENTATION"), inter(22, 600), INK)
    t(im, (w // 2, ty), "New face", bodoni(130, weight=500), INK)
    im.save(f"{D}/model-1-newface-{fmt}.png")

    # 2: DIGITALS  (front / three-quarter / profile, full length, like agency polaroids)
    im = Image.new("RGB", (w, h), WHITE)
    t(im, (w // 2, top_safe + 60), "Digitals", bodoni(110, True), INK)
    t(im, (w // 2, top_safe + 150), spaced("FRONT") + "   ·   " + spaced("THREE-QUARTER") + "   ·   " + spaced("PROFILE"),
      inter(20, 600), (90, 90, 90))
    pw = (w - 2 * 50 - 2 * 24) // 3
    y0 = top_safe + 210
    ph = bot_safe - 100 - y0
    for i, (p, cx) in enumerate(((f"{D}/s2.0.png", 0.48), (f"{D}/s10.4.png", 0.5), (f"{D}/s11.6.png", 0.48))):
        ph_ = bw(crop(p, pw, ph, cx, 0.2, 1.25))
        im.paste(ph_, (50 + i * (pw + 24), y0))
    t(im, (w // 2, bot_safe - 40), spaced("SEEKING AGENCY REPRESENTATION") + "   ·   " + spaced("MILANO"), inter(20, 600), INK)
    im.save(f"{D}/model-2-digitals-{fmt}.png")

    # 3: profile; the line agencies read, set left on the empty wall in front of him
    im = bw(crop(f"{D}/s12.6.png", w, h, 0.42, 0.14 if h > 1500 else 0.2, 1.2 if h > 1500 else 1.1), 1.2, 2)
    t(im, (70, top_safe + 40), "Looking for\nan agency", bodoni(96, weight=500), INK, anchor="la", spacing=2)
    t(im, (70, top_safe + 290), spaced("NEW FACE") + "   ·   " + spaced("MILANO"), inter(22, 600), INK, anchor="la")
    im.save(f"{D}/model-3-agency-{fmt}.png")


make("9x16", 1080, 1920)
make("4x5", 1080, 1350)

tiles = [Image.open(f"{D}/model-{n}-9x16.png").resize((270, 480)) for n in ("1-newface", "2-digitals", "3-agency")]
tiles += [Image.open(f"{D}/model-{n}-4x5.png").resize((270, 338)) for n in ("1-newface", "2-digitals", "3-agency")]
sheet = Image.new("RGB", (6 * 285, 480), (40, 40, 40))
for i, tl in enumerate(tiles):
    sheet.paste(tl, (i * 285, 0))
sheet.save(f"{D}/preview.png")
