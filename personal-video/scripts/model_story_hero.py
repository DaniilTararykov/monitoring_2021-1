# one Stories ad from his retouched full-length shot (IMG_4771): name above, measurements low on the empty floor
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SRC, F, OUT = sys.argv[1:4]
W, H = 1080, 1920
INK, GREY = (26, 24, 22), (110, 104, 98)


def bodoni(size, weight=500):
    f = ImageFont.truetype(f"{F}/BodoniModa.ttf", size)
    f.set_variation_by_axes([weight, 96])
    return f


def inter(size, weight=600):
    f = ImageFont.truetype(f"{F}/Inter.ttf", size)
    f.set_variation_by_axes([14, weight])
    return f


sp = lambda s: " ".join(s)
import cv2
im = Image.open(SRC).convert("RGB")
# the whole figure, feet included: scale him to leave 150 px of backdrop above, continue the backdrop round the edges
th = H - 150
im = im.resize((round(im.width * th / im.height), th), Image.LANCZOS)
a = np.asarray(im, np.float32)
l = (W - a.shape[1]) // 2
r = W - a.shape[1] - l
canvas = cv2.copyMakeBorder(a, 150, 0, l, r, cv2.BORDER_REPLICATE)
soft = cv2.GaussianBlur(canvas, (0, 0), 40)
m = np.zeros((H, W), np.float32)
m[150:, l:l + a.shape[1]] = 1
m = cv2.GaussianBlur(cv2.erode(m, np.ones((61, 61), np.uint8)), (0, 0), 20)[..., None]
out = canvas * m + soft * (1 - m)
im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

d = ImageDraw.Draw(im)
d.text((W // 2, 330), sp("NEW FACE") + "   ·   " + sp("MILANO"), font=inter(22), fill=GREY, anchor="mm")
d.text((W // 2, 420), sp("DANIIL"), font=bodoni(104), fill=INK, anchor="mm")
# measurements on the empty floor to the left of him, comp-card style
x, y = 80, 1290
d.text((x, y), sp("HEIGHT"), font=inter(18, 500), fill=GREY, anchor="ls")
d.text((x, y + 58), "180 cm", font=bodoni(52), fill=INK, anchor="ls")
d.text((x, y + 130), sp("OPEN TO AGENCY"), font=inter(18, 600), fill=INK, anchor="ls")
d.text((x, y + 160), sp("REPRESENTATION"), font=inter(18, 600), fill=INK, anchor="ls")
im.save(f"{OUT}/model-story-4771.png")
im.resize((540, 960), Image.LANCZOS).save(f"{OUT}/p4771.png")
