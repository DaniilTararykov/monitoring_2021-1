"""Plan versions of the "love me" reel: which pass of which take plays each segment, and the exact cut frames.

Every look change (A<->B) is cut on his hand swiped over the lens: the early take's most-covered frame is the last
frame before the cut and the late take's most-covered frame is the first after it. Frames are measured on the very
same decode the renderer uses (same seek point, same filters), so the frame picked here is the frame shown there.

usage: python plan_love_me.py <passes.json> <swA.json,...> <swB.json,...> <src_dir> <out_prefix> <n_versions>
       <seg_model> <styles.json>
writes <out_prefix>-<i>.json edit lists for love_me_reel.py
"""
import json
import subprocess
import sys

import numpy as np

PASSES, SWA, SWB, SRC, OUTP, NV, SEGM, STYLES = sys.argv[1:9]
NV = int(NV)
FPS = 30
P = json.load(open(PASSES))
A, B = {}, {}
for f in SWA.split(","):
    A.update(json.load(open(f)))
for f in SWB.split(","):
    B.update(json.load(open(f)))
STY = json.load(open(STYLES))

LOOKS = ["A", "B", "A", "B", "A", "B", "A", "B"]
TARGET = [0.70, 3.00, 3.90, 6.30, 7.07, 9.25, 14.62]          # where he swipes between looks (song time)
# where the cuts land: the song's eighth-note grid (157 bpm) on the words the looks change on:
# "love" (to B) at 0.767, 3.900, 6.967, 14.733 and "she say" (to A) at 2.733, 6.233, 9.133
ON_BEAT = [[0.767], [2.733], [3.900], [6.233], [6.967, 7.167], [9.133, 9.333], [14.733]]   # allowed cut points
import os
BAN = set(x for x in os.environ.get("BAN", "").split(",") if x)     # "segment_index:take@pass"
REUSE = float(os.environ.get("REUSE", "0.6"))
CLEAN = os.environ.get("CLEAN") == "1"
GLASS = float(os.environ.get("GLASS", "0"))
LIP = {x.split("=")[0]: float(x.split("=")[1]) for x in os.environ.get("LIP", "").split(",") if x}   # take@pass=s
FORCE = {int(x.split("=")[0]): x.split("=")[1].split("|") for x in os.environ.get("FORCE", "").split(";") if x}
EXTRA = {int(x.split("=")[0]): x.split("=")[1].split("|") for x in os.environ.get("EXTRA", "").split(";") if x}
ONLY = set(int(x) for x in os.environ.get("ONLY", "").split(",") if x)
WIN = {"A": ["0.7", "3.0", "3.9", "6.25", "7.0", "9.2", "14.5"], "B": ["0.7", "3.0", "3.9", "6.25", "7.1", "9.2", "14.65"]}
CHORUS_CUTS = [17.53, 18.43]                                     # hard cuts inside the last chorus, as the reference
END = 30.0


def rough_peak(d, key, tg):
    if key not in d:
        return None
    v = np.array(d[key])
    w = float(key.split("@")[2])
    t = w - 0.9 + np.arange(len(v)) / 30
    sel = np.abs(t - tg) <= 0.3
    if not sel.any():
        return None
    j = int(np.argmax(np.where(sel, v, -1)))
    return t[j], float(v[j])


