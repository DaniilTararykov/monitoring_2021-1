"""Holiday team reel (Drive 1ZczYJMggu5SWwsFqlpuaNJrV1ZHE7KbW, IMG_8874.MOV): hook = champagne sprayed at the lens, then team greetings.
v3 (client 24.12): opens on the spray, every person once, one unbroken take each, cuts on beats (10 frames).
Sound is open only inside the listed voice windows (whole phrases, final «-te/-ti/-ta» included), the operator behind the camera is muted.
usage: holiday_reel.py <IMG_8874.MOV> <workdir> [music.wav]  ->  <workdir>/holiday_base.mp4 (video) + holiday_mix.wav"""
import subprocess, sys, os
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
SRC, W = sys.argv[1], sys.argv[2]; MUSIC = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(W, exist_ok=True)
# (start s, frames, zoom, centre x, centre y, [(voice from, to, target dB)]) — centre is a fraction of the portrait 2160x3840 frame
CUTS = [
  (376.07, 90, 1.00, .50, .50, [(376.07, 379.06, -13)]),   # Antonio: spray into the lens, «Buon Natale!»
  (53.67, 60, 1.40, .50, .48, [(53.72, 55.22, -16)]),      # suit, eyes in the lens, bottle up: «Buone feste!»
  (127.40, 60, 1.30, .50, .48, [(128.50, 129.30, -16)]),   # blue shirt: glass filled, «Buona festa!»
  (263.90, 80, 1.00, .50, .50, [(265.04, 266.38, -16)]),   # panettone boxes: «Buon Natale a tutti!»
  (365.20, 50, 1.20, .50, .50, [(365.42, 366.22, -16)]),   # green polo, second take: «Buone feste!», glass to the lens
  (201.75, 100, 1.00, .50, .50, [(202.22, 202.54, -24), (203.42, 204.80, -16)]),  # kiss without the heart, «Buon Natale!» + title
]
TOTAL = sum(c[1] for c in CUTS) / 30
def cut(i):
    s, n, z, cx, cy, _ = CUTS[i]; w, h = int(2160 / z) // 2 * 2, int(3840 / z) // 2 * 2
    x = int(min(max(cx * 2160 - w / 2, 0), 2160 - w)); y = int(min(max(cy * 3840 - h / 2, 0), 3840 - h))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.3f}', '-i', SRC, '-frames:v', str(n), '-an', '-vf',
      f'crop={w}:{h}:{x}:{y},scale=1080:1920:flags=lanczos,eq=gamma=1.08:contrast=1.02,fps=30,setsar=1', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', f'{W}/v{i:02d}.mp4'], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(cut, range(len(CUTS))))
open(f'{W}/v.txt', 'w').write(''.join(f"file 'v{i:02d}.mp4'\n" for i in range(len(CUTS))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/v.txt', '-c', 'copy', f'{W}/holiday_base.mp4'], check=True)
SR = 48000; track = np.zeros(int(TOTAL * SR)); duck = np.ones(len(track)); t0 = 0.0
for s, n, *_, win in CUTS:
    for a, b, db in win:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a}', '-t', f'{b - a:.4f}', '-i', SRC, '-vn', '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=90', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).astype(float); k = int(.012 * SR)
        x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
        env = np.sqrt(np.convolve(x ** 2, np.ones(2400) / 2400, 'same')) + 1e-4; top = np.percentile(env, 90)
        x *= np.clip((top / env) ** .55, 1, 4)                # lift soft first and last syllables
        x *= 10 ** (db / 20) / np.sqrt((x ** 2).mean()); i = int((t0 + a - s) * SR); track[i:i + len(x)] += x[:len(track) - i]
        if db > -20: duck[max(i - 4800, 0):i + len(x) + 2400] = .42
    t0 += n / 30
sf.write(f'{W}/voice.wav', np.tanh(track), SR)
if MUSIC:   # music steps back just before each phrase and returns after its last syllable
    m, _ = sf.read(MUSIC); m = m[:len(track)]; m = np.pad(m, ((0, len(track) - len(m)), (0, 0)))
    g = np.convolve(np.pad(duck, 2400, 'edge'), np.ones(4801) / 4801, 'valid')
    sf.write(f'{W}/mix_raw.wav', np.tanh(m * .5 * g[:, None] + track[:, None] * 1.25), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000', f'{W}/holiday_mix.wav'], check=True)
