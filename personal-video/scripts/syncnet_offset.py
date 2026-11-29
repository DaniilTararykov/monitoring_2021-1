# SyncNet (Chung & Zisserman 2016, syncnet_python) offset: positive = the lips are later than the sound
import sys
import numpy as np, soundfile as sf, torch, torch.nn as nn, python_speech_features
crops, wav, weights = sys.argv[1:4]
win = float(sys.argv[4]) if len(sys.argv) > 4 else 0

class S(nn.Module):
    def __init__(s, n=1024):
        super().__init__()
        s.netcnnaud = nn.Sequential(
            nn.Conv2d(1, 64, 3, 1, 1), nn.BatchNorm2d(64), nn.ReLU(True), nn.MaxPool2d(1, 1),
            nn.Conv2d(64, 192, 3, 1, 1), nn.BatchNorm2d(192), nn.ReLU(True), nn.MaxPool2d(3, (1, 2)),
            nn.Conv2d(192, 384, 3, padding=1), nn.BatchNorm2d(384), nn.ReLU(True),
            nn.Conv2d(384, 256, 3, padding=1), nn.BatchNorm2d(256), nn.ReLU(True),
            nn.Conv2d(256, 256, 3, padding=1), nn.BatchNorm2d(256), nn.ReLU(True), nn.MaxPool2d(3, 2),
            nn.Conv2d(256, 512, (5, 4)), nn.BatchNorm2d(512), nn.ReLU())
        s.netfcaud = nn.Sequential(nn.Linear(512, 512), nn.BatchNorm1d(512), nn.ReLU(), nn.Linear(512, n))
        s.netfclip = nn.Sequential(nn.Linear(512, 512), nn.BatchNorm1d(512), nn.ReLU(), nn.Linear(512, n))
        s.netcnnlip = nn.Sequential(
            nn.Conv3d(3, 96, (5, 7, 7), (1, 2, 2), 0), nn.BatchNorm3d(96), nn.ReLU(True), nn.MaxPool3d((1, 3, 3), (1, 2, 2)),
            nn.Conv3d(96, 256, (1, 5, 5), (1, 2, 2), (0, 1, 1)), nn.BatchNorm3d(256), nn.ReLU(True),
            nn.MaxPool3d((1, 3, 3), (1, 2, 2), (0, 1, 1)),
            nn.Conv3d(256, 256, (1, 3, 3), padding=(0, 1, 1)), nn.BatchNorm3d(256), nn.ReLU(True),
            nn.Conv3d(256, 256, (1, 3, 3), padding=(0, 1, 1)), nn.BatchNorm3d(256), nn.ReLU(True),
            nn.Conv3d(256, 256, (1, 3, 3), padding=(0, 1, 1)), nn.BatchNorm3d(256), nn.ReLU(True),
            nn.MaxPool3d((1, 3, 3), (1, 2, 2)),
            nn.Conv3d(256, 512, (1, 6, 6)), nn.BatchNorm3d(512), nn.ReLU(True))
    def aud(s, x):
        return s.netfcaud(s.netcnnaud(x).flatten(1))
    def lip(s, x):
        return s.netfclip(s.netcnnlip(x).flatten(1))

net = S()
st = torch.load(weights, map_location="cpu", weights_only=False)
if not isinstance(st, dict):
    st = st.state_dict()
own = net.state_dict()
for k, v in st.items():
    k2 = k.replace("__S__.", "")
    if k2 in own:
        own[k2].copy_(v)
missing = [k for k in own if "num_batches" not in k and not any(k == x.replace("__S__.", "") for x in st)]
assert not missing, missing[:5]
net.eval()
im = np.load(crops).astype(np.float32)              # T x 224 x 224 x 3 (BGR)
a, sr = sf.read(wav, dtype="float32")
assert sr == 16000
mf = np.stack(list(zip(*python_speech_features.mfcc(a, sr))))   # 13 x N (100 per second)
T = min(len(im), mf.shape[1] // 4) - 5
iv = torch.from_numpy(im).permute(3, 0, 1, 2)[None]   # 1 x 3 x T x 224 x 224
cc = torch.from_numpy(mf.astype(np.float32))[None, None]
lf, af = [], []
with torch.no_grad():
    for i in range(0, T, 20):
        js = range(i, min(T, i + 20))
        lf.append(net.lip(torch.cat([iv[:, :, j:j + 5] for j in js])))
        af.append(net.aud(torch.cat([cc[:, :, :, j * 4:j * 4 + 20] for j in js])))
lf, af = torch.cat(lf), torch.cat(af)
V = 15
afp = torch.nn.functional.pad(af, (0, 0, V, V))
d = torch.stack([torch.nn.functional.pairwise_distance(lf[[i]].repeat(2 * V + 1, 1), afp[i:i + 2 * V + 1]) for i in range(T)])
def report(sel, label):
    md = d[sel].mean(0)
    mn, mi = torch.min(md, 0)
    off = V - int(mi)
    conf = float(torch.median(md) - mn)
    i = int(mi)
    frac = 0.0
    if 0 < i < len(md) - 1:
        y0, y1, y2 = float(md[i - 1]), float(md[i]), float(md[i + 1])
        frac = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2)
    print(f"{label}: refined {(V - i - frac) * 40:+.0f} ms")
    print(f"{label}: lips later than sound by {off * 40:+d} ms ({off:+d} frames at 25 fps), confidence {conf:.2f}")
report(slice(None), "whole clip")
import os
for rng in [r for r in os.environ.get("RANGES", "").split(";") if r]:     # "0-0.8,2.7-3.95": pooled windows
    sel = np.zeros(T, bool)
    for part in rng.split(","):
        a_, b_ = (float(x) for x in part.split("-"))
        sel[int(a_ * 25):min(T, int(b_ * 25))] = True
    report(torch.from_numpy(sel), f"lines {rng}")
if win:
    n = int(win * 25)
    for s0 in range(0, T - n // 2, n):
        report(slice(s0, min(T, s0 + n)), f"  {s0 / 25:5.1f}-{min(T, s0 + n) / 25:5.1f}s")
