"""
X1 — CV measurement analysis methodology (joint angle, rep counting, ROM, hold time,
accuracy statistics). These functions are REAL and verified on synthetic signals
(test_analysis.py). They operate on pose-landmark series produced by ANY pose backend.

IMPORTANT: this file verifies the ANALYSIS methodology. It does NOT produce device or
model accuracy numbers — those require running a real pose backend on controlled video
against a reference instrument (goniometer), per PROTOCOL.md. No such numbers are
fabricated anywhere in this experiment.
"""
import numpy as np

def joint_angle(a, b, c):
    """Angle (degrees) at vertex b formed by points a-b-c. Works in 2D or 3D."""
    a, b, c = np.asarray(a, float), np.asarray(b, float), np.asarray(c, float)
    ba, bc = a - b, c - b
    cos = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-12)
    return float(np.degrees(np.arccos(np.clip(cos, -1.0, 1.0))))

def angle_series(frames, i, j, k):
    """Compute joint angle over a sequence of frames. frames: list of landmark arrays
    (each [L,2] or [L,3]); i,j,k: landmark indices for the joint (j = vertex)."""
    return np.array([joint_angle(f[i], f[j], f[k]) for f in frames])

def rom(series):
    """Range of motion = max - min of an angle series (degrees)."""
    s = np.asarray(series, float)
    return float(s.max() - s.min()) if s.size else 0.0

def count_reps(series, flex_enter, ext_exit, min_separation=3):
    """Hysteresis rep counter: a rep = flex below flex_enter then return above ext_exit.
    flex_enter < ext_exit (e.g., knee angle: flex_enter=100 deep bend, ext_exit=160 standing).
    Returns (rep_count, rep_indices)."""
    s = np.asarray(series, float)
    reps, idx, state, last = 0, [], "up", -min_separation
    for n, v in enumerate(s):
        if state == "up" and v <= flex_enter:
            state = "down"
        elif state == "down" and v >= ext_exit:
            if n - last >= min_separation:
                reps += 1; idx.append(n); last = n
            state = "up"
    return reps, idx

def hold_time(series, target, tol, fps):
    """Longest continuous time (s) the angle stays within target±tol."""
    s = np.asarray(series, float)
    best = cur = 0
    for v in s:
        if abs(v - target) <= tol:
            cur += 1; best = max(best, cur)
        else:
            cur = 0
    return best / float(fps)

def error_stats(pred, truth):
    """Measurement-accuracy statistics vs a reference. pred/truth: matched arrays (deg).
    Returns MAE, bias (mean signed error), SD of error, 95% limits of agreement
    (Bland-Altman), RMSE, and ICC(2,1). For validation vs a reference instrument."""
    p, t = np.asarray(pred, float), np.asarray(truth, float)
    err = p - t
    n = err.size
    bias = float(err.mean())
    sd = float(err.std(ddof=1)) if n > 1 else 0.0
    out = {
        "n": int(n),
        "MAE_deg": float(np.abs(err).mean()),
        "bias_deg": bias,
        "sd_deg": sd,
        "loa95_lower": bias - 1.96 * sd,
        "loa95_upper": bias + 1.96 * sd,
        "rmse_deg": float(np.sqrt((err ** 2).mean())),
        "icc_2_1": _icc_2_1(p, t),
    }
    return out

def _icc_2_1(x, y):
    """ICC(2,1): two-way random-effects, single measurement, absolute agreement.
    Treats x and y as 2 ratings of n targets."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    n = len(x)
    if n < 2:
        return float("nan")
    M = np.column_stack([x, y])            # n x k, k=2 raters
    k = M.shape[1]
    grand = M.mean()
    row_m = M.mean(axis=1)                 # per-target
    col_m = M.mean(axis=0)                 # per-rater
    SST = ((M - grand) ** 2).sum()
    SSR = k * ((row_m - grand) ** 2).sum()           # between targets
    SSC = n * ((col_m - grand) ** 2).sum()           # between raters
    SSE = SST - SSR - SSC
    MSR = SSR / (n - 1)
    MSC = SSC / (k - 1)
    MSE = SSE / ((n - 1) * (k - 1))
    denom = MSR + (k - 1) * MSE + (k / n) * (MSC - MSE)
    return float((MSR - MSE) / denom) if denom != 0 else float("nan")
