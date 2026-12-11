"""posebench metrics (no ground truth: consistency & performance only).
Reads out/<model>/<clip>.json + stills.json, writes results/*.csv and results/summary.json."""
import sys, os, json, glob
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from common import clip_list, load_out, LAYOUTS, W, H, OUT_DIR

REF = os.environ.get("POSEBENCH_REF", "mp_full")   # reference = the MediaPipe variant the engine uses, run through this same harness (C5)
THR = {"mp": 0.5, "movenet": 0.3, "rtmpose": 0.3, "rtmo": 0.3}   # each family's usual keypoint threshold
COMMON = ["l_shoulder","r_shoulder","l_elbow","r_elbow","l_wrist","r_wrist","l_hip","r_hip","l_knee","r_knee","l_ankle","r_ankle"]
LOWER = ["l_hip","r_hip","l_knee","r_knee","l_ankle","r_ankle"]

def thr_for(model):
    for k, v in THR.items():
        if model.startswith(k): return v
    return 0.5

def to_arrays(doc):
    """-> P [T,12,2] pixels (nan if no pose), S [T,12] scores (0 if no pose), present [T]"""
    names = doc["kp_names"]; idx = [names.index(n) for n in COMMON]
    T = len(doc["frames"]); P = np.full((T, 12, 2), np.nan); S = np.zeros((T, 12)); pres = np.zeros(T, bool)
    for t, f in enumerate(doc["frames"]):
        if f.get("kp") is None: continue
        k = np.asarray(f["kp"], float)[idx]; P[t] = k[:, :2] * [W, H]; S[t] = k[:, 2]; pres[t] = True
    return P, S, pres

J = {n: i for i, n in enumerate(COMMON)}

def angle(P, a, b, c):
    v1 = P[:, J[a]] - P[:, J[b]]; v2 = P[:, J[c]] - P[:, J[b]]
    cos = np.sum(v1*v2, 1) / (np.linalg.norm(v1, axis=1)*np.linalg.norm(v2, axis=1) + 1e-9)
    return np.degrees(np.arccos(np.clip(cos, -1, 1)))

def body_len(P):
    sh = (P[:, J["l_shoulder"]] + P[:, J["r_shoulder"]]) / 2; an = (P[:, J["l_ankle"]] + P[:, J["r_ankle"]]) / 2
    return float(np.nanmedian(np.linalg.norm(sh - an, axis=1)))

def second_diff_norm(X):
    """X [T,...,2] -> ||x[t+1]-2x[t]+x[t-1]|| [T-2,...]; nan where any of the triplet missing."""
    a = X[2:] - 2*X[1:-1] + X[:-2]
    return np.linalg.norm(a, axis=-1)

def lr_swaps(P, l, r, min_sep_frac, L):
    """count frames where swapping L/R explains the step better than keeping identity (both joints, separated)."""
    A, B = P[:, J[l]], P[:, J[r]]; n = 0
    for t in range(1, len(P)):
        if np.isnan(A[t]).any() or np.isnan(A[t-1]).any(): continue
        keep = np.linalg.norm(A[t]-A[t-1]) + np.linalg.norm(B[t]-B[t-1])
        swap = np.linalg.norm(A[t]-B[t-1]) + np.linalg.norm(B[t]-A[t-1])
        sep = np.linalg.norm(A[t-1]-B[t-1])
        if sep > min_sep_frac * L and swap < 0.5 * keep: n += 1
    return n

SEGS = {"upperarm": ("shoulder", "elbow"), "forearm": ("elbow", "wrist"), "thigh": ("hip", "knee"), "shin": ("knee", "ankle")}

def _cv(x):
    x = x[~np.isnan(x)]
    return float(np.std(x) / (np.mean(x) + 1e-9)) if len(x) >= 5 else np.nan

def _nm(v):
    return float(np.nanmean(v)) if len(v) and not np.all(np.isnan(v)) else np.nan

