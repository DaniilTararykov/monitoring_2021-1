"""'Then / now' reel after the client's reference: the old photo full screen, and on the beat the new one, with the
two faces matched exactly (eyes and mouth fitted by a similarity transform), a short face-centred mask dissolve,
then the new photo eases out to show itself whole. Sound: the reference, up to the pause before its end card.

  python then_now_match.py <old.jpg> <new.jpg> <face_landmarker.task> <reference.mp4> <out.mp4>
"""
import subprocess, sys
import numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image, ImageOps

OLD, NEW, MODEL, REF, OUT = sys.argv[1:6]
W, H, FPS = 1080, 1920, 30
CUT, END = 104, 7.0                     # cut frame (3.47 s, the hit at 3.5 s); end before the song's pause
MIX = 5                                  # frames of mask dissolve after the cut
EASE = 1.4                               # seconds for the new photo to ease out to full view

det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL)))
def load(f):
    im = np.asarray(ImageOps.exif_transpose(Image.open(f)).convert("RGB"))
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im)))
    h, w = im.shape[:2]; L = np.array([[p.x * w, p.y * h] for p in r.face_landmarks[0]])
    pts = np.array([L[[33, 133]].mean(0), L[[362, 263]].mean(0), L[[13, 14]].mean(0), L[1]], np.float32)  # eyes, mouth, nose
    return im, pts
old, po = load(OLD); new, pn = load(NEW)

def cover(img, face_x):
    """3x3 affine: image -> screen, filling the screen, horizontally centred on the face where possible"""
    h, w = img.shape[:2]; s = max(W / w, H / h)
    tx = np.clip(W / 2 - face_x * s, W - w * s, 0); ty = (H - h * s) / 2
    return np.array([[s, 0, tx], [0, s, ty], [0, 0, 1]], np.float64)

def about(M, c, z):
    """zoom by z about screen point c, after M"""
    Z = np.array([[z, 0, c[0] * (1 - z)], [0, z, c[1] * (1 - z)], [0, 0, 1]]); return Z @ M

A_old0 = cover(old, po[:3, 0].mean())
A_new_full = cover(new, pn[:3, 0].mean())                # new photo is 9:16: this is the whole photo
face_old_scr = lambda A: (A[:2, :2] @ po.T).T + A[:2, 2]

def old_at(f):                                           # old photo: slow push-in toward the face
    c = face_old_scr(A_old0)[:3].mean(0); return about(A_old0, c, 1 + 0.05 * f / CUT)

# new photo matched onto the old face as it is on screen at the cut
target = face_old_scr(old_at(CUT)).astype(np.float32)
S, _ = cv2.estimateAffinePartial2D(pn, target, method=cv2.LMEDS)
A_match = np.vstack([S, [0, 0, 1]])

def decompose(A):
    s = np.hypot(A[0, 0], A[1, 0]); a = np.arctan2(A[1, 0], A[0, 0]); return s, a, A[:2, 2]
def new_at(f):
    """ease from the matched pose to the full photo, interpolating scale/angle around the face"""
    u = min(1.0, (f - CUT) / (EASE * FPS)); e = u * u * (3 - 2 * u)
    s0, a0, _ = decompose(A_match); s1, a1, _ = decompose(A_new_full)
    s = s0 * (s1 / s0) ** e; a = a0 + (a1 - a0) * e
    c = pn[:3].mean(0); p0 = (A_match[:2, :2] @ c) + A_match[:2, 2]; p1 = (A_new_full[:2, :2] @ c) + A_new_full[:2, 2]
    p = p0 + (p1 - p0) * e
    R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]) * s
    return np.vstack([np.hstack([R, (p - R @ c)[:, None]]), [0, 0, 1]])

def render(img, A):
    return cv2.warpAffine(img, A[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)

# face-centred radial mask for the dissolve
fc = target[:3].mean(0); yy, xx = np.mgrid[0:H, 0:W]
dist = np.hypot(xx - fc[0], yy - fc[1]).astype(np.float32); dmax = dist.max()

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                        "-r", str(FPS), "-i", "-", "-t", str(END), "-i", REF, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.05:.3f}:d=0.05", "-c:v", "libx264", "-preset", "slow",
                        "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", str(END),
                        "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
err = []
for f in range(int(round(END * FPS))):
    if f < CUT:
        fr = render(old, old_at(f))
    else:
        fr = render(new, new_at(f))
        k = f - CUT
        if k < MIX:                                      # new photo opens from the face outwards
            r = dmax * (k + 1) / MIX
            m = np.clip((r - dist) / 160, 0, 1)[..., None]
            fr = (fr * m + render(old, old_at(CUT)) * (1 - m)).astype(np.uint8)
        if k == 0:
            q = (A_match[:2, :2] @ pn.T).T + A_match[:2, 2]; err = np.linalg.norm(q - target, axis=1)
    enc.stdin.write(np.ascontiguousarray(fr).tobytes())
enc.stdin.close(); enc.wait()
print("done", OUT, "landmark error at the cut (px):", np.round(err, 1))
