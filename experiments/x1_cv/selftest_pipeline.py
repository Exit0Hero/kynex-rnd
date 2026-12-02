#!/usr/bin/env python3
"""
X1 — END-TO-END pipeline self-test (SIMULATED tier).

Drives the FULL chain backend -> landmarks -> analysis (not just the unit math in
test_analysis.py) using SyntheticBackend, which emits landmarks for a scripted knee-angle
trajectory. It proves the plumbing recovers known ROM / rep count / hold time, and shows
how landmark noise propagates into angle error.

THIS IS NOT DEVICE OR MODEL ACCURACY. A synthetic backend that encodes the same geometry
the analyzer decodes can only confirm the pipeline is wired correctly and how error
propagates — never that a real pose model hits clinical MDC. Device numbers come only
from run_video.py on real clips + the physical-device tier (see PROTOCOL.md).
"""
import os, sys, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analysis, backends

FPS = 30


def scripted_knee_reps(n_reps=10, ext=170.0, flex=70.0, frames_per_phase=15):
    """A clean flex/extend trajectory: ext -> flex -> ext, n_reps times."""
    seq = []
    for _ in range(n_reps):
        seq += list(np.linspace(ext, flex, frames_per_phase))
        seq += list(np.linspace(flex, ext, frames_per_phase))
    return seq


def drive(angle_script, noise_deg=0.0, seed=0):
    be = backends.SyntheticBackend(angle_script, noise_deg=noise_deg, seed=seed)
    recovered = []
    while True:
        lm = be.infer()
        if lm is None:
            break
        recovered.append(analysis.joint_angle(lm["hip_L"], lm["knee_L"], lm["ankle_L"]))
    return np.array(recovered, float)


def main():
    results, ok = [], True

    # 1) Noise-free recovery: ROM + reps + hold must match ground truth exactly.
    script = scripted_knee_reps(n_reps=10, ext=170, flex=70, frames_per_phase=15)
    truth = np.array(script, float)
    rec = drive(script, noise_deg=0.0)
    rom_truth, rom_rec = analysis.rom(truth), analysis.rom(rec)
    reps_rec, _ = analysis.count_reps(rec, flex_enter=100, ext_exit=160)
    # hold at full extension (170±5) — synthetic has no dwell, so expect ~0; test the API runs
    hold_rec = analysis.hold_time(rec, target=170, tol=5, fps=FPS)
    c1 = abs(rom_truth - rom_rec) < 1e-6 and reps_rec == 10
    ok &= c1
    results.append(("noise_free_recovery",
                    f"ROM truth {rom_truth:.3f} vs recovered {rom_rec:.3f}; reps {reps_rec}/10; hold {hold_rec:.2f}s",
                    c1))

    # 2) Error propagation: inject landmark angle noise, confirm error_stats behaves
    #    (bias ~ 0, SD grows with noise). SIMULATED — characterises the pipeline, not a model.
    rec_n = drive(script, noise_deg=3.0, seed=1)
    m = min(len(truth), len(rec_n))
    st = analysis.error_stats(rec_n[:m], truth[:m])
    c2 = (abs(st["bias_deg"]) < 1.5) and (0.5 < st["sd_deg"] < 8.0) and (st["icc_2_1"] > 0.9)
    ok &= c2
    results.append(("error_propagation(noise=3deg)",
                    f"MAE {st['MAE_deg']:.2f}, bias {st['bias_deg']:.2f}, SD {st['sd_deg']:.2f}, "
                    f"LoA95 [{st['loa95_lower']:.1f},{st['loa95_upper']:.1f}], ICC {st['icc_2_1']:.3f}", c2))

    # 3) Dropout handling: a backend returning None for some frames must not crash the chain.
    #    (run_video.py records dropouts; here we confirm analysis tolerates a short series.)
    short = drive(scripted_knee_reps(n_reps=1), noise_deg=0.0)
    c3 = short.size > 0 and analysis.rom(short) > 0
    ok &= c3
    results.append(("short_series_ok", f"frames={short.size}, ROM={analysis.rom(short):.1f}", c3))

    print("X1 pipeline self-test (SIMULATED tier — NOT device/model accuracy)")
    for name, detail, passed in results:
        print(f"  [{'PASS' if passed else 'FAIL'}] {name}: {detail}")
    print(f"RESULT: {'ALL PASS' if ok else 'FAILURES PRESENT'} "
          f"({sum(p for _,_,p in results)}/{len(results)})")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
