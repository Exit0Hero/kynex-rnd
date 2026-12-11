"""Markdown tables from results/summary.json, per_clip.csv, speed.json and repeatability check -> results/tables.md"""
import json, os, glob, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from common import load_out
S = json.load(open("D:/dev/posebench/results/summary.json")); A = S["per_view"]; CV = S["crossview_range_minus_side"]
models = list(A.keys()); L = []
def tbl(title, cols, fmt, views=("all",)):
    L.append(f"\n### {title}\n")
    for v in views:
        if len(views) > 1: L.append(f"\n**{v}**\n")
        L.append("| model | " + " | ".join(c[1] for c in cols) + " |"); L.append("|---" * (len(cols) + 1) + "|")
        for m in models:
            L.append(f"| {m} | " + " | ".join(fmt.get(c[0], "{:.3g}").format(A[m][v][c[0]]) for c in cols) + " |")
pct = "{:.1%}"
tbl("Availability (fraction of ALL frames; misses in denominator)", [("avail_pose","pose returned"),("avail_lower6","all 6 hip/knee/ankle >= thr"),("avail_near3","near-side hip/knee/ankle >= thr"),("avail_common12","all 12 common >= thr")],
    {"avail_pose": pct, "avail_lower6": pct, "avail_near3": pct, "avail_common12": pct}, ("front","diagonal","side","all"))
tbl("Primary: still-segment jitter (per-mille of body length, per-frame noise sigma; lower = steadier, NOT more accurate)",
    [("jitter_still_med","common12 median"),("jitter_still_rms","common12 RMS"),("jitter_still_lower","hips/knees/ankles"),("jitter_still_upper","shoulders/elbows/wrists"),("bone_cv_still","bone-length CV (still)"),("accel_clip_med","whole-clip accel median")],
    {}, ("front","diagonal","side","all"))
L.append("\n### Primary-metric difference vs reference (mp_full harness), mean over subjects with 95% subject-bootstrap CI (n=6 subjects; exploratory)\n")
L.append("| model | front | diagonal | side | all |"); L.append("|---|---|---|---|---|")
for m in models:
    if "jitter_diff_vs_ref_ci" in A[m]:
        d = A[m]["jitter_diff_vs_ref_ci"]; L.append(f"| {m} | " + " | ".join("{:+.2f} [{:+.2f}, {:+.2f}]".format(*d[v]) for v in ("front","diagonal","side","all")) + " |")
tbl("Knee angle, side view (2D interior angle, image plane; near leg = higher reference visibility)",
    [("knee_near_stand","near stand deg"),("knee_far_stand","far stand deg"),("knee_near_range","near range deg"),("knee_near_noise","near noise deg/frame"),("knee_far_noise","far noise deg/frame"),
     ("conf_near_knee_ankle","near conf"),("conf_far_knee_ankle","far conf"),("jitter_still_nearknee_ankle","near knee+ankle jitter"),("jitter_still_farknee_ankle","far knee+ankle jitter")], {}, ("side",))
tbl("Anatomical consistency, whole clip (proposed today; exploratory). Side view: near-leg 2D thigh+shank length CV (leg stays near the image plane). Front view: |log L/R bone-length ratio| and its SD over time. All views: 3D world bone CV (MediaPipe only; others n/a)",
    [("bone_cv_clip_nearleg2d","near-leg 2D bone CV"),("lr_bone_logratio_abs","|log L/R ratio| median"),("lr_bone_logratio_sd","log L/R ratio SD"),("bone_cv_clip_world3d","3D world bone CV")], {}, ("front","side","all"))
tbl("Left/right", [("lr_swaps_per1000","L/R swaps per 1000 frames"),("knee_LR_range_asym","|L-R| knee range deg")], {}, ("front","diagonal","side","all"))
L.append("\n### Cross-view knee range (mean of both legs) minus side-view range, per subject: mean signed / mean absolute (deg). Separate unsynchronised performances: proxy only.\n")
L.append("| model | front-side signed | front-side abs | diag-side signed | diag-side abs |"); L.append("|---|---|---|---|---|")
for m in models:
    f, d = CV[m]["front"], CV[m]["diagonal"]
    L.append(f"| {m} | {f[0]:+.1f} | {f[1]:.1f} | {d[0]:+.1f} | {d[1]:.1f} |")
