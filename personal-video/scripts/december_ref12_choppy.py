# Choppy "stop-motion" travel edits after two reference reels (held frames, cuts on the reference's rhythm).
#   v1: 1080x1920, yellow background, centred 4:3 window that grows 29% -> 85% width over 2.8 s, 5 fps holds,
#       one real-time burst (7.3-7.97 s) like the reference
#   v2: 1440x1080 (4:3, full frame), 6 fps holds, 21 cuts on the reference's cut times
# Audio = the reference's sound, cut before its Instagram end-card sound.
import subprocess, sys, json, numpy as np
from PIL import Image
SRC = sys.argv[1]; which = sys.argv[2]; out = sys.argv[3]; audio = sys.argv[4]

def frames(clip, start, dur, cx, w, h, fps, cy=0.5):
    """real-time frames of a 4:3 crop (horizontal centre cx 0..1) from a landscape clip"""
    vf = f"crop='min(iw,ih*4/3)':'min(ih,iw*3/4)':(iw-ow)*{cx}:(ih-oh)*{cy},scale={w}:{h}:flags=lanczos,fps={fps}"   # landscape or portrait source
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", f"{SRC}/{clip}.mov", "-t", str(dur + 0.5),
                        "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8); n = len(a) // (w * h * 3)
    return a[:n * w * h * 3].reshape(n, h, w, 3)

if which == "v1":
    W, H, FPS, HOLD, END = 1080, 1920, 30, 6, 9.32
    BG = (252, 226, 114); RT = (7.3, 7.97)               # real-time burst
    CUTS = [0, 1.4, 2.4, 3.2, 5.0, 6.0, 6.8, 7.2, END]
    SHOTS = [("IMG_7294", 2.0, 0.45), ("IMG_7288", 0.5, 0.5), ("IMG_7271", 1.0, 0.4), ("IMG_7270", 1.5, 0.5),
             ("IMG_7307", 6.0, 0.5), ("IMG_7298", 1.0, 0.5), ("IMG_7221", 2.0, 0.5), ("IMG_7293", 0.6, 0.35)]
    FW, FH = 922, 692                                    # final window (85% width, 4:3)
else:
    W, H, FPS, HOLD, END = 1440, 1080, 24, 4, 10.62
    RT = None
    CUTS = [0, .67, 1.29, 1.79, 2.42, 2.92, 3.42, 4.54, 5.33, 5.83, 6.29, 6.79, 7.08, 7.42, 7.71, 8.21, 8.54, 8.92,
            9.29, 9.79, 10.12, END]
    SHOTS = [("IMG_7205", 2.0, 0.5), ("IMG_7206", 1.0, 0.5), ("IMG_7221", 2.0, 0.5), ("IMG_7269", 1.5, 0.45),
             ("IMG_7256", 0.5, 0.5), ("IMG_7261", 2.0, 0.5), ("IMG_7270", 0.5, 0.5), ("IMG_7241", 3.0, 0.5),
             ("IMG_7285", 1.5, 0.5), ("IMG_7288", 0.5, 0.5), ("IMG_7271", 1.0, 0.4), ("IMG_7272", 1.0, 0.5),
             ("IMG_7289", 4.0, 0.5), ("IMG_7300", 13.0, 0.5), ("IMG_7295", 1.0, 0.5), ("IMG_7307", 8.0, 0.5),
             ("IMG_7308", 9.0, 0.5), ("IMG_7366", 2.0, 0.5), ("IMG_7309", 6.0, 0.5), ("IMG_7746", 3.0, 0.5),
             ("IMG_7756", 2.0, 0.5)]
    FW, FH = W, H
if len(sys.argv) > 5: SHOTS = [tuple(s) for s in json.load(open(sys.argv[5]))]
assert len(SHOTS) == len(CUTS) - 1
N = int(round(END * FPS))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-ss", "0", "-t", str(END), "-i", audio, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.04:.3f}:d=0.04", "-c:v", "libx264", "-preset", "slow", "-crf", "15",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for s, shot in enumerate(SHOTS):
    clip, st, cx = shot[:3]; cy = shot[3] if len(shot) > 3 else 0.5
    a, b = int(round(CUTS[s] * FPS)), int(round(CUTS[s + 1] * FPS))
    fr = frames(clip, st, (b - a) / FPS, cx, FW, FH, FPS, cy)
    for i in range(a, b):
        t = i / FPS
        rt = RT and RT[0] <= t < RT[1]
        k = i - a if rt else (i // HOLD) * HOLD - a           # held frames on a global 1/(FPS/HOLD) grid
        k = int(np.clip(k, 0, len(fr) - 1)); img = fr[k]
        if which == "v1":
            tq = t if rt else (i // HOLD) * HOLD / FPS
            ww = int(round(W * (0.29 + 0.56 * min(1.0, tq / 2.8)) / 2)) * 2; hh = int(round(ww * 3 / 4 / 2)) * 2
            win = np.asarray(Image.fromarray(img).resize((ww, hh), Image.LANCZOS)) if ww != FW else img
            canvas = np.empty((H, W, 3), np.uint8); canvas[:] = BG
            y0, x0 = (H - hh) // 2, (W - ww) // 2; canvas[y0:y0 + hh, x0:x0 + ww] = win
            img = canvas
        enc.stdin.write(np.ascontiguousarray(img).tobytes())
enc.stdin.close(); enc.wait()
print("done", out, N / FPS)
