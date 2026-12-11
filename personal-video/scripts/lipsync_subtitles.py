# TikTok-style lyric subtitles (white TikTok Sans Medium, soft shadow, no box), rendered as full-frame PNG overlays
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
font_path, emoji_path, out_dir = sys.argv[1:4]
W, H, Y = 1080, 1920, 360                     # text centre line: top of the frame, on the sky, below the app UI
LINES = ["Ouh, I’m in pain", "Oh no, wait I’m in", "✨SPAIN✨"]
# size: "Ouh, I'm in pain" is ~39% of the frame width in the reference
f = ImageFont.truetype(font_path, 100); w100 = f.getlength(LINES[0]); size = int(100 * 0.39 * W / w100)
f = ImageFont.truetype(font_path, size)
emo = ImageFont.truetype(emoji_path, 109)
def sparkle(h):
    im = Image.new("RGBA", (136, 128)); ImageDraw.Draw(im).text((0, 0), "✨", font=emo, embedded_color=True)
    im = im.crop(im.getbbox()); return im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
for n, line in enumerate(LINES):
    parts = line.split("✨")
    asc, desc = f.getmetrics(); cap = f.getbbox("H")[3] - f.getbbox("H")[1]
    sp = sparkle(int(cap * 1.25)) if "✨" in line else None
    widths = [f.getlength(p) for p in parts]
    total = sum(widths) + ((sp.width + 4) * (len(parts) - 1) if sp else 0)
    txt = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(txt)
    x = (W - total) / 2; slots = []
    for k, p in enumerate(parts):
        if p: d.text((x, Y), p, font=f, fill=(255, 255, 255, 255), anchor="lm")
        x += widths[k]
        if sp and k < len(parts) - 1: slots.append(int(x + 2)); x += sp.width + 4
    # soft drop shadow like the app's default text
    a = txt.split()[3]
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: v * 0.45))
    sh = sh.filter(ImageFilter.GaussianBlur(3))
    out = Image.new("RGBA", (W, H)); out.alpha_composite(sh, (2, 3)); out.alpha_composite(txt)
    for sx in slots: out.alpha_composite(sp, (sx, int(Y - sp.height / 2)))
    out.save(f"{out_dir}/sub{n}.png")
print("font size", size)
