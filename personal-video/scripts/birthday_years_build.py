# "Back through the years" birthday edit: childhood photos pop over the face while he lights the candle,
# then the real moment (blowing it out), then a dark end card with the Instagram handle.
import json, glob, subprocess, numpy as np, cv2, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H, FPS = 1080, 1920, 30
tr = json.load(open("track.json"))
photos = sorted(glob.glob("crops/*.jpg"))
START, END_VIDEO, CARD = 55, 398, 0             # overlays from 1.85 s, video until 12 s, card 1.33 s (cut to the trend sound)
REF_AUDIO, REF_OFFSET = "music.wav", 0.0     # reference sound, then the continuation of his song instead of the end-card sound (song_extend.py)
n = len(photos); span = 220 - START
durs = [span // n + (1 if k < span % n else 0) for k in range(n)]
font = ImageFont.truetype("../fonts/Inter.ttf", 30); font.set_variation_by_axes([14, 500])
font_s = ImageFont.truetype("../fonts/Inter.ttf", 24); font_s.set_variation_by_axes([14, 500])
random.seed(7)
# face track, smoothed and filled
arr = np.array([[np.nan if v is None else v for v in t[1:]] for t in tr], float)
for k in range(4):
    col = arr[:, k]; idx = np.arange(len(col)); good = ~np.isnan(col)
    col[~good] = np.interp(idx[~good], idx[good], col[good]); arr[:, k] = np.convolve(np.pad(col, 4, mode="edge"), np.ones(9) / 9, "valid")
# squares stay in one place (they don't follow him): median face position and size over the overlay span
FX, FY, FW = np.median(arr[61:198, 0]), np.median(arr[61:198, 1]), np.median(arr[61:198, 2])
# photo changes land on the click sounds of the reference track (high-band transients in ref.wav, video time):
# steady clicks 2.04-5.95 s, then the fast roll 6.28-6.54 s (a new photo every frame), photos end with the roll
CLICKS = [2.043, 2.171, 2.313, 2.470, 2.621, 2.783, 2.932, 3.068, 3.326, 3.550, 3.796, 4.029, 4.267, 4.499, 4.708, 4.955,
          5.300, 5.628, 5.953, 6.284, 6.327, 6.362, 6.403, 6.444, 6.475, 6.502, 6.542, 6.583]
cuts = []
for t in CLICKS:
    c = int(round(t * FPS))
    if cuts and c <= cuts[-1]: c = cuts[-1] + 1
    cuts.append(c)
order = list(photos)
while len(order) < len(cuts) - 1:
    extra = photos[:]; random.shuffle(extra)
    if extra[0] == order[-1]: extra.append(extra.pop(0))
    order += extra
sched = [(a, b, p, random.choice([-1, 1]) * random.uniform(3, 9)) for a, b, p in zip(cuts[:-1], cuts[1:], order)]; f = cuts[-1]
print("cuts", len(sched), [round(a / FPS, 2) for a, _, _, _ in sched])
print("overlays end at", f / FPS)
cache = {}
def card_photo(path, ang, size):
    key = (path, size)
    if key not in cache:
        cache[key] = Image.open(path).convert("RGB").resize((size, size), Image.LANCZOS).convert("RGBA")   # the photo only: no frame, no shadow
    return cache[key].rotate(ang, resample=Image.BICUBIC, expand=True)
def ig_glyph(d, cx, cy, s, col):
    r = s // 2; d.rounded_rectangle((cx - r, cy - r, cx + r, cy + r), radius=int(s * 0.28), outline=col, width=max(3, s // 14))
    d.ellipse((cx - s * 0.23, cy - s * 0.23, cx + s * 0.23, cy + s * 0.23), outline=col, width=max(3, s // 14))
    d.ellipse((cx + s * 0.25 - 4, cy - s * 0.30 - 4, cx + s * 0.25 + 4, cy - s * 0.30 + 4), fill=col)
def watermark(img):
    d = ImageDraw.Draw(img, "RGBA"); ig_glyph(d, W - 236, 180, 30, (255, 255, 255, 170))
    d.text((W - 210, 180), "@hausofdanik", font=font_s, fill=(255, 255, 255, 170), anchor="lm")
import candle_flame as flame; import birthday_fireworks as fireworks
rc = cv2.VideoCapture("base.mp4")
for _ in range(241): ok, rf = rc.read()
flame.set_ref(cv2.cvtColor(rf, cv2.COLOR_BGR2RGB))          # flame-free frame used to erase the short real flame
cap = cv2.VideoCapture("base.mp4")
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "video.mp4"], stdin=subprocess.PIPE)
last = None
for i in range(END_VIDEO):
    ok, fr = cap.read()
    rgb = flame.apply(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB).astype(np.float32), i)     # candle flame, blow-out, smoke
    rgb = fireworks.apply(rgb, i)                                                    # fireworks behind him after the blow
    img = Image.fromarray(np.clip(rgb + 0.5, 0, 255).astype(np.uint8)).convert("RGBA")
    for a, b, p, ang in sched:
        if a <= i < b:
            cx, cy, fw = FX, FY, FW; size = int(fw * W * 1.7)
            ph = card_photo(p, ang, size); x = int(cx * W - ph.width / 2); y = int(cy * H - ph.height / 2 - 0.02 * H)
            img.alpha_composite(ph, (x, y))
    last = img.convert("RGB"); enc.stdin.write(last.tobytes())
bg = last.filter(ImageFilter.GaussianBlur(28)); bg = Image.blend(bg, Image.new("RGB", (W, H), (22, 18, 14)), 0.72)
for j in range(CARD):
    c = bg.copy(); d = ImageDraw.Draw(c, "RGBA"); a = int(255 * min(1, j / 8))
    ig_glyph(d, W // 2, H // 2 - 40, 84, (255, 255, 255, a)); d.text((W // 2, H // 2 + 50), "@hausofdanik", font=font, fill=(255, 255, 255, a), anchor="mm")
    enc.stdin.write(c.tobytes())
enc.stdin.close(); enc.wait()
total = (END_VIDEO + CARD) / FPS
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video.mp4", "-ss", str(REF_OFFSET), "-i", REF_AUDIO, "-map", "0:v", "-map", "1:a",
                "-af", f"apad,atrim=0:{total},afade=t=out:st={total - 0.5:.3f}:d=0.5", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                "-t", f"{total:.3f}", "-movflags", "+faststart", "birthday.mp4"], check=True)
print("done", total)
