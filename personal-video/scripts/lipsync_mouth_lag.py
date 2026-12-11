# mouth openness (60 fps) vs vocal-band envelope: lag with best correlation. positive = lips later than sound
import subprocess, sys, numpy as np, librosa, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, model, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3])
W, H = 1080, 1920
lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model), running_mode=vision.RunningMode.VIDEO))
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-t", str(t1), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
op = []; k = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    img = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
    r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=img), int(k * 1000 / 60)); k += 1
    if r.face_landmarks:
        f = r.face_landmarks[0]; d = lambda a, c: np.hypot((f[a].x - f[c].x) * W, (f[a].y - f[c].y) * H)
        op.append(d(13, 14) / (d(10, 152) + 1e-6))
    else: op.append(np.nan)
op = np.array(op); good = ~np.isnan(op); op[~good] = np.interp(np.flatnonzero(~good), np.flatnonzero(good), op[good])
y, sr = librosa.load(sys.argv[4], sr=16000, duration=t1)
S = np.abs(librosa.stft(y, n_fft=1024, hop_length=int(sr / 60))); fq = librosa.fft_frequencies(sr=sr, n_fft=1024)
env = np.log1p(S[(fq > 250) & (fq < 3500)].sum(0))
n = min(len(op), len(env)); op = op[:n]; env = env[:n]
z = lambda x: (x - x.mean()) / (x.std() + 1e-9)
op, env = z(op), z(env)
print("face in", good.mean().round(2), "of frames")
res = []
for lag in range(-60, 61):           # frames at 60 fps
    a = op[max(0, lag):n + min(0, lag)]; b = env[max(0, -lag):n - max(0, lag)]
    res.append((np.mean(a * b), lag))
res.sort(reverse=True)
for c, l in res[:6]: print(f"lag {l * 1000 / 60:+.0f} ms corr {c:.3f}")
# windows
for w0 in np.arange(0, n / 60 - 2.0, 1.0):
    i0, i1 = int(w0 * 60), int((w0 + 2.0) * 60); best = (-9, 0)
    for lag in range(-50, 51):
        a = op[i0 + lag:i1 + lag] if i0 + lag >= 0 and i1 + lag <= n else None
        if a is None: continue
        c = np.mean(a * env[i0:i1]); best = max(best, (c, lag))
    print(f"  {w0:.1f}-{w0 + 2:.1f}s lag {best[1] * 1000 / 60:+.0f} ms corr {best[0]:.2f}")
import cv2
Wp, Hp = 1500, 500; img = np.full((Hp, Wp, 3), 255, np.uint8)
def plot(x, col, y0):
    x = (x - x.min()) / (np.ptp(x) + 1e-9)
    pts = np.array([[int(i / n * Wp), int(y0 - v * 200)] for i, v in enumerate(x)], np.int32)
    cv2.polylines(img, [pts], False, col, 2)
plot(np.convolve(op, np.ones(3) / 3, "same"), (40, 40, 220), 230); plot(np.convolve(env, np.ones(3) / 3, "same"), (200, 90, 0), 480)
for t in np.arange(0, n / 60, 0.25):
    x = int(t * 60 / n * Wp); cv2.line(img, (x, 0), (x, Hp), (210, 210, 210) if t % 1 else (120, 120, 120), 1)
    if t % 0.5 == 0: cv2.putText(img, f"{t:.1f}", (x + 2, 14), 0, 0.4, (0, 0, 0), 1)
cv2.putText(img, "mouth open", (5, 40), 0, 0.6, (40, 40, 220), 2); cv2.putText(img, "voice band", (5, 290), 0, 0.6, (200, 90, 0), 2)
cv2.imwrite(sys.argv[5], img)
print("--- onset correlation, 0.7-5.2 s")
dop = np.maximum(0, np.gradient(np.convolve(op, np.ones(5) / 5, "same"))); den = np.maximum(0, np.gradient(np.convolve(env, np.ones(5) / 5, "same")))
i0 = int(0.7 * 60); res = []
for lag in range(0, 40):
    a = dop[i0 + lag:n]; b = den[i0:n - lag]
    res.append((np.corrcoef(a, b)[0, 1], lag))
for lag in range(-20, 0):
    a = dop[i0:n + lag]; b = den[i0 - lag:n]
    res.append((np.corrcoef(a, b)[0, 1], lag))
res.sort(reverse=True)
for c, l in res[:6]: print(f"lag {l * 1000 / 60:+.0f} ms corr {c:.3f}")
# full openness correlation on the same span
res = []
for lag in range(-20, 40):
    a = op[i0 + max(0, lag):n + min(0, lag)]; b = env[i0 - min(0, lag):n - max(0, lag)]
    m = min(len(a), len(b)); res.append((np.corrcoef(a[:m], b[:m])[0, 1], lag))
res.sort(reverse=True); print("level:", [(round(l * 1000 / 60), round(c, 3)) for c, l in res[:6]])
