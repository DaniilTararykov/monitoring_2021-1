# Short party edit from phone clips: one continuous original sound bed (one clip), picture cut on its beats.
# Cells: full frame, side-by-side panels (triptych / split) or stacked panels, each a cover-crop with a chosen centre.
import sys, json, subprocess, os, numpy as np, librosa
SRC, OUT, NAME = sys.argv[1:4]
PLAN = json.load(open(sys.argv[4]))
W, H = PLAN["size"]; FPS = 30; GAP = PLAN.get("gap", 8)
bed = PLAN["bed"]                                   # clip whose original sound runs under everything
y, sr = librosa.load(f"{SRC}/a_{bed}.wav", sr=16000)
_, beats = librosa.beat.beat_track(y=y, sr=sr); bt = librosa.frames_to_time(beats, sr=sr)
b0 = bt[0]
work = f"{OUT}/{NAME}_parts"; os.makedirs(work, exist_ok=True)
SIZE = {}
def dims(c):
    if c not in SIZE:
        SIZE[c] = tuple(int(v) for v in subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f"{SRC}/p_{c}.mp4"]).decode().split(","))
    return SIZE[c]
def cover(c, w, h, cx, cy, zoom=1.0):
    sw, sh = dims(c); s = max(w / sw, h / sh) * zoom
    nw, nh = int(round(sw * s / 2) * 2), int(round(sh * s / 2) * 2)
    x = int(min(max(cx * nw - w / 2, 0), nw - w)); yy = int(min(max(cy * nh - h / 2, 0), nh - h))
    return f"scale={nw}:{nh},crop={w}:{h}:{x}:{yy},setsar=1"
k = 0; parts = []
for i, seg in enumerate(PLAN["segs"]):
    t0, t1 = bt[k] - b0, bt[k + seg["beats"]] - b0; k += seg["beats"]
    n = int(round(t1 * FPS)) - int(round(t0 * FPS)); dur = n / FPS
    cells = seg["cells"]; lay = seg.get("layout", "full")
    inputs, fl = [], []
    if lay == "full":
        cw, chh = [W], [H]
    elif lay == "row":
        m = len(cells); w = (W - GAP * (m - 1)) // m; cw = [w] * m; cw[-1] = W - GAP * (m - 1) - w * (m - 1); chh = [H] * m
    else:  # col
        m = len(cells); h = (H - GAP * (m - 1)) // m; chh = [h] * m; chh[-1] = H - GAP * (m - 1) - h * (m - 1); cw = [W] * m
    for j, c in enumerate(cells):
        inputs += ["-ss", f"{c['t']:.3f}", "-t", f"{dur + 0.2:.3f}", "-i", f"{SRC}/p_{c['src']}.mp4"]
        fl.append(f"[{j}:v]{cover(c['src'], cw[j], chh[j], c.get('cx', .5), c.get('cy', .5), c.get('zoom', 1.0))}{(',' + c['eq']) if c.get('eq') else ''},fps={FPS}[v{j}]")
    if lay == "full": fl.append("[v0]null[o]")
    else:
        pads = []
        for j in range(len(cells)):
            if j < len(cells) - 1:
                pd = f"pad={cw[j]+GAP}:{chh[j]}:0:0:black" if lay == "row" else f"pad={cw[j]}:{chh[j]+GAP}:0:0:black"
                fl.append(f"[v{j}]{pd}[p{j}]"); pads.append(f"[p{j}]")
            else: pads.append(f"[v{j}]")
        fl.append("".join(pads) + ("hstack" if lay == "row" else "vstack") + f"=inputs={len(cells)}[o]")
    out = f"{work}/{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[o]", "-frames:v", str(n),
                    "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", "-an", out], check=True)
    parts.append(out)
total = int(round((bt[k] - b0) * FPS)) / FPS
open(f"{work}/list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
final = f"{OUT}/{NAME}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt",
                "-ss", f"{b0:.3f}", "-t", f"{total:.3f}", "-i", f"{SRC}/{bed}.MOV",
                "-map", "0:v", "-map", "1:a:0", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p",
                "-af", f"afade=t=in:d=0.04,afade=t=out:st={total-0.06:.3f}:d=0.06", "-c:a", "aac", "-b:a", "256k",
                "-r", str(FPS), "-t", f"{total:.3f}", "-movflags", "+faststart", final], check=True)
print(NAME, "beats", k, "duration", round(total, 2))
