# Music bed: the reference sound (all the click/cut details) until the shared pause at 11.10 s of video time,
# then the ending of the song he sent instead of the reference's Instagram end-card sound.
import numpy as np, soundfile as sf, librosa
ref, sr = sf.read("ref.wav", always_2d=True)
song, sr2 = sf.read("song_full.wav", always_2d=True)
if sr2 != sr: song = librosa.resample(song.T, orig_sr=sr2, target_sr=sr).T
if song.shape[1] == 1: song = np.repeat(song, 2, 1)
REF_START, SONG_START, SWITCH, TOTAL, XF = 0.9, 0.54, 11.10, 13.267, int(0.012 * sr)   # song runs 0.36 s ahead of the reference
a = ref[int(REF_START * sr):]; b = song[int(SONG_START * sr):]
n = int(TOTAL * sr); out = np.zeros((n, 2))
k = int(SWITCH * sr)
out[:k] = a[:k]
tail = b[k:n]; out[k:k + len(tail)] = tail
t = np.linspace(0, np.pi / 2, XF)[:, None]
out[k - XF:k] = a[k - XF:k] * np.cos(t) + b[k - XF:k] * np.sin(t)
out *= min(1.0, 0.97 / np.abs(out).max())          # no clipping
sf.write("music.wav", out, sr); print("peak", np.abs(out).max())
