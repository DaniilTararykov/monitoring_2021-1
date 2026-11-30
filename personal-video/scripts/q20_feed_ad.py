# feed versions (4:5 and 1:1) of the Q20 studio ad, same look as the Stories ones
import sys
sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
exec(open(__file__.replace("q20_feed_ad.py", "q20_story_ad.py")).read().split("# --- A:")[0])   # helpers only
from PIL import Image, ImageDraw

for (w, h), tag in (((1080, 1350), "4x5"), ((1080, 1080), "1x1")):
    k = h / 1350
    # A: chair
    im = fill(f"{D}/chair.jpg", 0.55, 0.45, w, h)
    im = shade(im, 0.6, 0.6)
    text(im, (w // 2, int(150 * k) + 40), "Your next shoot\nin Milan starts here", mont(int(64 * min(1, k + 0.1)), 650), spacing=12)
    text(im, (w // 2, int(300 * k) + 40), "Photo · Video · Podcast · Events", mont(34, 400))
    text(im, (w // 2, h - 175), "Via Filippo Baldinucci, 60 · Milano", mont(32, 500))
    text(im, (w // 2, h - 90), "@q20.studio", mont(38 + 6, 700))
    im.save(f"{D}/ad-1-chair-{tag}.png")
    # C: card
    im = shade(fill(f"{D}/card.jpg", 0.5, 0.42, w, h), 0.65, 0.65)
    text(im, (w // 2, int(130 * k) + 30), "Save the spot.", mont(80, 700))
    text(im, (w // 2, int(130 * k) + 115), "Photo & video studio in Milan", mont(36, 400))
    text(im, (w // 2, h - 175), "Via Filippo Baldinucci, 60", mont(32, 500))
    text(im, (w // 2, h - 90), "@q20.studio", mont(38 + 6, 700))
    im.save(f"{D}/ad-3-card-{tag}.png")
    # B: collage
    im = Image.new("RGB", (w, h), CREAM)
    text(im, (w // 2, 80), "Q20 studio · Milano", mont(56, 700), INK, shadow=False)
    text(im, (w // 2, 145), "a space for shoots & events", mont(32, 400), (90, 84, 78), shadow=False)
    top, bot = 195, h - 150
    hh = bot - top
    h1 = int(hh * 0.66)
    for path, (x, y, ww, hh2), fx, fy in ((f"{D}/chair.jpg", (50, top, 620, h1), 0.6, 0.55),
                                         (f"{D}/card.jpg", (690, top, 340, h1), 0.6, 0.45),
                                         (f"{D}/lounge.jpg", (50, top + h1 + 20, 980, hh - h1 - 20), 0.4, 0.62)):
        p = fill(path, fx, fy, ww, hh2)
        m = Image.new("L", (ww, hh2), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, ww - 1, hh2 - 1), 26, fill=255)
        im.paste(p, (x, y), m)
    text(im, (w // 2, h - 75), "@q20.studio", mont(38 + 6, 700), INK, shadow=False)
    im.save(f"{D}/ad-2-collage-{tag}.png")

tiles = [Image.open(f"{D}/ad-{n}-{t}.png").resize((300, int(300 * (1350 if t == '4x5' else 1080) / 1080)))
         for t in ("4x5", "1x1") for n in ("1-chair", "2-collage", "3-card")]
sheet = Image.new("RGB", (3 * 320, 375 + 320), (30, 30, 30))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % 3) * 320, 0 if i < 3 else 395))
sheet.save(f"{D}/preview-feed.png")
