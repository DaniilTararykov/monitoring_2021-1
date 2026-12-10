# Add the same procedural candle flame used in the video to still photos (wick position given per photo).
import sys, numpy as np, cv2
sys.path.insert(0, sys.argv[1]); import candle_flame as flame          # bday folder with flame.py
from PIL import Image, ImageOps
SPEC = {  # wick top (x, y), lean in px (+ = away from his mouth), height factor
    1: (1300, 1298, 1.5, 1.0), 2: (960, 1066, -1.0, 1.0), 3: (670, 1195, 1.0, 1.0),
    4: (1145, 1105, 15.0, 0.85), 5: (939, 890, 13.0, 0.85), 6: (1073, 934, 3.0, 1.0)}
rng = np.random.default_rng(5)
for k, (wx, wy, lean, hf) in SPEC.items():
    im = ImageOps.exif_transpose(Image.open(f"p{k}.jpg")).convert("RGB"); img = np.asarray(im).astype(np.float32)
    exif = im.info.get("exif")
    spr, (ox, oy) = flame.flame_sprite(50 * hf, 7.8, lean, 0.15 if lean > 5 else 0.0)
    x0, y0 = int(round(wx - ox)), int(round(wy + 8 - oy)); hh, ww = spr.shape[:2]
    H = 50 * hf
    yy = np.arange(hh)[:, None]
    base = np.clip((oy - yy) / (0.24 * H), 0.25, 1.0)                  # dim, see-through base: the dark wick shows inside
    a = (spr[..., 3] / 255 * base)[..., None]
    col = spr[..., :3].copy()
    blue = np.clip(1 - (oy - yy) / (0.18 * H), 0, 1)[..., None] * 0.35  # faint blue zone at the very bottom
    col = col * (1 - blue) + np.array([120, 140, 230]) * blue
    reg = img[y0:y0 + hh, x0:x0 + ww]
    grain = rng.normal(0, 7, reg.shape[:2])[..., None] * a           # same film grain as the photo
    comp = reg * (1 - a) + (col + grain) * a
    bloom = cv2.GaussianBlur(col * a, (0, 0), 4.5) * 0.55              # soft lens bloom around a bright flame
    img[y0:y0 + hh, x0:x0 + ww] = 255 - (255 - comp) * (1 - np.clip(bloom / 255, 0, 1))
    R = 110; tx, ty = wx + lean * 0.5, wy - 22
    gx0, gy0 = int(tx - R), int(ty - R); yy, xx = np.mgrid[0:2 * R, 0:2 * R]
    g = np.exp(-((xx - R) ** 2 + (yy - R) ** 2) / (2 * (R * 0.32) ** 2)) * 0.10
    sx0, sy0 = max(0, gx0), max(0, gy0); sx1, sy1 = min(img.shape[1], gx0 + 2 * R), min(img.shape[0], gy0 + 2 * R)
    gg = g[sy0 - gy0:sy1 - gy0, sx0 - gx0:sx1 - gx0][..., None]; reg = img[sy0:sy1, sx0:sx1]
    img[sy0:sy1, sx0:sx1] = reg + (np.array([255, 160, 70]) - reg * 0.35) * gg * 0.9
    out = Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8))
    out.save(f"out_{k}.jpg", quality=95, subsampling=0, **({"exif": exif} if exif else {}))
    out.crop((wx - 160, wy - 180, wx + 160, wy + 140)).save(f"zoom_{k}.jpg", quality=92)
    print(k, "ok")
