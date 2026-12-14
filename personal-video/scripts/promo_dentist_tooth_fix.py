# rebuild the chipped corner of the upper lateral incisor (image right) from its mirror twin
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1:3]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
MID = 1235.5                                       # gap between the two central incisors
x0, x1, y0, y1 = 1262, 1295, 742, 778              # region around the chipped corner
mir = im[:, ::-1]                                   # mirror about the image centre, then shift onto MID
W = im.shape[1]; sh = int(round(2 * MID - (W - 1)))
mir = np.roll(mir, sh, axis=1)
reg, mreg = im[y0:y1, x0:x1], mir[y0:y1, x0:x1]
def toothness(a):
    hsv = cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    return np.clip((hsv[..., 2] - 150) / 50, 0, 1) * np.clip((110 - hsv[..., 1]) / 50, 0, 1)
need = np.clip(toothness(mreg) - toothness(reg), 0, 1)
need = cv2.GaussianBlur(cv2.dilate(need, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
# colour match the mirrored tooth to the real tooth next to the chip
ref = toothness(reg) > 0.6; mref = toothness(mreg) > 0.6
if ref.sum() > 20 and mref.sum() > 20: mreg = mreg + (reg[ref].mean(0) - mreg[mref].mean(0))
grain = np.random.default_rng(1).normal(0, 4, mreg.shape)              # keep the photo's grain
res = im.copy(); res[y0:y1, x0:x1] = reg * (1 - need[..., None]) + (mreg + grain) * need[..., None]
Image.fromarray(np.clip(res + 0.5, 0, 255).astype(np.uint8)).save(out, quality=97)
print("patched px", int((need > 0.3).sum()))
