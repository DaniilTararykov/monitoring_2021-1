"""'Then / now' reel after the client's reference: the old photo, and on the beat a hard cut to the new one, the two
faces lying on top of each other (eyes, mouth and nose fitted by scale + shift; photos stay level, never turned). No zooms, no
transition. Text: the caption on the old photo (no watermark; HANDLE=1 adds an Instagram handle).
  MODE=whole (default): the new photo full screen; the old photo whole, scaled and turned so its face sits exactly on
            the new face, on black (like the reference's letterbox)
  MODE=fill : both full screen; the new photo is shown cropped (static) so its face sits on the old face
Sound: the reference, up to the pause before its end card.

  python then_now_match.py <old.jpg> <new.jpg> <face_landmarker.task> <reference.mp4> <out.mp4>
"""
import os, subprocess, sys
import numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image, ImageOps, ImageDraw, ImageFont

OLD, NEW, MODEL, REF, OUT = sys.argv[1:6]
MODE = os.environ.get("MODE", "whole")
W, H, FPS = 1080, 1920, 30
CUT, END = 104, 7.0                     # hard cut on frame 104 (3.47 s, the hit at 3.5 s); end before the song's pause
CAPTION, HANDLE = "i have an alter ego ...", "@HAUSOFDANIK"
FONT = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"; FONT_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"

det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL)))
def load(f):
    im = np.asarray(ImageOps.exif_transpose(Image.open(f)).convert("RGB"))
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im)))
    h, w = im.shape[:2]; L = np.array([[p.x * w, p.y * h] for p in r.face_landmarks[0]])
    return im, np.array([L[[33, 133]].mean(0), L[[362, 263]].mean(0), L[[13, 14]].mean(0), L[1]], np.float32)
old, po = load(OLD); new, pn = load(NEW)

def cover(img, face_x):
    h, w = img.shape[:2]; s = max(W / w, H / h)
    tx = np.clip(W / 2 - face_x * s, W - w * s, 0); ty = (H - h * s) / 2
    return np.array([[s, 0, tx], [0, s, ty], [0, 0, 1]], np.float64)
def fit_onto(src_pts, A_dst, dst_pts):
    tgt = ((A_dst[:2, :2] @ dst_pts.T).T + A_dst[:2, 2]).astype(np.float32)
    pm, qm = src_pts.mean(0), tgt.mean(0)                      # scale + shift only: photos stay level
    sc = float(((src_pts - pm) * (tgt - qm)).sum() / ((src_pts - pm) ** 2).sum())
    A = np.array([[sc, 0, qm[0] - sc * pm[0]], [0, sc, qm[1] - sc * pm[1]], [0, 0, 1]]); err = np.linalg.norm((A[:2, :2] @ src_pts.T).T + A[:2, 2] - tgt, axis=1)
    return A, err

if MODE == "whole":
    A_new = cover(new, pn[:3, 0].mean())                      # 9:16 photo: whole and full screen
    A_old, err = fit_onto(po, A_new, pn)
    old_fr = cv2.warpAffine(old, A_old[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0))
    new_fr = cv2.warpAffine(new, A_new[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)
else:
    A_old = cover(old, po[:3, 0].mean())
    A_new, err = fit_onto(pn, A_old, po)
    z = os.environ.get("NEWZOOM")                              # "a bit closer": zoom over the whole-photo view,
    if z:                                                       # face put where the old face is (frame stays covered)
        z = float(z); A0 = cover(new, pn[:3, 0].mean()); sc = A0[0, 0] * z
        fn, fo = pn[:3].mean(0), ((A_old[:2, :2] @ po[:3].T).T + A_old[:2, 2]).mean(0)
        h, w = new.shape[:2]
        tx = np.clip(fo[0] - sc * fn[0], W - w * sc, 0); ty = np.clip(fo[1] - sc * fn[1], H - h * sc, 0)
        A_new = np.array([[sc, 0, tx], [0, sc, ty], [0, 0, 1]])
        err = np.linalg.norm((A_new[:2, :2] @ pn[:3].T).T + A_new[:2, 2] - fo, axis=1)
    old_fr = cv2.warpAffine(old, A_old[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)
    new_fr = cv2.warpAffine(new, A_new[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)

def overlay(fr, caption):
    im = Image.fromarray(fr).convert("RGBA"); lay = Image.new("RGBA", im.size); d = ImageDraw.Draw(lay)
    if os.environ.get("HANDLE"):                               # Instagram mark + handle (off: client asked for none)
      cx, cy, r = 980, 462, 30
      d.rounded_rectangle((cx - r, cy - r, cx + r, cy + r), radius=17, outline=(255, 255, 255, 255), width=5)
      d.ellipse((cx - 13, cy - 13, cx + 13, cy + 13), outline=(255, 255, 255, 255), width=5)
      d.ellipse((cx + 14, cy - 21, cx + 21, cy - 14), fill=(255, 255, 255, 255))
      f2 = ImageFont.truetype(FONT_B, 25); d.text((1058, 535), HANDLE, font=f2, fill=(255, 255, 255, 255), anchor="rm",
                                                 stroke_width=1, stroke_fill=(0, 0, 0, 60))
    if caption:
        f = ImageFont.truetype(FONT, 46)
        d.text((W / 2, 1118), CAPTION, font=f, fill=(255, 255, 255, 255), anchor="mm", stroke_width=2, stroke_fill=(0, 0, 0, 70))
    from PIL import ImageFilter                                # soft shadow so the white reads on light walls
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(lay.getchannel("A").filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * 0.55)))
    return np.asarray(Image.alpha_composite(Image.alpha_composite(im, sh), lay).convert("RGB"))
A = overlay(old_fr, True); B = overlay(new_fr, False)

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                        "-r", str(FPS), "-i", "-", "-t", str(END), "-i", REF, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.05:.3f}:d=0.05", "-c:v", "libx264", "-preset", "slow",
                        "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", str(END),
                        "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
for f in range(int(round(END * FPS))):
    enc.stdin.write(np.ascontiguousarray(A if f < CUT else B).tobytes())
enc.stdin.close(); enc.wait()
print("done", OUT, MODE, "landmark error (px):", np.round(err, 1))
