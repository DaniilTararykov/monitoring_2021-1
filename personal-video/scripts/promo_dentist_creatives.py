# Creative variants for the dentist-chair photo (2448x1377): posts 1080x1350, story 1080x1920
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
SRC, F, OUT = sys.argv[1:4]
im = Image.open(SRC).convert("RGB"); IW, IH = im.size
FACE_X, MOUTH = 1230, (1236, 835)                         # face centre x, retractor ring centre
def font(name, size, wght=None):
    f = ImageFont.truetype(f"{F}/{name}", size)
    if wght: f.set_variation_by_axes(wght)
    return f
inter = lambda s, w=500: font("Inter.ttf", s, [14, w])
def crop_ar(ar, cx=FACE_X, cy=IH / 2, h=IH):
    w = h * ar
    if w > IW: w = IW; h = w / ar
    x0 = min(max(0, cx - w / 2), IW - w); y0 = min(max(0, cy - h / 2), IH - h)
    return im.crop((int(x0), int(y0), int(x0 + w), int(y0 + h)))
def spaced(d, xy, text, f, fill, track, anchor="la"):
    x, y = xy; total = sum(d.textlength(c, font=f) for c in text) + track * (len(text) - 1)
    if anchor[0] == "m": x -= total / 2
    if anchor[0] == "r": x -= total
    for c in text:
        d.text((x, y), c, font=f, fill=fill, anchor="l" + anchor[1]); x += d.textlength(c, font=f) + track

# A: OPEN WIDE. full bleed, two tiny labels
a = crop_ar(4 / 5).resize((1080, 1350), Image.LANCZOS); d = ImageDraw.Draw(a)
spaced(d, (64, 92), "OPEN WIDE.", inter(30, 600), (255, 255, 255), 6)
spaced(d, (1016, 1286), "@HAUSOFDANIK", inter(22, 500), (255, 255, 255), 5, "rs")
a.save(f"{OUT}/A-open-wide.jpg", quality=95)

# B: magazine cover
b = crop_ar(4 / 5, cy=IH / 2 + 60).resize((1080, 1350), Image.LANCZOS); d = ImageDraw.Draw(b)
d.text((540, 190), "HAUS OF DANIK", font=font("BodoniModa.ttf", 112), fill=(250, 248, 242), anchor="ms")
spaced(d, (540, 236), "ISSUE  Nº 28", inter(22, 500), (250, 248, 242), 6, "ms")
d.text((64, 1190), "The Smile", font=font("InstrumentSerif-Italic.ttf", 92), fill=(250, 248, 242), anchor="ls")
d.text((64, 1272), "Issue.", font=font("InstrumentSerif-Italic.ttf", 92), fill=(250, 248, 242), anchor="ls")
spaced(d, (1016, 1266), "MILAN — BARCELONA", inter(20, 500), (250, 248, 242), 5, "rs")
b.save(f"{OUT}/B-magazine-cover.jpg", quality=95)

# C: black story poster
c = Image.new("RGB", (1080, 1920), (8, 8, 8)); ph = crop_ar(4 / 3).resize((1000, 750), Image.LANCZOS)
c.paste(ph, (40, 585)); d = ImageDraw.Draw(c)
d.text((540, 520), "say ahh", font=font("InstrumentSerif-Italic.ttf", 150), fill=(245, 243, 238), anchor="ms")
spaced(d, (40, 1395), "CHAIR NO. 3", inter(22, 500), (200, 198, 192), 5)
spaced(d, (1040, 1395), "@HAUSOFDANIK", inter(22, 500), (200, 198, 192), 5, "ra")
c.save(f"{OUT}/C-say-ahh-story.jpg", quality=95)

# D: two strips on white - eyes / smile
dd = Image.new("RGB", (1080, 1350), (250, 249, 246))
s1 = im.crop((FACE_X - 520, 430, FACE_X + 520, 680)).resize((960, 231), Image.LANCZOS)
s2 = im.crop((FACE_X - 520, 700, FACE_X + 520, 980)).resize((960, 258), Image.LANCZOS)
dd.paste(s1, (60, 380)); dd.paste(s2, (60, 660)); d = ImageDraw.Draw(dd)
spaced(d, (60, 360), "01  LOOK COOL", inter(20, 600), (20, 20, 20), 4, "ls")
spaced(d, (60, 640), "02  SMILE ANYWAY", inter(20, 600), (20, 20, 20), 4, "ls")
d.text((60, 1120), "Composed,", font=font("InstrumentSerif-Italic.ttf", 84), fill=(20, 20, 20), anchor="ls")
d.text((60, 1200), "mostly.", font=font("InstrumentSerif-Italic.ttf", 84), fill=(20, 20, 20), anchor="ls")
spaced(d, (1020, 1196), "@HAUSOFDANIK", inter(20, 500), (20, 20, 20), 4, "rs")
dd.save(f"{OUT}/D-two-strips.jpg", quality=95)

# E: appointment card
e = Image.new("RGB", (1080, 1350), (244, 242, 236)); ph = crop_ar(4 / 3).resize((920, 690), Image.LANCZOS)
e.paste(ph, (80, 120)); d = ImageDraw.Draw(e); mono = font("IBMPlexMono-Medium.ttf", 30); mono_s = font("IBMPlexMono-Regular.ttf", 26)
d.line((80, 880, 1000, 880), fill=(30, 30, 30), width=2)
d.text((80, 930), "APPOINTMENT CARD", font=mono, fill=(30, 30, 30))
rows = [("PATIENT", "DANIIL"), ("PROCEDURE", "SMILE, FINE-TUNED"), ("ANAESTHESIA", "NONE. VIBES ONLY"), ("NEXT VISIT", "SOON")]
for k, (l, v) in enumerate(rows):
    y = 1000 + k * 56; d.text((80, y), l, font=mono_s, fill=(110, 110, 104)); d.text((430, y), v, font=mono_s, fill=(30, 30, 30))
d.line((80, 1240, 1000, 1240), fill=(30, 30, 30), width=2)
d.text((1000, 1270), "@hausofdanik", font=mono_s, fill=(30, 30, 30), anchor="ra")
e.save(f"{OUT}/E-appointment-card.jpg", quality=95)

# F: black & white with only the smile in colour + SMILE
f0 = crop_ar(4 / 5).resize((1080, 1350), Image.LANCZOS)
x0 = max(0, min(FACE_X - IH * 4 / 5 / 2, IW - IH * 4 / 5)); sc = 1080 / (IH * 4 / 5)
mx, my = (MOUTH[0] - x0) * sc, MOUTH[1] * sc
g = ImageOps.grayscale(f0).convert("RGB"); g = Image.blend(g, Image.new("RGB", g.size, (0, 0, 0)), 0.15)
m = Image.new("L", f0.size, 0); ImageDraw.Draw(m).ellipse((mx - 150, my - 135, mx + 150, my + 135), fill=255)
m = m.filter(ImageFilter.GaussianBlur(6)); fimg = Image.composite(f0, g, m); d = ImageDraw.Draw(fimg)
d.text((540, 1300), "SMILE", font=font("BebasNeue-Regular.ttf", 330), fill=(255, 255, 255), anchor="ms")
spaced(d, (540, 96), "@HAUSOFDANIK", inter(22, 500), (230, 230, 230), 5, "ms")
fimg.save(f"{OUT}/F-smile-colour.jpg", quality=95)
print("ok")