def cut_score(e, l, i, elook):
    de, dl = (A, B) if elook == "A" else (B, A)
    we = WIN[elook][i]
    wl = WIN["B" if elook == "A" else "A"][i]
    pe, pl = rough_peak(de, f"{e}@{we}", TARGET[i]), rough_peak(dl, f"{l}@{wl}", TARGET[i])
    if pe is None or pl is None:
        return -9
    if CLEAN:
        # as the reference: his hand covers the lens on the last frame before the cut, and the take after the cut
        # starts on a clean frame (its own swipe already over), so two different hands never meet
        lv = np.array(dl.get(f"{l}@{wl}", []))
        if not len(lv):
            return -9
        lt = float(wl) - 0.9 + np.arange(len(lv)) / 30
        best = -9
        for beat in ON_BEAT[i]:
            fast_e = pe[0] - (beat - 1 / 30)
            if fast_e < -1 / 30 or fast_e > 0.2:
                continue
            # the late take may start up to 0.17 s into itself, on its first clean frame after its own swipe
            ok_t = [t for t in lt if beat - 0.02 <= t <= beat + 0.17
                    and lv[(lt >= t) & (lt <= t + 0.25)].max() < 0.15]
            if not ok_t:
                continue
            best = max(best, pe[1] - 0.5 * max(0, fast_e) - 1.5 * (ok_t[0] - beat))
        if l.split("@")[0] in ("90", "91"):        # the takes in glasses: he wants them to show up now and then
            best += GLASS
        return best
    # the cut sits on the beat; his swipes may be pulled onto it only by speeding the take up (a slowed take shows)
    best = -9
    for beat in ON_BEAT[i]:
        fast_e = pe[0] - (beat - 1 / 30)             # > 0: early take runs ahead into the cut (speed-up)
        fast_l = beat - pl[0]                        # > 0: late take catches up after the cut (speed-up)
        slow = max(0, -fast_e - 1 / 30) + max(0, -fast_l - 1 / 30)
        fast = max(0, fast_e) + max(0, fast_l)
        best = max(best, min(pe[1], pl[1]) - 0.8 * fast - 6.0 * slow - (2 if fast_e > 0.22 or fast_l > 0.22 else 0))
    return best


full = lambda n: [f"{n}@{st}" for st, dur, sc in P[n] if dur > 20]
AP = [p for n in map(str, range(81, 90)) for p in full(n)]
BP = [p for n in map(str, range(90, 94)) for p in full(n)]


def best_plan(used):
    cand = [AP if s == "A" else BP for s in LOOKS]
    best = {p: (-REUSE * used.get(p, 0), [p]) for p in cand[0] if f"0:{p}" not in BAN}
    for i in range(1, len(LOOKS)):
        nb = {}
        for l in cand[i]:
            opts = [(sc + cut_score(e, l, i - 1, LOOKS[i - 1]) - REUSE * used.get(l, 0), path + [l])
                    for e, (sc, path) in best.items() if l not in path and f"{i}:{l}" not in BAN]
            if opts:
                nb[l] = max(opts)
        best = nb
    return max(best.values())


def frames(take, s0, n):
    """the renderer's decode (same seek, same scaling and fps), shrunk afterwards for analysis"""
    W, H = 192, 108
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, s0):.3f}", "-i", f"{SRC}/IMG_46{take}.MOV",
                          "-vf", "scale=1920:1080:flags=lanczos,fps=30,scale=192:108", "-frames:v", str(n),
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)


def coverage(F):
    ref = np.median(F, 0)
    diff = (np.abs(F - ref).max(3) > 45).mean((1, 2))
    r, g, b = F[..., 0], F[..., 1], F[..., 2]
    skin = ((r > 150) & (r > g) & (r - b > 35)).mean((1, 2))
    return np.maximum(diff, skin)


def take_time(s, t):
    sh = s.get("shift", 0.0)
    lip = s.get("lip", 0.0)
    if "ease_to" in s:
        sh *= float(np.clip((s["ease_to"] - t) / (s["ease_to"] - s["t0"]), 0, 1))
    return s["pass"] + t + sh + lip


def seg_s0(s):
    return s.get("s0", take_time(s, s["t0"]) - 0.5)


