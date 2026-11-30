# one Stories ad as a model comp card: name, the best shots of the test shoot, measurements
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

D, F, OUT = sys.argv[1:4]
W, H = 1080, 1920
INK, GREY, PAPER = (22, 20, 18), (120, 114, 106), (245, 241, 235)
STATS = [("HEIGHT", "180 cm")]            # add chest / waist / shoes / hair / eyes when known


def bodoni(size, italic=False, weight=500):
    f = ImageFont.truetype(f"{F}/BodoniModa{'-Italic' if italic else ''}.ttf", size)
    f.set_variation_by_axes([weight, 96])
    return f


def inter(size, weight=600):
    f = ImageFont.truetype(f"{F}/Inter.ttf", size)
    f.set_variation_by_axes([14, weight])
    return f


def photo(n, w, h, cx=0.5, cy=0.5, zoom=1.0):
    im = Image.open(f"{D}/IMG_{n}.jpg").convert("RGB")
    s = max(w / im.width, h / im.height) * zoom
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int(np.clip(cx * im.width - w / 2, 0, im.width - w))
    y = int(np.clip(cy * im.height - h / 2, 0, im.height - h))
    a = np.asarray(im.crop((x, y, x + w, y + h)), np.float32) / 255
    a = (0.5 + (a - 0.5) * 1.06) * np.array([1.02, 1.0, 0.97])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def sp(s):
    return " ".join(s)


im = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(im)
d.text((W // 2, 345), sp("DANIIL"), font=bodoni(96), fill=INK, anchor="mm")
d.text((W // 2, 425), sp("NEW FACE") + "   ·   " + sp("MILANO"), font=inter(22), fill=GREY, anchor="mm")

# the hero (arms crossed, straight look) big on the left; profile and full length in the sun on the right
m, gap = 50, 18
gy, gh = 470, 860
hw = 600
rw = W - 2 * m - gap - hw
rh = (gh - gap) // 2
im.paste(photo(4822, hw, gh, 0.5, 0.42, 1.55), (m, gy))
im.paste(photo(4820, rw, rh, 0.55, 0.3, 1.7), (m + hw + gap, gy))
im.paste(photo(4779, rw, rh, 0.43, 0.47, 1.05), (m + hw + gap, gy + rh + gap))

# measurements, comp-card style
y = gy + gh + 75
cols = len(STATS)
for i, (k, v) in enumerate(STATS):
    x = W // 2 + (i - (cols - 1) / 2) * 220
    d.text((x, y), sp(k), font=inter(18, 500), fill=GREY, anchor="mm")
    d.text((x, y + 42), v, font=bodoni(44), fill=INK, anchor="mm")
d.text((W // 2, y + 125), sp("OPEN TO AGENCY REPRESENTATION"), font=inter(20), fill=INK, anchor="mm")
im.save(f"{OUT}/model-compcard-story.png")
im.resize((540, 960), Image.LANCZOS).save(f"{OUT}/compcard-preview.png")
