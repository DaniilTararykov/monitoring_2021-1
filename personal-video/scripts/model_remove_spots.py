# Remove wall marks: in a patch around each given point, the low-frequency darkening is replaced by the
# surrounding wall tone (normalized blur that ignores the mark); fine grain of the original is kept.
import sys, json, numpy as np, cv2
from PIL import Image
SRC, OUT, SPOTS = sys.argv[1:4]
spots = json.loads(SPOTS)
for n, pts in spots.items():
    im = Image.open(f"{SRC}/{n}.jpg"); a = np.asarray(im.convert("RGB")).astype(np.float32)
    H, W = a.shape[:2]
    for x, y, r in pts:
        R = int(r * 2.2); x0, y0, x1, y1 = max(0, x - R), max(0, y - R), min(W, x + R), min(H, y + R)
        p = a[y0:y1, x0:x1]; l = p.mean(2)
        base = cv2.GaussianBlur(l, (0, 0), r * 0.9)
        yy, xx = np.mgrid[y0:y1, x0:x1]; circ = ((xx - x) ** 2 + (yy - y) ** 2) <= r * r
        m = ((base - cv2.GaussianBlur(l, (0, 0), 3)) > 1.5) & circ
        m = cv2.dilate(m.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
        keep = 1 - m
        lowp = cv2.GaussianBlur(p, (0, 0), 3)
        fill = cv2.GaussianBlur(lowp * keep[..., None], (0, 0), r * 0.6) / np.maximum(cv2.GaussianBlur(keep, (0, 0), r * 0.6), 1e-3)[..., None]
        alpha = cv2.GaussianBlur(m, (0, 0), 6)[..., None] * circ[..., None]
        a[y0:y1, x0:x1] = p + (fill - lowp) * alpha       # swap the low frequencies only, grain stays
    kw = dict(quality=95, subsampling=0)
    for k in ("icc_profile", "exif"):
        if im.info.get(k): kw[k] = im.info[k]
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(f"{OUT}/{n}.jpg", **kw)
    print(n, len(pts), flush=True)
