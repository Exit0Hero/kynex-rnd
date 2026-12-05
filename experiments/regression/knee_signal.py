"""Side-view knee angle (hip-knee-ankle) of the near leg: 3D world vs image plane, across pose models.
Cycles (stand -> bottom -> stand) are found on the median image-plane signal across models; for each cycle
the standing (max) and bottom (min) angle per model/plane is printed with the spread across models.
   python knee_signal.py <log1.json> <log2.json> ...      (kynex-replay-v1, uncompressed or .gz)
Tracking/measurement behaviour only, NOT clinical accuracy."""
import gzip, json, math, sys
import numpy as np

def load(p):
    return json.load(gzip.open(p, "rt") if p.endswith(".gz") else open(p))

def ang(a, b, c):
    u, w = np.subtract(a, b), np.subtract(c, b)
    return math.degrees(math.acos(max(-1, min(1, float(np.dot(u, w) / (np.linalg.norm(u) * np.linalg.norm(w)))))))

L = {"left": (23, 25, 27), "right": (24, 26, 28)}
logs = [load(p) for p in sys.argv[1:]]
names = [p.split("/")[-1].split("\\")[-1].replace(".json", "").replace(".gz", "") for p in sys.argv[1:]]
# near side = higher mean visibility of hip/knee/ankle over the first log
vis = {s: np.mean([np.mean([f["poses"][0]["i"][j][3] for j in L[s]]) for f in logs[0]["frames"] if f["poses"]]) for s in L}
side = max(vis, key=vis.get)
print(f"near side: {side} (mean vis left {vis['left']:.2f}, right {vis['right']:.2f})")
ts = sorted({f["t"] for f in logs[0]["frames"]})
sig = {}
for n, lg in zip(names, logs):
    a = lg["aspect"]; d3, d2 = {}, {}
    for f in lg["frames"]:
        if not f["poses"]: continue
        i, w = f["poses"][0]["i"], f["poses"][0]["w"]
        h, k, an = L[side]
        d3[f["t"]] = ang(w[h], w[k], w[an])
        d2[f["t"]] = ang([i[h][0] * a, i[h][1]], [i[k][0] * a, i[k][1]], [i[an][0] * a, i[an][1]])
    sig[n] = (d3, d2)
med = np.array([np.median([sig[n][1].get(t, np.nan) for n in names]) for t in ts])
# smooth 5 frames, find troughs below 130 separated by rises above 160
sm = np.convolve(np.nan_to_num(med, nan=180), np.ones(5) / 5, mode="same")
cycles, i = [], 0
while i < len(ts):
    if sm[i] < 130:
        j = i
        while j < len(ts) and sm[j] < 160: j += 1
        k0 = max(0, i - 45); seg = range(i, j)
        cycles.append((ts[i], ts[min(j, len(ts) - 1)], list(seg)))
        i = j + 1
    else: i += 1
print(f"{len(cycles)} squat cycles found (image-plane median < 130 deg)")
spread = {"3d_bot": [], "2d_bot": [], "3d_top": [], "2d_top": []}
for c0, c1, seg in cycles:
    row = f"  {c0/1000:5.1f}-{c1/1000:5.1f}s bottom"
    b3 = [min(sig[n][0].get(ts[x], 999) for x in seg) for n in names]
    b2 = [min(sig[n][1].get(ts[x], 999) for x in seg) for n in names]
    spread["3d_bot"].append(max(b3) - min(b3)); spread["2d_bot"].append(max(b2) - min(b2))
    print(row, "3D", " ".join(f"{v:4.0f}" for v in b3), f"(spread {max(b3)-min(b3):3.0f})", "| 2D", " ".join(f"{v:4.0f}" for v in b2), f"(spread {max(b2)-min(b2):3.0f})")
# standing: frames where median 2D > 170
stand = [t for t, v in zip(ts, sm) if v > 170]
for n in names:
    s3 = [sig[n][0][t] for t in stand if t in sig[n][0]]; s2 = [sig[n][1][t] for t in stand if t in sig[n][1]]
    print(f"  standing ({len(stand)} frames) {n:28s} 3D median {np.median(s3):5.1f} p5 {np.percentile(s3,5):5.1f}  <155: {100*np.mean(np.array(s3)<155):4.1f}%  <160: {100*np.mean(np.array(s3)<160):4.1f}% | 2D median {np.median(s2):5.1f} p5 {np.percentile(s2,5):5.1f}  <155: {100*np.mean(np.array(s2)<155):4.1f}%  <160: {100*np.mean(np.array(s2)<160):4.1f}%")
print(f"mean bottom spread across models: 3D {np.mean(spread['3d_bot']):.1f} deg, 2D {np.mean(spread['2d_bot']):.1f} deg")
