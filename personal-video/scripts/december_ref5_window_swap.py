# Reel after reference 5: 4:3 full frame, 6 fps choppy, a 3x3 mosaic intro (no text), then every shot first peeks in
# as a small window over the current one and takes over; the old shot shrinks into a corner and leaves.
# Sound: reference 5 up to the pause before its end card (16.0 s). usage: ref5.py MOV_DIR AUDIO OUT
import subprocess, sys, numpy as np, cv2
MOV, AUDIO, OUT = sys.argv[1:4]
W, H, FPS, END, HOLD = 1440, 1080, 30, 16.0, 5
CUTS = [0.0, 2.2, 3.55, 4.85, 6.2, 7.55, 9.1, 10.6, 11.85, 13.3, 14.7, END]
SHOTS = [("IMG_7206", 1.0), ("IMG_7205", 2.0), ("IMG_7241", 3.0), ("IMG_7271", 0.8), ("IMG_7288", 0.3), ("IMG_7298", 1.0),
         ("IMG_7307", 12.0), ("IMG_8052", 1.0), ("IMG_7366", 2.0), ("IMG_7757", 2.0), ("IMG_7903", 4.0)]
if len(sys.argv) > 4:
    import json; SHOTS = [tuple(x) for x in json.load(open(sys.argv[4]))]
cache = {}
def frames(s):
    if s not in cache:
        stem, st = SHOTS[s][:2]; cy = SHOTS[s][2] if len(SHOTS[s]) > 2 else 0.5; dur = CUTS[s + 1] - CUTS[s] + 1.2
        p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(st), "-i", f"{MOV}/{stem}.mov", "-t", str(dur), "-vf",
                            f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}:(iw-{W})/2:(ih-{H})*{cy},fps={FPS}",
                            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True)
        a = np.frombuffer(p.stdout, np.uint8); n = len(a) // (W * H * 3); cache[s] = a[:n * W * H * 3].reshape(n, H, W, 3)
        for k in list(cache):
            if k < s - 1: cache.pop(k)
    return cache[s]
def at(s, k): fr = frames(s); return fr[int(np.clip(k, 0, len(fr) - 1))]
CORNERS = [(0.62, 0.08), (0.06, 0.62), (0.60, 0.60), (0.08, 0.10)]
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-t", str(END), "-i", AUDIO, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=out:st={END - 0.05:.3f}:d=0.05", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-c:a", "aac", "-b:a", "256k", "-t", str(END), "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
for i in range(int(round(END * FPS))):
    tq = (i // HOLD) * HOLD / FPS                                  # 6 fps steps
    s = max(k for k, c in enumerate(CUTS[:-1]) if tq >= c - 1e-6); k = int(round((tq - CUTS[s]) * FPS))
    base = at(s, k).copy()
    if s == 0 and tq < 1.4:                                        # intro: the first shot as a 3x3 mosaic
        t3 = cv2.resize(base, (W // 3, H // 3), interpolation=cv2.INTER_AREA)
        base = np.vstack([np.hstack([t3] * 3)] * 3)[:H, :W]
    p = (tq - CUTS[s]) / 0.5
    if s > 0 and p < 1:                                            # previous shot shrinks into a corner and leaves
        sc = 0.42 * (1 - p) + 0.14; pw, ph = int(W * sc) // 2 * 2, int(H * sc) // 2 * 2
        cx, cy = CORNERS[(s + 1) % 4]; x, y = int(cx * (W - pw) / 0.68), int(cy * (H - ph) / 0.68)
        x, y = min(max(30, x), W - pw - 30), min(max(30, y), H - ph - 30)
        base[y:y + ph, x:x + pw] = cv2.resize(at(s - 1, k + int((CUTS[s] - CUTS[s - 1]) * FPS)), (pw, ph), interpolation=cv2.INTER_AREA)
    q = (tq - (CUTS[s + 1] - 0.5)) / 0.5
    if 0 <= q < 1 and s + 1 < len(SHOTS):                          # next shot peeks in and grows
        sc = 0.16 + 0.3 * q; pw, ph = int(W * sc) // 2 * 2, int(H * sc) // 2 * 2
        cx, cy = CORNERS[s % 4]; x, y = int(cx * (W - pw) / 0.68), int(cy * (H - ph) / 0.68)
        x, y = min(max(30, x), W - pw - 30), min(max(30, y), H - ph - 30)
        base[y:y + ph, x:x + pw] = cv2.resize(at(s + 1, 0), (pw, ph), interpolation=cv2.INTER_AREA)
    enc.stdin.write(np.ascontiguousarray(base).tobytes())
enc.stdin.close(); enc.wait(); print("done", OUT)
