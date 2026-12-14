# variant F without text: black & white, only the smile in colour (title added later)
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps
src, out = sys.argv[1:3]
im = Image.open(src).convert("RGB"); IW, IH = im.size
FACE_X, MOUTH = 1230, (1236, 835)
w = IH * 4 / 5; x0 = max(0, min(FACE_X - w / 2, IW - w))
f0 = im.crop((int(x0), 0, int(x0 + w), IH)).resize((1080, 1350), Image.LANCZOS); sc = 1080 / w
mx, my = (MOUTH[0] - x0) * sc, MOUTH[1] * sc
g = ImageOps.grayscale(f0).convert("RGB"); g = Image.blend(g, Image.new("RGB", g.size, (0, 0, 0)), 0.15)
m = Image.new("L", f0.size, 0); ImageDraw.Draw(m).ellipse((mx - 150, my - 135, mx + 150, my + 135), fill=255)
m = m.filter(ImageFilter.GaussianBlur(6))
Image.composite(f0, g, m).save(out, quality=96)