def add_consistency(m, P, doc, still):
    """Anatomical consistency (added day 1b, exploratory): per-clip coefficient of variation (std/mean) of upper-arm, forearm,
    thigh and shin length (mean of left and right), on still-window frames (CV within each window, mean over windows) and on
    moving frames (all frames outside still windows). Left/right ratio stability = SD over frames of log(L/R length), per
    segment. 2d = pixel space (view foreshortening affects every model alike); 3d = MediaPipe world coords only (others NaN).
    Frames without a pose are excluded (availability is reported separately); no confidence gating (low-confidence guesses count)."""
    T = len(P); smask = np.zeros(T, bool)
    for w in still: smask[w["start"]:w["end"]] = True
    mmask = ~smask
    names = doc["kp_names"]; wl = [f.get("w") for f in doc["frames"]]
    Wd = np.array([w if w is not None else [[np.nan]*3]*len(names) for w in wl], float) if any(w is not None for w in wl) else None
    for space, X, gi in [("2d", P, lambda n: J[n]), ("3d", Wd, lambda n: names.index(n))]:
        A = {k: [] for k in ("cs", "cm", "ls", "lm")}
        for seg, (a, b) in SEGS.items():
            if X is None:
                for k in ("cs", "cm", "ls", "lm"): A[k].append(np.nan)
                m[f"cv{space}_{seg}_still"] = m[f"cv{space}_{seg}_move"] = m[f"lrsd{space}_{seg}_still"] = m[f"lrsd{space}_{seg}_move"] = np.nan
                continue
            ls = {sd: np.linalg.norm(X[:, gi(f"{sd}_{a}")] - X[:, gi(f"{sd}_{b}")], axis=1) for sd in "lr"}
            st = [_nm([_cv(ls[sd][w["start"]:w["end"]]) for w in still]) for sd in "lr"]
            mv = [_cv(ls[sd][mmask]) for sd in "lr"]
            lr = np.log((ls["l"] + 1e-6) / (ls["r"] + 1e-6))
            vs = [np.nanstd(lr[w["start"]:w["end"]]) for w in still if np.sum(~np.isnan(lr[w["start"]:w["end"]])) >= 5]
            m[f"cv{space}_{seg}_still"] = _nm(st); m[f"cv{space}_{seg}_move"] = _nm(mv)
            m[f"lrsd{space}_{seg}_still"] = float(np.mean(vs)) if vs else np.nan
            m[f"lrsd{space}_{seg}_move"] = float(np.nanstd(lr[mmask])) if np.sum(~np.isnan(lr[mmask])) >= 5 else np.nan
            A["cs"].append(m[f"cv{space}_{seg}_still"]); A["cm"].append(m[f"cv{space}_{seg}_move"])
            A["ls"].append(m[f"lrsd{space}_{seg}_still"]); A["lm"].append(m[f"lrsd{space}_{seg}_move"])
        m[f"cv{space}_all_still"] = _nm(A["cs"]); m[f"cv{space}_all_move"] = _nm(A["cm"])
        m[f"lrsd{space}_all_still"] = _nm(A["ls"]); m[f"lrsd{space}_all_move"] = _nm(A["lm"])

