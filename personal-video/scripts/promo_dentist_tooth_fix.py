# rebuild the chipped corner of the upper canine (image left) by cloning its own healthy enamel,
# keep a fine line between canine and lateral incisor, and a natural rounded edge
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1:3]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
H, W = im.shape[:2]
# where enamel should be after the repair: the stain on the face + the broken corner down to the new edge
m = np.zeros((H, W), np.uint8)
poly = np.array([[1149, 748], [1160, 745], [1162, 760], [1161, 775], [1155, 779], [1148, 780], [1146, 768]], np.int32)
cv2.fillPoly(m, [poly], 1)
mf = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.3)[..., None]
# clone stamp from the clean left part of the same tooth
dx, dy = -11, 2
srcp = np.roll(np.roll(im, -dy, 0), -dx, 1)            # srcp[y, x] = im[y + dy, x + dx]
# match tone to the enamel right next to the chip
ring = (cv2.dilate(m, np.ones((7, 7), np.uint8)) > 0) & (m == 0)
hsv = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
ring &= (hsv[..., 2] > 200) & (hsv[..., 1] < 60)
inside = m > 0
target = 0.5 * im[755:772, 1164:1176].reshape(-1, 3).mean(0) + 0.5 * im[755:775, 1140:1148].reshape(-1, 3).mean(0)   # between the canine and its neighbour
srcp = srcp + (target - srcp[inside].mean(0))
mu = srcp[inside].mean(0); srcp = (mu + (srcp - mu) * 0.6) * 0.95      # flatten the cloned highlight, a touch darker
res = im * (1 - mf) + srcp * mf
# fine contact line between canine and lateral incisor
line = np.zeros((H, W), np.float32); cv2.line(line, (1161, 747), (1160, 776), 1.0, 1, cv2.LINE_AA)
line = cv2.GaussianBlur(line, (0, 0), 0.7)[..., None]
res = res * (1 - 0.22 * line)
Image.fromarray(np.clip(res + 0.5, 0, 255).astype(np.uint8)).save(out, quality=97)
