# Five choppy reels from the December Barcelona folder, all on the reference track (126 BPM, 11.83 s).
# usage: build5.py ROOT STYLE OUT        STYLE: pip | roll | prints | trip | disp
import subprocess, sys, os, glob, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageOps
ROOT, STYLE, OUT = sys.argv[1:4]
FONTS = os.path.join(ROOT, "..", "fonts"); AUDIO = os.path.join(ROOT, "..", "r5", "a.wav")
W, H, FPS, END = 1080, 1920, 30, 11.83
B0, B = 0.07, 0.4755                                   # half-beat grid of the track
grid = [B0 + k * B for k in range(40) if B0 + k * B < END]

def src(stem): return [f for f in glob.glob(f"{ROOT}/src/{stem}*") if f.lower().endswith(".mov")][0]
def cover(img, w, h, fy=0.45):
    ih, iw = img.shape[:2]; s = max(w / iw, h / ih); nw, nh = int(iw * s + 1), int(ih * s + 1)
    r = cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA)
    x0 = (nw - w) // 2; y0 = int(np.clip(fy * nh - h / 2, 0, nh - h)); return r[y0:y0 + h, x0:x0 + w]
_pc = {}
def photo(stem, w, h, fy=0.42):
    k = (stem, w, h)
    if k not in _pc: _pc[k] = cover(np.asarray(Image.open(glob.glob(f"{ROOT}/jpg/{stem}*.jpg")[0]).convert("RGB")), w, h, fy)
    return _pc[k]
_vc = {}
def video(stem, start, dur, w, h, fps):
    k = (stem, start, dur, w, h, fps)
    if k not in _vc:
        while len(_vc) > 5: _vc.pop(next(iter(_vc)))          # keep memory bounded
        p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", src(stem), "-t", str(dur + 0.3), "-vf",
                            f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},fps={fps}",
                            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True)
        a = np.frombuffer(p.stdout, np.uint8); n = len(a) // (w * h * 3); _vc[k] = a[:n * w * h * 3].reshape(n, h, w, 3)
    return _vc[k]

# ---- curated material, in shooting order: (kind, stem, start s for video)
VIDS = [("IMG_7206", 1.5), ("IMG_7241", 3), ("IMG_7272", 1), ("IMG_7288", 0.5), ("IMG_7298", 1.5), ("IMG_7307", 12),
        ("IMG_7308", 9), ("IMG_7352", 12), ("IMG_7366", 2), ("IMG_7696", 10), ("IMG_7745", 6), ("IMG_7757", 3),
        ("IMG_7903", 5), ("IMG_7945", 1), ("IMG_8051", 3), ("IMG_8052", 1.5)]
PHOTOS = ["IMG_7067", "IMG_7120", "IMG_7203", "IMG_7208", "IMG_7218", "IMG_7242", "IMG_7245", "IMG_7249", "IMG_7260",
          "IMG_7273", "IMG_7296", "IMG_7315", "IMG_7353", "IMG_7364", "IMG_7398", "IMG_7404", "IMG_7450", "IMG_7454",
          "IMG_7459", "IMG_7487", "IMG_7498", "IMG_7502", "IMG_7515", "IMG_7544", "IMG_7666", "IMG_7674", "IMG_7693",
          "IMG_7708", "IMG_7721", "CA00", "A3B2", "ACE5", "IMG_7905", "IMG_7944", "IMG_7949"]
PHOTOS = [p if glob.glob(f"{ROOT}/jpg/{p}*") else None for p in PHOTOS]
PHOTOS = [os.path.basename(glob.glob(f"{ROOT}/jpg/{p}*")[0])[:-4] for p in PHOTOS if p]

def encoder():
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                             "-i", "-", "-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                             "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                             "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
N = int(round(END * FPS))
def seg_of(t, cuts):
    s = 0
    for k, c in enumerate(cuts):
        if t >= c: s = k
    return s