def clip_metrics(model, clip, still, Lref, near):
    doc = load_out(model, clip["name"]); P, S, pres = to_arrays(doc); T = len(P); thr = thr_for(model)
    m = {"model": model, "clip": clip["name"], "subject": clip["subj"], "form": clip["form"], "view": clip["view"], "frames": T}
    m["avail_pose"] = pres.mean()
    lo = [J[n] for n in LOWER]
    m["avail_lower6"] = np.mean(pres & (S[:, lo] >= thr).all(1))
    nl = [J[near+"_hip"], J[near+"_knee"], J[near+"_ankle"]]
    m["avail_near3"] = np.mean(pres & (S[:, nl] >= thr).all(1))
    m["avail_common12"] = np.mean(pres & (S >= thr).all(1))
    # ---- primary: still-segment jitter, 12 common joints, normalised by the reference body length (x1000)
    jit = []; jit_joint = {n: [] for n in COMMON}; bone = []
    for w in still:
        seg = P[w["start"]:w["end"]]
        d = second_diff_norm(seg)   # [n-2,12]
        jit.append(d)
        for n in COMMON: jit_joint[n].append(d[:, J[n]])
        for a, b in [("shoulder","elbow"),("elbow","wrist"),("hip","knee"),("knee","ankle")]:
            for s in "lr":
                ln = np.linalg.norm(seg[:, J[f"{s}_{a}"]] - seg[:, J[f"{s}_{b}"]], axis=1)
                if np.sum(~np.isnan(ln)) >= 5: bone.append(np.nanstd(ln) / (np.nanmean(ln) + 1e-9))
    D = np.concatenate(jit) if jit else np.zeros((0, 12))
    m["still_miss_frames"] = int(sum(np.sum(~pres[w["start"]:w["end"]]) for w in still))
    m["jitter_still_med"] = 1000 * np.nanmedian(D) / Lref / np.sqrt(6)
    m["jitter_still_rms"] = 1000 * np.sqrt(np.nanmean(D**2)) / Lref / np.sqrt(6)
    for g, names in [("lower", LOWER), ("upper", COMMON[:6])]:
        m[f"jitter_still_{g}"] = 1000 * np.nanmedian(np.concatenate([np.concatenate(jit_joint[n]) for n in names])) / Lref / np.sqrt(6)
    far = "r" if near == "l" else "l"
    m["jitter_still_nearknee_ankle"] = 1000*np.nanmedian(np.concatenate([np.concatenate(jit_joint[f"{near}_{j}"]) for j in ("knee","ankle")]))/Lref/np.sqrt(6)
    m["jitter_still_farknee_ankle"] = 1000*np.nanmedian(np.concatenate([np.concatenate(jit_joint[f"{far}_{j}"]) for j in ("knee","ankle")]))/Lref/np.sqrt(6)
    m["bone_cv_still"] = float(np.median(bone)) if bone else np.nan
    # whole-clip acceleration residual (smooth squat motion at 15 fps contributes, so secondary)
    m["accel_clip_med"] = 1000 * np.nanmedian(second_diff_norm(P)) / Lref / np.sqrt(6)
    # ---- confidences
    m["conf_near_knee_ankle"] = float(np.mean(S[pres][:, [J[near+"_knee"], J[near+"_ankle"]]])) if pres.any() else np.nan
    m["conf_far_knee_ankle"] = float(np.mean(S[pres][:, [J[far+"_knee"], J[far+"_ankle"]]])) if pres.any() else np.nan
    # ---- knee angles (2D, pixel space)
    for s in "lr":
        a = angle(P, f"{s}_hip", f"{s}_knee", f"{s}_ankle"); v = a[~np.isnan(a)]
        if len(v) < 10:
            m[f"knee_{s}_stand"] = m[f"knee_{s}_range"] = m[f"knee_{s}_noise"] = np.nan; continue
        m[f"knee_{s}_stand"] = float(np.median(np.sort(v)[-max(1, len(v)//10):]))   # most-extended 10% of frames
        m[f"knee_{s}_range"] = float(np.percentile(v, 95) - np.percentile(v, 5))
        m[f"knee_{s}_noise"] = float(np.nanmedian(np.abs(a[2:] - 2*a[1:-1] + a[:-2])) / np.sqrt(6))
    m["near"] = near
    # ---- anatomical consistency over the WHOLE clip (proposed today, exploratory)
    def blen(side, a, b): return np.linalg.norm(P[:, J[f"{side}_{a}"]] - P[:, J[f"{side}_{b}"]], axis=1)
    cvs = []
    for a, b in [("hip","knee"),("knee","ankle")]:
        ln = blen(near, a, b); ln = ln[~np.isnan(ln)]
        if len(ln) > 10: cvs.append(np.std(ln) / np.mean(ln))
    m["bone_cv_clip_nearleg2d"] = float(np.mean(cvs)) if cvs else np.nan   # meaningful in SIDE view (leg in image plane)
    lr = []
    for a, b in [("hip","knee"),("knee","ankle"),("shoulder","elbow"),("elbow","wrist")]:
        r = np.log((blen("l", a, b) + 1e-6) / (blen("r", a, b) + 1e-6)); r = r[~np.isnan(r)]
        if len(r) > 10: lr.append((np.median(np.abs(r)), np.std(r)))
    m["lr_bone_logratio_abs"] = float(np.mean([x[0] for x in lr])) if lr else np.nan  # meaningful in FRONT view
    m["lr_bone_logratio_sd"] = float(np.mean([x[1] for x in lr])) if lr else np.nan
    # 3D (world) bone-length CV over the whole clip: only models with metric 3D output (MediaPipe)
    wl = [f.get("w") for f in doc["frames"]]
    if any(w is not None for w in wl):
        names = doc["kp_names"]; cv3 = []
        Wd = np.array([w if w is not None else [[np.nan]*3]*len(names) for w in wl], float)
        for a, b in [("shoulder","elbow"),("elbow","wrist"),("hip","knee"),("knee","ankle")]:
            for sd in "lr":
                ln = np.linalg.norm(Wd[:, names.index(f"{sd}_{a}")] - Wd[:, names.index(f"{sd}_{b}")], axis=1); ln = ln[~np.isnan(ln)]
                if len(ln) > 10: cv3.append(np.std(ln) / np.mean(ln))
        m["bone_cv_clip_world3d"] = float(np.median(cv3))
    else:
        m["bone_cv_clip_world3d"] = np.nan
    for k in ("stand", "range", "noise"): m[f"knee_near_{k}"] = m[f"knee_{near}_{k}"]; m[f"knee_far_{k}"] = m[f"knee_{far}_{k}"]
    m["knee_LR_range_asym"] = abs(m["knee_l_range"] - m["knee_r_range"])
    m["lr_swaps"] = lr_swaps(P, "l_knee", "r_knee", 0.05, Lref) + lr_swaps(P, "l_ankle", "r_ankle", 0.05, Lref)
    m["lr_swaps_per1000"] = 1000 * m["lr_swaps"] / T
    add_consistency(m, P, doc, still)
    ms = [f.get("ms") for f in doc["frames"] if f.get("ms") is not None]
    m["ms_med_inrun"] = float(np.median(ms)) if ms else np.nan
    m["ms_p95_inrun"] = float(np.percentile(ms, 95)) if ms else np.nan
    return m

def boot_ci(per_subj_diff, n=10000, seed=0):
    rng = np.random.default_rng(seed); x = np.asarray(per_subj_diff)
    b = rng.choice(x, (n, len(x)), replace=True).mean(1)
    return float(x.mean()), float(np.percentile(b, 2.5)), float(np.percentile(b, 97.5))

def main(models):
    stills = {s["name"]: s for s in json.load(open("D:/dev/posebench/stills.json"))}
    rows = []
    for c in clip_list():
        ref = load_out(REF, c["name"]); Pr, Sr, _ = to_arrays(ref); Lref = body_len(Pr)
        near = "l" if Sr[:, [J["l_knee"], J["l_ankle"]]].mean() >= Sr[:, [J["r_knee"], J["r_ankle"]]].mean() else "r"
        for mdl in models:
            if not os.path.exists(f"{OUT_DIR}/{mdl}/{c['name']}.json"): continue
            r = clip_metrics(mdl, c, stills[c["name"]]["still_windows"], Lref, near); r["Lref_px"] = Lref; rows.append(r)
    os.makedirs("D:/dev/posebench/results", exist_ok=True)
    keys = list(rows[0].keys())
    with open("D:/dev/posebench/results/per_clip.csv", "w") as fh:
        fh.write(",".join(keys) + "\n")
        for r in rows: fh.write(",".join(f"{r[k]:.4g}" if isinstance(r[k], float) else str(r[k]) for k in keys) + "\n")
    # ---- aggregates: per model x view group and overall; subject-level means
    agg = {}
    metr = [k for k in keys if k not in ("model","clip","subject","form","view","near","frames")]
    for mdl in models:
        R = [r for r in rows if r["model"] == mdl]
        if not R: continue
        agg[mdl] = {}
        for vg in ["front", "diagonal", "side", "all"]:
            RR = [r for r in R if vg == "all" or r["view"] == vg]
            agg[mdl][vg] = {k: float(np.nanmean([r[k] for r in RR])) for k in metr}
        # subject-bootstrap of the primary-metric difference vs reference
        if mdl != REF:
            out = {}
            for vg in ["front", "diagonal", "side", "all"]:
                d = []
                for s in sorted({r["subject"] for r in R}):
                    a = [r["jitter_still_med"] for r in R if r["subject"] == s and (vg == "all" or r["view"] == vg)]
                    b = [r["jitter_still_med"] for r in rows if r["model"] == REF and r["subject"] == s and (vg == "all" or r["view"] == vg)]
                    if a and b: d.append(np.mean(a) - np.mean(b))
                out[vg] = boot_ci(d)
            agg[mdl]["jitter_diff_vs_ref_ci"] = out
    # cross-view consistency: per subject knee range (mean of both legs) front/diag vs side
    cv = {}
    for mdl in models:
        R = [r for r in rows if r["model"] == mdl]; dd = {"front": [], "diagonal": []}
        for s in sorted({r["subject"] for r in R}):
            g = {r["view"]: 0.5*(r["knee_l_range"] + r["knee_r_range"]) for r in R if r["subject"] == s}
            for v in dd:
                if v in g and "side" in g: dd[v].append(g[v] - g["side"])
        cv[mdl] = {v: (float(np.mean(x)), float(np.mean(np.abs(x)))) if x else None for v, x in dd.items()}
    json.dump({"per_view": agg, "crossview_range_minus_side": cv}, open("D:/dev/posebench/results/summary.json", "w"), indent=1)
    return rows, agg, cv

if __name__ == "__main__":
    models = sys.argv[1:] or sorted(d for d in os.listdir(OUT_DIR) if not d.endswith("_rep2"))
    rows, agg, cv = main(models)
    cols = ["avail_pose","avail_lower6","avail_near3","jitter_still_med","jitter_still_lower","jitter_still_upper","bone_cv_still","accel_clip_med","knee_near_noise","lr_swaps_per1000"]
    print("model".ljust(22) + "".join(c[:14].rjust(15) for c in cols))
    for mdl in agg:
        print(mdl.ljust(22) + "".join(f"{agg[mdl]['all'][c]:15.4g}" for c in cols))
