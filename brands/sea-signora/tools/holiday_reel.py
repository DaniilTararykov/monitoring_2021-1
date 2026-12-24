"""Holiday team reel (Drive 1ZczYJMggu5SWwsFqlpuaNJrV1ZHE7KbW, IMG_8874.MOV): hook = champagne sprayed at the lens, then team greetings.
16 s, cuts on a 1 s bar (3/4 at 180 bpm, beat = 10 frames), hard cuts, no stabilisation.
usage: holiday_reel.py <IMG_8874.MOV> <workdir> [music.wav]  ->  <workdir>/holiday_base.mp4 (video) + holiday_mix.wav"""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
SRC, W = sys.argv[1], sys.argv[2]; MUSIC = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(W, exist_ok=True)
# (start s, frames, zoom, centre x, centre y, voice gain) — centre is a fraction of the portrait 2160x3840 frame
CUTS = [
  (375.20, 30, 1.00, .50, .50, 1.0),   # shaking the bottle, «due…»
  (376.20, 15, 1.00, .50, .50, 1.0),   # spray fills the lens
  (376.30, 15, 1.40, .48, .50, 0.7),   # same moment, closer
  (53.70, 45, 1.25, .55, .50, 1.6),    # «Buone feste!» with the bottle
  (47.90, 15, 1.00, .50, .50, 0),      # bottle up
  (123.90, 15, 2.10, .56, .63, 0),     # pouring
  (126.30, 15, 2.10, .56, .63, 0),
  (128.45, 30, 1.30, .50, .48, 2.6),   # «Buona festa!»
  (187.45, 15, 1.00, .50, .50, 0),     # heart
  (188.70, 45, 1.30, .50, .46, 2.2),   # kiss + «Buone feste!»
  (263.55, 20, 1.00, .50, .50, 0),     # looks out from behind the panettone boxes
  (265.10, 40, 1.30, .42, .44, 1.2),   # «Buon Natale a tutti!»
  (361.40, 30, 1.00, .50, .50, 2.6),   # «Tanti auguri!», glass to the lens
  (365.10, 30, 1.20, .50, .50, 2.6),   # «Buone feste!»
  (54.20, 10, 1.45, .55, .48, 0),      # one-beat recap
  (195.00, 10, 1.50, .50, .46, 0),
  (376.40, 10, 1.30, .45, .50, 0),
  (377.10, 90, 1.00, .50, .50, 0.8),   # back to the spray, arms open + title
]
def cut(i):
    s, n, z, cx, cy, g = CUTS[i]; w, h = int(2160 / z) // 2 * 2, int(3840 / z) // 2 * 2
    x = int(min(max(cx * 2160 - w / 2, 0), 2160 - w)); y = int(min(max(cy * 3840 - h / 2, 0), 3840 - h))
    d = n / 30
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.3f}', '-i', SRC, '-frames:v', str(n), '-an', '-vf',
      f'crop={w}:{h}:{x}:{y},scale=1080:1920:flags=lanczos,eq=gamma=1.08:contrast=1.02,fps=30,setsar=1', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', f'{W}/v{i:02d}.mp4'], check=True)
    f = min(.02, d / 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.3f}', '-t', f'{d:.4f}', '-i', SRC, '-vn', '-ac', '1', '-ar', '48000', '-af',
      f'highpass=f=90,volume={g},afade=t=in:d={f},afade=t=out:st={d - f}:d={f},apad=whole_dur={d:.5f}', '-t', f'{d:.5f}', f'{W}/a{i:02d}.wav'], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(cut, range(len(CUTS))))
for k, e in (('v', 'mp4'), ('a', 'wav')):
    open(f'{W}/{k}.txt', 'w').write(''.join(f"file '{k}{i:02d}.{e}'\n" for i in range(len(CUTS))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/v.txt', '-c', 'copy', f'{W}/holiday_base.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/a.txt', '-c:a', 'pcm_s16le', f'{W}/voice.wav'], check=True)
if MUSIC:   # voices on top, music ducks under them
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/voice.wav', '-i', MUSIC, '-filter_complex',
      '[0]acompressor=threshold=0.12:ratio=4:attack=4:release=90:makeup=1.6,aformat=channel_layouts=stereo,asplit[v][k];[1]aresample=48000,volume=0.55[m];'
      '[m][k]sidechaincompress=threshold=0.025:ratio=6:attack=8:release=180[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000',
      '-t', '16', f'{W}/holiday_mix.wav'], check=True)
