# Music bed: the song he sent, aligned to the reference (start 0.54 s), with its trend end-card hit (11.7 s) cut out.
# From 10.98 s it loops the previous bar (9.122-10.98 s, exactly 4 beats at 129.2 BPM) with short equal-power crossfades.
import numpy as np, soundfile as sf
y, sr = sf.read("song_full.wav", always_2d=True)
def seg(a, b): return y[int(round(a * sr)):int(round(b * sr))]
START, CUT, LOOP, TOTAL, XF = 0.54, 10.98, 9.122, 13.267 + 0.3, int(0.03 * sr)
out = seg(START, CUT + 0.03)
while len(out) < TOTAL * sr:
    nxt = seg(LOOP, CUT + 0.03)
    t = np.linspace(0, np.pi / 2, XF)[:, None]
    out = np.concatenate([out[:-XF], out[-XF:] * np.cos(t) + nxt[:XF] * np.sin(t), nxt[XF:]])
sf.write("music.wav", out[:int(TOTAL * sr)], sr)
print(len(out) / sr)
