"""16 s festive bed: Carol of the Bells ostinato (M. Leontovych, 1916, public domain), own arrangement, 3/4 at 180 bpm (1 bar = 1 s).
Quiet 7-beat intro under the count-in, everything enters with the spray at 2.333 s, last chord at 14.333 s.
usage: carol_bed.py out.wav  (needs pretty_midi, soundfile, fluidsynth + FluidR3_GM.sf2)"""
import sys, subprocess, numpy as np, pretty_midi as pm, soundfile as sf
B = 1 / 3; SR = 48000; out = sys.argv[1]
m = pm.PrettyMIDI(initial_tempo=180)
def ins(p, drum=False):
    i = pm.Instrument(p, is_drum=drum); m.instruments.append(i); return i
def n(i, p, t, d, v): i.notes.append(pm.Note(int(v), p, t, t + d))
cel, glo, piz, stg, low, tub, brs, tim, dr = ins(8), ins(9), ins(45), ins(48), ins(43), ins(14), ins(61), ins(47), ins(0, True)
root = [43, 41, 39, 38]                                    # G F Eb D
ch = [(67, 70, 74), (65, 70, 74), (63, 67, 70), (62, 66, 69)]
T0 = 7 * B; TE = T0 + 12
n(cel, 82, 0, B, 60)
for b in range(-2, 12):
    t = T0 + b; full = b >= 0; k = b % 4
    for p, s, d in ((82, 0, 1), (81, 1, .5), (82, 1.5, .5), (79, 2, 1)):   # the four-note bell motif
        n(cel, p, t + s * B, d * B, 112 if full else 66); n(piz, p - 12, t + s * B, d * B, 100 if full else 54)
        if full: n(glo, p + 12, t + s * B, d * B, 62)
    if not full: continue
    n(low, root[k], t, .3, 118); n(low, root[k] + 12, t + B, .2, 84); n(low, root[k] + 12, t + 2 * B, .2, 92)
    n(tim, root[k], t, .3, 100)
    for p in ch[k]: n(stg, p, t, .95, 74 if b < 8 else 90)
    if b >= 4 and b % 2 == 1: n(tub, 67 if k in (0, 1) else 62, t, 1.4, 88)
    if b >= 8:
        for p in ch[k][:2]: n(brs, p, t, .28, 92); n(brs, p, t + 2 * B, .2, 80)
    n(dr, 36, t, .1, 122); n(dr, 36, t + 1.5 * B, .1, 78); n(dr, 39, t + 2 * B, .1, 92); n(dr, 38, t + 2 * B, .1, 78)
    for e in range(6): n(dr, 42, t + e * B / 2, .05, 62 if e % 2 else 82)
    for e in range(3): n(dr, 54, t + e * B, .05, 84)       # tambourine
for t in (T0, T0 + 8): n(dr, 49, t, 1.5, 116)
for i, v in enumerate(np.linspace(40, 118, 8)): n(tim, 38, T0 - 2 * B + i / 12, .08, v)   # roll into the spray
for i, v in enumerate(np.linspace(60, 116, 6)): n(dr, 38, TE - .5 + i / 12, .05, v)
t = TE                                                     # last hit, rings out under the final greeting
for i, p, v in ((low, 43, 120), (low, 31, 110), (tim, 43, 115), (stg, 67, 90), (stg, 70, 90), (stg, 74, 90), (brs, 67, 96), (brs, 62, 96), (tub, 67, 110), (cel, 79, 115), (glo, 91, 80)): n(i, p, t, .4 if i is brs else 1.5, v)
n(dr, 49, t, 1, 118); n(dr, 36, t, .1, 124)
m.write(out + '.mid')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.7', '-r', str(SR), '-F', out, '/usr/share/sounds/sf2/FluidR3_GM.sf2', out + '.mid'], check=True)
y, _ = sf.read(out); y = y[:16 * SR]; y = np.pad(y, ((0, 16 * SR - len(y)), (0, 0)))
rng = np.random.default_rng(3); L = np.arange(int(.16 * SR)) / SR                 # sleigh bells: short bright partials
j = sum(np.sin(2 * np.pi * f * L + rng.uniform(0, 6)) for f in (5200, 6100, 7350, 8400, 9900)) * np.exp(-L * 34) * .02
for b in range(12):
    for e in range(6):
        a = int((T0 + b + e * B / 2) * SR); y[a:a + len(j)] += (j * (1 if e % 2 == 0 else .55))[:, None]
r = np.linspace(0, 1, SR) ** 3; h = np.diff(rng.normal(size=SR + 1)); a = int(T0 * SR); y[a - SR:a] += (h * r * .05)[:, None]   # riser into bar 2
w = np.ones(len(y)); f = int(.35 * SR); w[-f:] = np.linspace(1, 0, f); y *= w[:, None]
y = np.tanh(y / np.abs(y).max() * 1.5); sf.write(out, y * .8, SR)