def build(path, extra_b):
    # walk the cuts in order; each late segment gets its explicit s0 and shift before it is analysed as "early"
    segs = []
    t0, pend = 0.0, {}
    for i, p in enumerate(path):
        n, st = p.split("@")
        s = {"t0": t0, "t1": END, "take": f"IMG_46{n}", "pass": float(st), "look": LOOKS[i]}
        if CLEAN and i == 0 and LIP.get(p):
            s["lip"] = LIP[p]
        s.update(pend)
        segs.append(s)
        if i == len(path) - 1:
            break
        s0e = seg_s0(s)
        n_e = int((TARGET[i] + 0.4 - s["t0"] + 0.5) * FPS) + 2
        ce = coverage(frames(n, s0e, n_e))
        idx = lambda k: int(np.floor((take_time(s, k / FPS) - s0e) * FPS + 0.5 + 1e-4))
        ks = [k for k in range(int(round((TARGET[i] - 0.3) * FPS)), int(round((TARGET[i] + 0.3) * FPS)))
              if 0 <= idx(k) < len(ce)]
        ln, lst = path[i + 1].split("@")
        s0l = float(lst) + TARGET[i] - 0.6
        cl = coverage(frames(ln, s0l, 36))
        if CLEAN:
            options = []
            for beat in ON_BEAT[i]:
                kc = int(round(beat * FPS))
                ks2 = [k for k in range(kc - 2, kc + 6) if 0 <= idx(k) < len(ce)]
                if not ks2:
                    continue
                ke = max(ks2, key=lambda k: ce[idx(k)])
                lip = LIP.get(path[i + 1], 0.0)
                j0 = int(np.floor((float(lst) + kc / FPS + lip - s0l) * FPS + 0.5 + 1e-4))
                js = [j for j in range(j0, j0 + 6) if j + 8 <= len(cl) and cl[j:j + 8].max() < 0.15]
                jl = js[0] if js else j0 + 5
                dirty = float(cl[jl:jl + 8].max())
                options.append((ce[idx(ke)] - 2 * max(0, dirty - 0.15) - 1.5 * (jl - j0) / FPS, kc, ke, dirty, jl - j0))
            _, kc, ke, dirty, ahead = max(options)
            tc = (kc - 0.5) / FPS
            s["t1"] = tc
            if ke != kc - 1:
                s["end_shift"] = round((ke - (kc - 1)) / FPS, 4)
                s["ease_from"] = round(tc - 0.4, 4)
            print(f"  cut {i + 1} on the beat {kc / FPS:6.3f}s  {p} hand {ce[idx(ke)]:.2f} (moved {(kc - 1 - ke) * 1000 / FPS:+.0f} ms)"
                  f" -> {path[i + 1]} starts {ahead * 1000 / FPS:.0f} ms in, on a clean frame (hand {dirty:.2f})")
            t0, pend = tc, {"s0": round(s0l, 4), "lip": LIP.get(path[i + 1], 0.0)}
            if ahead:                          # played back to exact sync over 1.2 s (at most ~14% slower)
                pend.update(shift=round(ahead / FPS, 4), ease_to=round(tc + 1.2, 4))
            continue
        options = []
        for beat in ON_BEAT[i]:
            kc = int(round(beat * FPS))
            # only speed-ups (at most 1 frame of slow motion): his peak at or after the frame before the cut
            ks2 = [k for k in range(kc - 2, kc + 6) if 0 <= idx(k) < len(ce)]
            if not ks2:
                continue
            ke = max(ks2, key=lambda k: ce[idx(k)])
            at_cut = float(lst) + kc / FPS - s0l      # late take's own time at the cut, in frames from s0l
            ok = [j for j in range(len(cl)) if at_cut * FPS - 6 <= j <= at_cut * FPS + 1]
            jl = max(ok, key=lambda j: cl[j])
            options.append((min(ce[idx(ke)], cl[jl]), kc, ke, jl))
        _, kc, ke, jl = max(options)
        tc = (kc - 0.5) / FPS
        s["t1"] = tc
        if ke != kc - 1:                    # move his swipe onto the beat: the take eases in over the last 0.4 s
            s["end_shift"] = round((ke - (kc - 1)) / FPS, 4)
            s["ease_from"] = round(tc - 0.4, 4)
        sh = s0l + jl / FPS - float(lst) - kc / FPS
        print(f"  cut {i + 1} on the beat {kc / FPS:6.3f}s  {p} hand {ce[idx(ke)]:.2f} (moved {(kc - 1 - ke) * 1000 / FPS:+.0f} ms)"
              f" -> {path[i + 1]} hand {cl[jl]:.2f} (moved {sh * 1000:+.0f} ms)")
        t0, pend = tc, {"s0": round(s0l, 4), "shift": round(sh, 4), "ease_to": round(tc + 0.4, 4)}
    # hard cuts inside the last chorus
    last = segs[-1]
    for c, p in zip(CHORUS_CUTS, extra_b):
        n, st = p.split("@")
        last["t1"] = c
        last = {"t0": c, "t1": END, "take": f"IMG_46{n}", "pass": float(st), "look": "B"}
        segs.append(last)
    return segs


