# Music bed: the reference sound (all the click/cut details) until 10.6 s of video time, then a 60 ms crossfade into
# the continuation of the song he sent (song2: its 0 s = 10.505 s of the reference), so the music keeps going
# instead of the reference's pause and Instagram end-card sound.
import numpy as np, soundfile as sf, librosa
ref, sr = sf.read("ref.wav", always_2d=True)
s2, sr2 = sf.read("song2_full.wav", always_2d=True)
if sr2 != sr: s2 = librosa.resample(s2.T, orig_sr=sr2, target_sr=sr).T
if s2.shape[1] == 1: s2 = np.repeat(s2, 2, 1)
REF_START, S2_AT_REF, SWITCH, TOTAL, XF = 0.9, 10.5048, 10.6, 13.267, int(0.06 * sr)
n = int(TOTAL * sr)
a = ref[int(REF_START * sr):]
b = np.zeros((n, 2)); k0 = int(round((S2_AT_REF - REF_START) * sr))        # where song2 starts on the video timeline
seg = s2[:n - k0]; b[k0:k0 + len(seg)] = seg
ov = slice(k0 + int(0.1 * sr), int(SWITCH * sr))                             # overlap used to match loudness
g = np.sqrt(np.mean(a[ov] ** 2) / (np.mean(b[ov] ** 2) + 1e-12)); b *= g
k = int(SWITCH * sr); out = np.zeros((n, 2)); out[:k] = a[:k]; out[k:] = b[k:]
t = np.linspace(0, np.pi / 2, XF)[:, None]
out[k - XF // 2:k + XF - XF // 2] = a[k - XF // 2:k + XF - XF // 2] * np.cos(t) + b[k - XF // 2:k + XF - XF // 2] * np.sin(t)
out *= min(1.0, 0.97 / np.abs(out).max())
sf.write("music.wav", out, sr); print("gain", round(g, 3), "peak", np.abs(out).max())
