# static Stories ad creatives for @q20.studio (1080x1920). Text stays inside the Stories ad safe zone:
# nothing in the top ~14% (profile row) or the bottom ~20% (the "Follow" call-to-action button).
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D, F = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
SAFE_TOP, SAFE_BOT = 270, 1540
CREAM, INK = (246, 241, 234), (22, 20, 18)


def mont(size, weight):
    f = ImageFont.truetype(f"{F}/Montserrat.ttf", size)
    f.set_variation_by_axes([weight])
    return f


def fill(path, focus_x=0.5, focus_y=0.5, w=W, h=H):
    im = Image.open(path).convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - w) * focus_x)
    y = int((im.height - h) * focus_y)
    return im.crop((x, y, x + w, y + h))


def shade(im, top=0.55, bottom=0.55):
    """darken the top and bottom so white type reads on any photo"""
    a = np.asarray(im, np.float32)
    y = np.linspace(0, 1, im.height)[:, None, None]
    k = 1 - top * np.clip(1 - y / 0.38, 0, 1) ** 1.6 - bottom * np.clip((y - 0.62) / 0.38, 0, 1) ** 1.6
    return Image.fromarray(np.clip(a * k, 0, 255).astype(np.uint8))


def text(im, xy, s, font, fill=(255, 255, 255), anchor="mm", shadow=True, spacing=8):
    if shadow:
        sh = Image.new("L", im.size, 0)
        ImageDraw.Draw(sh).text(xy, s, font=font, fill=150, anchor=anchor, spacing=spacing, align="center")
        im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(im).text(xy, s, font=font, fill=fill, anchor=anchor, spacing=spacing, align="center")


def pill(im, cx, cy, s, font, bg=CREAM, fg=INK, padx=46, pady=26):
    d = ImageDraw.Draw(im)
    l, t, r, b = d.textbbox((0, 0), s, font=font)
    w, h = r - l + 2 * padx, b - t + 2 * pady
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle((cx - w / 2, cy - h / 2 + 8, cx + w / 2, cy + h / 2 + 8), h / 2, fill=110)
    im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
    d.rounded_rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), h / 2, fill=bg)
    d.text((cx, cy), s, font=font, fill=fg, anchor="mm")


def wordmark(im, cx, cy, size, color=(255, 255, 255), shadow=True):
    """'Q20' + 'studio milano' in plain type (not a copy of their logo)"""
    text(im, (cx, cy), "Q20", mont(size, 700), color, shadow=shadow)
    text(im, (cx, cy + size * 0.72), "s t u d i o   ·   m i l a n o", mont(int(size * 0.2), 400), color, shadow=shadow)


# --- A: the director's chair in the sun, full bleed
im = shade(fill(f"{D}/chair.jpg", 0.55, 0.5), 0.6, 0.6)
text(im, (W // 2, 370), "Your next shoot\nin Milan starts here", mont(70, 650), spacing=14)
text(im, (W // 2, 520), "Photo · Video · Podcast · Events", mont(36, 400))
text(im, (W // 2, 1370), "Via Filippo Baldinucci, 60 · Milano", mont(34, 500))
text(im, (W // 2, 1470), "@q20.studio", mont(40 + 6, 700))
im.save(f"{D}/ad-1-chair.png")

# --- B: three-photo collage on cream, like a moodboard
im = Image.new("RGB", (W, H), CREAM)
d = ImageDraw.Draw(im)
text(im, (W // 2, 330), "Q20 studio · Milano", mont(64, 700), INK, shadow=False)
text(im, (W // 2, 405), "a space for shoots & events", mont(36, 400), (90, 84, 78), shadow=False)


def framed(path, w, h, fx=0.5, fy=0.5):
    p = fill(path, fx, fy, w, h)
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 28, fill=255)
    return p, m


for path, (x, y, w, h), fx, fy in ((f"{D}/chair.jpg", (60, 470, 600, 660), 0.6, 0.55),
                                   (f"{D}/card.jpg", (690, 470, 330, 660), 0.6, 0.45),
                                   (f"{D}/lounge.jpg", (60, 1160, 960, 250), 0.4, 0.62)):
    p, m = framed(path, w, h, fx, fy)
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle((x, y + 10, x + w, y + h + 10), 28, fill=70)
    im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(16)))
    im.paste(p, (x, y), m)
text(im, (W // 2, 1475), "@q20.studio", mont(40 + 6, 700), INK, shadow=False)
im.save(f"{D}/ad-2-collage.png")

# --- C: the card in hand, "save the spot"
im = shade(fill(f"{D}/card.jpg", 0.5, 0.45), 0.65, 0.65)
text(im, (W // 2, 360), "Save the spot.", mont(84, 700))
text(im, (W // 2, 455), "Photo & video studio in Milan", mont(38, 400))
text(im, (W // 2, 1330), "Via Filippo Baldinucci, 60", mont(36, 500))
text(im, (W // 2, 1460), "@q20.studio", mont(40 + 6, 700))
im.save(f"{D}/ad-3-card.png")

# preview with the Stories UI zones shaded
tiles = []
for n in ("ad-1-chair", "ad-2-collage", "ad-3-card"):
    p = Image.open(f"{D}/{n}.png").convert("RGBA")
    o = Image.new("RGBA", p.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(o)
    od.rectangle((0, 0, W, SAFE_TOP), fill=(255, 0, 0, 60))
    od.rectangle((0, 1540, W, H), fill=(255, 0, 0, 60))
    tiles.append(Image.alpha_composite(p, o).convert("RGB").resize((360, 640), Image.LANCZOS))
sheet = Image.new("RGB", (3 * 380, 640), (30, 30, 30))
for i, t in enumerate(tiles):
    sheet.paste(t, (i * 380, 0))
sheet.save(f"{D}/preview.png")
