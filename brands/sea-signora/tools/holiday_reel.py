"""Holiday team reel (Drive 1ZczYJMggu5SWwsFqlpuaNJrV1ZHE7KbW, IMG_8874.MOV): hook = champagne sprayed at the lens, then team greetings.
v2 (client 24.12): the whole count-in and spray in one take, every person once, one unbroken take each. 16 s, cuts on beats (10 frames).
usage: holiday_reel.py <IMG_8874.MOV> <workdir> [music.wav]  ->  <workdir>/holiday_base.mp4 (video) + holiday_mix.wav"""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
SRC, W = sys.argv[1], sys.argv[2]; MUSIC = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(W, exist_ok=True)
# (start s, frames, zoom, centre x, centre y, voice gain) — centre is a fraction of the portrait 2160x3840 frame
CUTS = [
  (374.00, 110, 1.00, .50, .50, 1.0),  # Antonio: «Uno, due…», spray into the lens at 2.33 s, shout
  (43.40, 60, 1.20, .47, .50, 1.5),    # suit: leans in, «Tanti auguri!»
  (127.05, 70, 1.30, .50, .48, 3.0),   # blue shirt: end of the pour, «Buona festa!»
  (263.65, 90, 1.00, .50, .50, 1.3),   # panettone boxes: walks in, «Buon Natale a tutti!»
  (364.95, 50, 1.20, .50, .50, 3.5),   # green polo, second take: «Buone feste!», glass to the lens
  (187.10, 100, 1.00, .50, .50, 3.0),  # heart, kiss, «Buone feste!» + title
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