def lyrics(segs):
    cuts = [s["t0"] for s in segs[1:8]]
    a = [(0.0, cuts[0]), (cuts[1], cuts[2]), (cuts[3], cuts[4]), (cuts[5], cuts[6])]
    caps = [{"t0": a[0][0], "t1": a[0][1], "left": "she say", "right": "do you"},
            {"t0": a[1][0], "t1": a[1][1], "left": "she say", "right": "do you"},
            {"t0": a[2][0], "t1": a[2][1], "left": "she say", "right": "do you"},
            {"t0": a[3][0], "t1": 9.80, "left": "she say", "right": "do you"},
            {"t0": 9.80, "t1": 10.40, "left": "do you", "right": "love me?"},
            {"t0": 10.40, "t1": 11.97, "left": "I tell her", "right": "only partly"},
            {"t0": 11.97, "t1": 13.40, "left": "I only love", "right": "my bed"},
            {"t0": 13.40, "t1": a[3][1], "left": "and my mama", "right": "I'm sorry"}]
    b = [(cuts[0], cuts[1]), (cuts[2], cuts[3]), (cuts[4], cuts[5])]
    tit = [{"t0": x, "t1": y, "width": 0.66, "yc": 0.56} for x, y in b]
    c7 = cuts[6]
    for x, y, w, yc in ((c7, 16.30, 0.62, 0.57), (16.30, 17.53, 0.78, 0.57), (17.53, 18.43, 0.88, 0.58),
                        (18.43, 19.20, 0.94, 0.58), (19.20, END, 1.00, 0.59)):
        tit.append({"t0": x, "t1": y, "width": w, "yc": yc})
    return caps, tit


used = {}
plans = []
for v in range(NV):
    sc, path = best_plan(used)
    if FORCE.get(v + 1):                       # a hand-picked path for this version: "take@pass|take@pass|..."
        path = FORCE[v + 1]
    for p in path:
        used[p] = used.get(p, 0) + 1
    rest = [p for p in BP if p not in path and used.get(p, 0) == 0 and f"x:{p}" not in BAN]
    rest.sort(key=lambda p: -dict((f"{n}@{st}", sc_) for n in map(str, range(90, 94)) for st, d, sc_ in P[n])[p])
    extra = EXTRA.get(v + 1, rest[:2])
    for p in extra:
        used[p] = used.get(p, 0) + 1
    print(f"version {v + 1}: score {sc:.2f}  " + " | ".join(path) + "  chorus extra: " + ", ".join(extra))
    segs = build(path, extra)
    caps, tit = lyrics(segs)
    st = STY[v % len(STY)]
    edit = {"src_dir": SRC, "seg_model": SEGM, "segments": segs, "captions": caps, "titles": tit,
            "style": st.get("style", {}), "grade": st.get("grade", {}), "name": st.get("name", ""),
            "title_pos": st.get("title_pos", "center")}
    if "title_scale" in st:
        for t in edit["titles"]:
            t["width"] = round(t["width"] * st["title_scale"], 3)
    if "title_dy" in st:
        for t in edit["titles"]:
            t["yc"] = round(t["yc"] + st["title_dy"], 3)
    if not ONLY or v + 1 in ONLY:
        json.dump(edit, open(f"{OUTP}-{v + 1}.json", "w"), indent=1)