enc = encoder()
if STYLE == "pip":                     # reference look: 4:3 on black, next shot grows out of a window, old one shrinks away
    FW, FH, Y0 = 1080, 810, (H - 810) // 2
    shots = [VIDS[0], ("P", "IMG_7218"), VIDS[1], ("P", PHOTOS[6]), VIDS[3], VIDS[4], ("P", "IMG_7666"), VIDS[5],
             VIDS[8], ("P", "IMG_7459"), VIDS[9], VIDS[11], VIDS[12]]
    cuts = [0.0] + [grid[k] for k in range(1, len(grid), 2)][:len(shots) - 1]
    f1 = ImageFont.truetype(f"{FONTS}/Inter.ttf", 30); f1.set_variation_by_axes([14, 400])
    lab = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lab)
    d.text((40, H // 2), "barcelona", font=f1, fill=(255, 255, 255, 235), anchor="lm")
    d.text((W - 40, H // 2), "in pictures", font=f1, fill=(255, 255, 255, 235), anchor="rm")
    lab = np.asarray(lab).astype(np.float32); la = lab[..., 3:4] / 255
    def shot_frame(s, k):
        sh = shots[s]
        if sh[0] == "P": return photo(sh[1], FW, FH)
        fr = video(sh[0], sh[1], cuts[s + 1] - cuts[s] + 0.6 if s + 1 < len(cuts) else 2.0, FW, FH, FPS)
        return fr[min(k, len(fr) - 1)]
    for i in range(N):
        t = i / FPS; tq = (i // 4) * 4 / FPS                    # 7.5 fps steps
        s = seg_of(tq, cuts); k = int((tq - cuts[s]) * FPS)
        canvas = np.zeros((H, W, 3), np.uint8)
        base = shot_frame(s, k).copy()
        p = (tq - cuts[s]) / 0.45
        if s > 0 and p < 1:                                     # previous shot shrinks into a window and leaves
            sc = 0.55 * (1 - p) + 0.12; pw, ph = int(FW * sc), int(FH * sc)
            prev = cv2.resize(shot_frame(s - 1, k + int((cuts[s] - cuts[s - 1]) * FPS)), (pw, ph))
            x = int(60 + (FW - pw - 120) * (0.8 if s % 2 else 0.1)); y = int(FH * 0.12 + p * 40)
            base[y:y + ph, x:x + pw] = prev
        nxt_t = cuts[s + 1] if s + 1 < len(cuts) else 99
        q = (tq - (nxt_t - 0.27)) / 0.27
        if 0 <= q < 1 and s + 1 < len(shots):                   # next shot peeks in as a small window
            sc = 0.16 + 0.3 * q; pw, ph = int(FW * sc), int(FH * sc)
            nxt = cv2.resize(shot_frame(s + 1, 0), (pw, ph)); x = FW - pw - 50 if s % 2 == 0 else 50; y = FH - ph - 50
            base[y:y + ph, x:x + pw] = nxt
        canvas[Y0:Y0 + FH] = base
        out = canvas.astype(np.float32) * (1 - la) + lab[..., :3] * la
        enc.stdin.write(np.clip(out + 0.5, 0, 255).astype(np.uint8).tobytes())

elif STYLE == "roll":                  # camera roll: full-bleed photos, one per half-beat, a white flash frame between
    pics = PHOTOS[:len(grid)]
    cuts = [0.0] + grid[1:len(pics)]
    for i in range(N):
        t = i / FPS; s = seg_of(t, cuts)
        img = photo(pics[s % len(pics)], W, H)
        if s > 0 and t - cuts[s] < 1 / FPS: img = np.full((H, W, 3), 245, np.uint8)   # 1-frame flash
        enc.stdin.write(np.ascontiguousarray(img).tobytes())

elif STYLE == "prints":                # prints dropped in a pile on dark grey, pile clears every 6
    rng = np.random.default_rng(4); pics = PHOTOS[::-1][:len(grid)][::-1]
    cuts = [0.0] + grid[1:len(pics)]; BG = (28, 28, 30); canvas = None; cur = -1
    for i in range(N):
        t = i / FPS; s = seg_of(t, cuts)
        if s != cur:
            if s % 6 == 0 or canvas is None: canvas = np.full((H, W, 3), BG, np.uint8)
            stem = pics[s % len(pics)]; im = np.asarray(Image.open(f"{ROOT}/jpg/{stem}.jpg").convert("RGB"))
            port = im.shape[0] > im.shape[1]; w = 640 if port else 860; h = int(w * (4 / 3 if port else 3 / 4))
            tile = cover(im, w, h); bw = 22
            pr = np.full((h + 2 * bw + (40 if port else 30), w + 2 * bw, 3), 246, np.uint8); pr[bw:bw + h, bw:bw + w] = tile
            pil = Image.fromarray(pr).convert("RGBA").rotate(float(rng.uniform(-8, 8)), resample=Image.BICUBIC, expand=True)
            a = np.asarray(pil).astype(np.float32); ph, pw = a.shape[:2]
            X = int(W / 2 - pw / 2 + rng.uniform(-80, 80)); Y = int(H / 2 - ph / 2 + rng.uniform(-120, 120))
            x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X + pw), min(H, Y + ph)
            sub = a[y0 - Y:y1 - Y, x0 - X:x1 - X]; al = sub[..., 3:4] / 255
            sh = cv2.GaussianBlur((al[..., 0] * 0.45).astype(np.float32), (0, 0), 14)[..., None]   # soft shadow
            reg = canvas[y0:y1, x0:x1].astype(np.float32); reg = reg * (1 - sh)
            canvas[y0:y1, x0:x1] = (reg * (1 - al) + sub[..., :3] * al).astype(np.uint8); cur = s
        enc.stdin.write(canvas.tobytes())

elif STYLE == "trip":                  # three bands, each a different clip at 6 fps, bands change one after another
    BH = H // 3; pool = VIDS[:]; state = [None, None, None]; starts = [0, 0, 0]
    order = [pool[k % len(pool)] for k in range(60)]; nxt = 0
    for b in range(3): state[b] = order[nxt]; nxt += 1
    changes = {}
    for k, g in enumerate(grid[1:]):
        changes[int(round(g * FPS))] = k % 3
    for i in range(N):
        if i in changes:
            b = changes[i]; state[b] = order[nxt]; starts[b] = i; nxt += 1
        canvas = np.zeros((H, W, 3), np.uint8)
        for b in range(3):
            stem, st = state[b]; fr = video(stem, st, 4.0, W, BH - 6, FPS)
            k = ((i - starts[b]) // 5) * 5; canvas[b * BH + 3:b * BH + 3 + BH - 6] = fr[min(k, len(fr) - 1)]
        enc.stdin.write(canvas.tobytes())

else:                                  # disposable: full-bleed video, 6 fps, cut every beat, orange date stamp
    shots = VIDS[:]; cuts = [0.0] + [grid[k] for k in range(2, len(grid), 2)]
    fnt = ImageFont.truetype(f"{FONTS}/IBMPlexMono-Medium.ttf", 54)
    st = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(st)
    d.text((W - 70, H - 330), "'26 12 14", font=fnt, fill=(255, 150, 40, 235), anchor="rs")
    st = st.filter(__import__("PIL.ImageFilter", fromlist=["x"]).GaussianBlur(0.8))
    st = np.asarray(st).astype(np.float32); sa = st[..., 3:4] / 255
    for i in range(N):
        t = i / FPS; s = seg_of(t, cuts); stem, s0 = shots[s % len(shots)]
        fr = video(stem, s0, (cuts[s + 1] - cuts[s] if s + 1 < len(cuts) else 2) + 0.4, W, H, FPS)
        k = ((i - int(round(cuts[s] * FPS))) // 5) * 5; img = fr[min(k, len(fr) - 1)].astype(np.float32)
        img = img * 0.96 + np.array([10, 4, -6])                 # a touch of warm film tone
        out = img * (1 - sa) + st[..., :3] * sa
        enc.stdin.write(np.clip(out + 0.5, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); print("done", STYLE, OUT)
