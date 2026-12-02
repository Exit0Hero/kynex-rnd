# 92 — Computer Vision Benchmarking Report (Final Deliverable 1)

**2026-12-02 · X1.** Honest status + reproducible methodology + literature baseline. **No device/model accuracy numbers are fabricated.** Artifacts: `experiments/x1_cv/` (analysis.py, test_analysis.py, PROTOCOL.md, results/MEASURED_TEMPLATE.md).

## What was actually done vs not (honesty first)
| Item | Status |
|---|---|
| Analysis methodology (joint angle, rep count, ROM, hold, MAE/bias/LoA/ICC/repeatability) | ✅ **built + verified on synthetic ground truth (5/5 tests pass)** |
| Reproducible benchmark protocol (recorded-video / emulator / physical-device tiers, goniometer reference, CI reporting, device matrix, battery) | ✅ written (PROTOCOL.md) |
| Running MediaPipe/MoveNet/RTMPose/ML Kit on real video + phones; goniometer accuracy; FPS/battery | ❌ **NOT done — needs physical hardware + reference instrument** (`mediapipe` not installable here; no device). Template left EMPTY. |

**Methodology sanity check:** injecting a known −5° bias + 6° noise into synthetic truth, `error_stats` recovered bias −4.47°, SD 5.53°, ICC 0.982, 95% LoA [−15.3°, +6.4°] — the same *shape* as the real knee-angle literature (85: ICC 0.982, bias −5.12°, wide LoA). This validates the stats pipeline; it is **not** a device measurement.

## Literature baseline (from 85 — labeled as literature, NOT our measurement)
- **Real-time mobile: solved** (MoveNet, MediaPipe Lite/Full, RTMPose-s all 30+ FPS mid-tier).
- **Rep counting: reliable** (cyclic joint-angle transitions; our `count_reps` verified on synthetic incl. noisy).
- **Absolute single-RGB ROM: NOT clinical-grade** — published knee MAE 7.07°, systematic bias −5.12°, static RMSE ~15°, squat LoA to ±43.5°; **at/above the ~5–7° goniometer MDC.** Sagittal/lateral geometry far better (−2.3 ± 6.4°). Monocular 3D is ill-posed (depth ambiguity). Independent corroboration: LainaHealth concedes its web model "did not reach dedicated-hardware fidelity."

## Metrics the protocol will produce (per model × tier)
2D/3D pose, joint-angle accuracy, rep-count accuracy, ROM, compensatory-movement detection, partial-visibility degradation, tracking stability (jitter), hold-time accuracy, real-time correction latency, FPS, battery, Android/iOS + low-end — each vs a reference, with MAE/bias/LoA/ICC/repeatability/failure-rate/CI, tiers never merged.

## Conclusion (evidence-backed, honest)
- A **parity-grade** engine (real-time tracking, rep counting, form cues, *relative* ROM/progress) is **feasible** with licensable models — matches shipping competitors.
- **Absolute clinical ROM from single RGB remains UNPROVEN** and is the #1 risk (85, 91 U1). The protocol + verified analysis are ready; **the decisive measurement (X1 on hardware) is the outstanding gate** — it determines whether S8 (published CV accuracy) is achievable or must fall back to relative-progress + depth-on-iOS.
- **Next action:** run PROTOCOL.md on a device matrix with goniometer reference (requires hardware we don't have here) to fill MEASURED_TEMPLATE.md. Until then, no absolute-accuracy claim is supportable.
