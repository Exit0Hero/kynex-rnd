"""
Verifies the X1 analysis METHODOLOGY on SYNTHETIC signals with known ground truth.
This proves the math (angle, rep count, ROM, hold, error stats) is correct.
It does NOT measure any real pose model or device. Run: python test_analysis.py
(Uses stdlib `random`, not numpy.random, which is blocked by local app-control policy.)
"""
import math, random
import numpy as np
import analysis as A

def approx(a, b, tol): return abs(a - b) <= tol

def test_joint_angle():
    assert approx(A.joint_angle([1, 0], [0, 0], [0, 1]), 90.0, 1e-6)
    # straight line ~180 (float precision at the arccos(-1) boundary -> looser tol)
    assert approx(A.joint_angle([1, 0], [0, 0], [-1, 0]), 180.0, 1e-3)
    assert approx(A.joint_angle([1, 0, 0], [0, 0, 0], [0, 0, 1]), 90.0, 1e-6)  # 3D
    return "joint_angle ok"

def synth_squats(n_reps, fps=30, deep=90, stand=175, cycle_s=3):
    t = np.arange(0, n_reps * cycle_s, 1 / fps)
    mid = (stand + deep) / 2; amp = (stand - deep) / 2
    return mid + amp * np.cos(2 * np.pi * t / cycle_s)

def test_rep_count():
    s = synth_squats(5)
    reps, idx = A.count_reps(s, flex_enter=100, ext_exit=165)
    assert reps == 5, f"expected 5 reps, got {reps}"
    rng = random.Random(0)
    sn = s + np.array([rng.gauss(0, 2) for _ in range(s.size)])
    reps2, _ = A.count_reps(sn, flex_enter=100, ext_exit=165)
    assert reps2 == 5, f"noisy expected 5, got {reps2}"
    return f"rep_count ok (clean={reps}, noisy={reps2})"

def test_rom():
    s = synth_squats(3, deep=90, stand=175)
    assert approx(A.rom(s), 85.0, 1.0), A.rom(s)
    return f"rom ok ({A.rom(s):.1f} deg)"

def test_hold_time():
    fps = 30
    s = np.concatenate([np.full(int(2 * fps), 90.0), np.full(int(1 * fps), 10.0)])
    ht = A.hold_time(s, target=90, tol=3, fps=fps)
    assert approx(ht, 2.0, 0.1), ht
    return f"hold_time ok ({ht:.2f}s)"

def test_error_stats():
    rng = random.Random(1)
    truth = np.array([rng.uniform(30, 160) for _ in range(200)])
    bias, noise = -5.0, 6.0          # inject known bias + noise (mimics 85 findings)
    pred = truth + bias + np.array([rng.gauss(0, noise) for _ in range(truth.size)])
    st = A.error_stats(pred, truth)
    assert approx(st["bias_deg"], bias, 1.2), st["bias_deg"]        # recovers bias
    assert approx(st["sd_deg"], noise, 1.5), st["sd_deg"]           # recovers SD
    assert 0.90 <= st["icc_2_1"] <= 1.0, st["icc_2_1"]             # high agreement
    st2 = A.error_stats(truth, truth)                              # perfect agreement
    assert approx(st2["MAE_deg"], 0.0, 1e-9) and approx(st2["icc_2_1"], 1.0, 1e-6)
    return (f"error_stats ok (bias={st['bias_deg']:.2f}, sd={st['sd_deg']:.2f}, "
            f"LoA95=[{st['loa95_lower']:.1f},{st['loa95_upper']:.1f}], ICC={st['icc_2_1']:.3f})")

if __name__ == "__main__":
    tests = [test_joint_angle, test_rep_count, test_rom, test_hold_time, test_error_stats]
    ok = 0
    for fn in tests:
        try:
            print("PASS:", fn()); ok += 1
        except AssertionError as e:
            print("FAIL:", fn.__name__, "->", repr(str(e)))
    print(f"\n{ok}/{len(tests)} methodology tests passed (synthetic ground truth).")
