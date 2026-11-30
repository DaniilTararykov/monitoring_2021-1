# Stories ad creatives (1080x1920) for him as a model, from the studio test shoot (IMG_4768-4822)
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

D, F, OUT = sys.argv[1:4]
W, H = 1080, 1920
TOP, BOT = 270, 1540                     # Stories ad safe zone (profile row above, button below)
INK, PAPER = (24, 22, 20), (244, 240, 234)


def bodoni(size, italic=False, weight=500):
    f = ImageFont.truetype(f"{F}/BodoniModa{'-Italic' if italic else ''}.ttf", size)
    f.set_variation_by_axes([weight, 96])
    return f


def inter(size, weight=600):
    f = ImageFont.truetype(f"{F}/Inter.ttf", size)
    f.set_variation_by_axes([14, weight])
    return f


def sp(s):
    return " ".join(s)


def photo(n, w, h, cx=0.5, cy=0.5, zoom=1.0):
    im = Image.open(f"{D}/IMG_{n}.jpg").convert("RGB")
    s = max(w / im.width, h / im.height) * zoom
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int(np.clip(cx * im.width - w / 2, 0, im.width - w))
    y = int(np.clip(cy * im.height - h / 2, 0, im.height - h))
    return im.crop((x, y, x + w, y + h))


def warm(im, k=1.0):
    """a touch of contrast and warmth, the shoot's own colour"""
    a = np.asarray(im, np.float32) / 255
    a = 0.5 + (a - 0.5) * (1 + 0.08 * k)
    a = a * np.array([1.02, 1.0, 0.97])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def lower(im, px, blend=160):
    """move the picture down by px and continue the plain backdrop above it: the backdrop's own colour, taken
    from the clear wall around where the title goes, slightly darker towards the top like the real light"""
    a = np.asarray(im, np.float32)
    wall = np.median(a[int(H * 0.05):int(H * 0.15), int(W * 0.15):int(W * 0.6)].reshape(-1, 3), 0)
    y = np.linspace(0, 1, px + blend)[:, None, None]
    top = wall * (0.9 + 0.1 * y) * np.ones((1, W, 1))
    out = np.empty_like(a)
    out[px:] = a[:H - px]
    out[:px] = top[:px]
    k = (np.linspace(0, 1, blend) ** 1.5)[:, None, None]
    out[px:px + blend] = top[px:] * (1 - k) + a[:blend] * k
    return Image.fromarray(out.astype(np.uint8))


def t(im, xy, s, font, fill=INK, anchor="mm", spacing=4):
    ImageDraw.Draw(im).text(xy, s, font=font, fill=fill, anchor=anchor, spacing=spacing, align="center")


# 1 HERO: arms crossed, straight look. Title on the clear backdrop above his head
im = lower(warm(photo(4822, W, H, 0.5, 0.5, 1.0)), 230)
t(im, (W // 2, 330), sp("MILANO") + "   ·   " + sp("NEW FACE"), inter(24))
t(im, (W // 2, 425), "Open to agency\nrepresentation", bodoni(72), spacing=2)
im.save(f"{OUT}/model-story-1-hero.png")

# 2 DIGITALS: front / three-quarter / profile / back, the four views agencies ask for
im = Image.new("RGB", (W, H), PAPER)
t(im, (W // 2, 330), "Digitals", bodoni(96, True))
t(im, (W // 2, 410), sp("FRONT") + "  ·  " + sp("¾") + "  ·  " + sp("PROFILE") + "  ·  " + sp("BACK"), inter(20, 500), (100, 96, 90))
gw, gh, gap = 470, 540, 20
x0, y0 = (W - 2 * gw - gap) // 2, 460
for i, (n, cx, cy, z) in enumerate(((4816, 0.5, 0.42, 1.0), (4817, 0.5, 0.42, 1.0),
                                    (4820, 0.52, 0.42, 1.0), (4800, 0.5, 0.6, 1.45))):
    p = warm(photo(n, gw, gh, cx, cy, z))
    im.paste(p, (x0 + (i % 2) * (gw + gap), y0 + (i // 2) * (gh + gap)))
t(im, (W // 2, y0 + 2 * gh + gap + 50), sp("MILANO") + "   ·   " + sp("OPEN TO REPRESENTATION"), inter(22))
im.save(f"{OUT}/model-story-2-digitals.png")

# 3 FULL LENGTH in the sun: the editorial one
im = lower(warm(photo(4779, W, H, 0.45, 0.5, 1.0)), 200)
t(im, (W // 2, 330), sp("NEW FACE") + "   ·   " + sp("MILANO"), inter(24))
t(im, (W // 2, 420), "Open for castings", bodoni(70))
im.save(f"{OUT}/model-story-3-sun.png")

# 4 PROFILE close-up, text in the open space in front of his face
im = lower(warm(photo(4820, W, H, 0.42, 0.5, 1.0)), 220)
t(im, (W - 70, 330), sp("NEW FACE"), inter(24), anchor="ra")
t(im, (W - 70, 380), "Milano", bodoni(110, True), anchor="ra")
im.save(f"{OUT}/model-story-4-profile.png")

tiles = [Image.open(f"{OUT}/model-story-{n}.png").resize((270, 480)) for n in ("1-hero", "2-digitals", "3-sun", "4-profile")]
sheet = Image.new("RGB", (4 * 285, 480), (30, 30, 30))
for i, tl in enumerate(tiles):
    d = ImageDraw.Draw(tl)
    d.line((0, TOP / 4, 270, TOP / 4), fill=(255, 0, 0)); d.line((0, BOT / 4, 270, BOT / 4), fill=(255, 0, 0))
    sheet.paste(tl, (i * 285, 0))
sheet.save(f"{OUT}/preview.png")