# repeatability
L.append("\n### Repeatability (C6): max |difference| between run 1 and run 2 on 3 clips (normalised coords / score)\n")
L.append("| model | frames compared | max abs xy diff | max abs score diff | pose-present mismatches |"); L.append("|---|---|---|---|---|")
for d in sorted(glob.glob("D:/dev/posebench/out/*_rep2")):
    m = os.path.basename(d)[:-5]; n = 0; mx = 0.0; ms = 0.0; mism = 0
    for f in glob.glob(d + "/*.json"):
        c = os.path.basename(f)[:-5]; a = load_out(m, c)["frames"]; b = load_out(m + "_rep2", c)["frames"]
        for x, y in zip(a, b):
            n += 1
            if (x["kp"] is None) != (y["kp"] is None): mism += 1; continue
            if x["kp"] is None: continue
            X, Y = np.array(x["kp"]), np.array(y["kp"]); mx = max(mx, float(np.abs(X[:, :2]-Y[:, :2]).max())); ms = max(ms, float(np.abs(X[:, 2]-Y[:, 2]).max()))
    L.append(f"| {m} | {n} | {mx:.4g} | {ms:.4g} | {mism} |")
if os.path.exists("D:/dev/posebench/results/speed.json"):
    L.append("\n### Speed (desktop CPU, onnxruntime 1.32 / mediapipe python XNNPACK; RELATIVE ONLY, not phone latency)\n")
    L.append("| model | threads | ms median | ms p95 | file MB | RSS delta MB |"); L.append("|---|---|---|---|---|---|")
    for r in json.load(open("D:/dev/posebench/results/speed.json")):
        if "model" in r: L.append(f"| {r['model']} | {r['threads']} | {r['ms_med']:.1f} | {r['ms_p95']:.1f} | {r['size_mb']:.1f} | {r['rss_delta_mb']:.0f} |")
open("D:/dev/posebench/results/tables.md", "w").write("\n".join(L) + "\n"); print("\n".join(L))

# ---- added day 1b: per-segment anatomical consistency + in-run timing (appended; rewrites tables.md)
L2 = []
def tbl2(title, cols, views=("all",)):
    L2.append(f"\n### {title}\n")
    for v in views:
        if len(views) > 1: L2.append(f"\n**{v}**\n")
        L2.append("| model | " + " | ".join(c[1] for c in cols) + " |"); L2.append("|---" * (len(cols) + 1) + "|")
        for m in models:
            L2.append(f"| {m} | " + " | ".join("{:.3g}".format(A[m][v][c[0]]) for c in cols) + " |")
segs = ["upperarm", "forearm", "thigh", "shin"]
tbl2("Bone-length CV, 2D pixel space, STILL windows (mean of L/R, mean over windows)", [(f"cv2d_{s}_still", s) for s in segs] + [("cv2d_all_still", "mean of 4")], ("all", "front", "side"))
tbl2("Bone-length CV, 2D pixel space, MOVING frames", [(f"cv2d_{s}_move", s) for s in segs] + [("cv2d_all_move", "mean of 4")], ("all", "front", "side"))
tbl2("Bone-length CV, 3D world (MediaPipe only), still / moving", [("cv3d_all_still", "still mean4"), ("cv3d_all_move", "moving mean4")] + [(f"cv3d_{s}_move", s + " moving") for s in segs])
tbl2("L/R log-ratio SD (lower = more stable symmetry), 2D, still / moving", [(f"lrsd2d_{s}_move", s + " moving") for s in segs] + [("lrsd2d_all_still", "mean4 still"), ("lrsd2d_all_move", "mean4 moving")], ("all", "front", "side"))
tbl2("In-run inference ms/frame (measured while several model processes shared the CPU: NOT clean timing)", [("ms_med_inrun", "median ms"), ("ms_p95_inrun", "p95 ms")])
open("D:/dev/posebench/results/tables.md", "a").write("\n".join(L2) + "\n"); print("\n".join(L2))
