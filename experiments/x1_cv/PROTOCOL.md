# X1 — CV Benchmarking Protocol (reproducible)

**Purpose:** determine which commercially-licensable pose model offers the best balance of accuracy, reliability and mobile scalability for rehab. **This protocol defines HOW to measure; the measured device/model numbers are produced only by running it on real hardware against a reference instrument. None are fabricated here.**

## What has been done in this environment (honest status)
- ✅ **Analysis methodology built + verified on synthetic ground truth** (`analysis.py` + `test_analysis.py`, 5/5 pass): joint angle, hysteresis rep counting, ROM, hold time, and accuracy statistics (MAE, bias, SD, 95% Bland-Altman LoA, RMSE, ICC(2,1)).
- ❌ **NOT done (needs hardware):** running MediaPipe/MoveNet/RTMPose/MMPose/ML Kit on controlled video + physical phones; goniometer reference capture; FPS/battery/accuracy numbers. `mediapipe` is not installed here and device testing is impossible in a text environment.

## Models under test (commercially-relevant)
MediaPipe/BlazePose GHUM (33, 2D+3D) · MoveNet Lightning/Thunder (17, 2D) · **RTMPose/MMPose (17/26/133, Apache-2.0 incl. weights — preferred base, 85)** · ML Kit (33) · Apple Vision 3D (iOS-only, LiDAR) · (YOLO variants excluded — non-commercial, 85).

## Measurement separation (MANDATORY — report each tier separately)
1. **Recorded-video tier:** fixed library of reference clips (controlled camera geometry; sagittal + frontal) → deterministic, repeatable model comparison.
2. **Emulator tier:** Android emulator / iOS simulator → integration + rough timing (NOT valid for FPS/battery).
3. **Physical-device tier:** real phones (matrix below) → the only valid source for FPS, latency, battery, thermal.
Never merge tiers; label every number with its tier.

## Reference-instrument validation (for accuracy)
- Ground truth per movement: **universal goniometer** and/or **IMU/marker system** on the same subject, synchronized to the camera.
- Report per joint/movement: **MAE, bias (signed), SD, 95% LoA, RMSE, ICC(2,1), repeatability (test-retest SEM/MDC), failure rate, 95% CIs.**
- Accuracy bar: knee ROM MDC ≈ **5–7°** (85). A model "passes" clinical-absolute only if the bias-corrected error CI sits under MDC for that movement + geometry.

## Metrics & procedures (per model × tier)
| Metric | Procedure |
|---|---|
| Joint-angle accuracy | `error_stats(pred_angle, goniometer)` per movement, sagittal + frontal |
| Rep-count accuracy | `count_reps` vs manual count; report % correct, over/under-count rate |
| ROM | `rom()` vs goniometer ROM |
| Compensatory-movement detection | labeled clips (correct vs faulty) → sensitivity/specificity |
| Partial-body visibility | crop clips (out-of-frame %) → accuracy degradation curve |
| Tracking stability | landmark jitter (frame-to-frame SD) at rest |
| Hold-time accuracy | `hold_time` vs stopwatch |
| Real-time correction latency | cue-trigger timestamp vs event |
| Processing speed | FPS + per-frame latency (physical-device tier only) |
| Battery | % drain per 10-min session (physical-device tier only) |
| Android/iOS + low-end | run full matrix incl. a low-end device |
| Licensing | per-model code + model-weight license (see deliverable 93) |

## Device matrix (physical tier)
≥1 flagship + ≥1 mid-range + ≥1 **low-end** Android; ≥1 recent + ≥1 older iPhone; (optional) an iPhone Pro with LiDAR for the Apple-Vision 3D path.

## Reporting rules
- Raw measurement records retained (CSV/JSON) per run; report means + 95% CI, not point estimates.
- **Report failures openly** (dropouts, tracking loss, crashes) with rates.
- Separate recorded-video / emulator / physical-device results.
- No number without its tier, n, and CI.

## How to execute (when hardware available)
Implement a `pose_backend(frame) -> landmarks` adapter per model; feed the reference clip library and live device camera through `analysis.py`; capture goniometer ground truth; fill `results/MEASURED_TEMPLATE.md`. The analysis math is already verified; only the capture + backends remain.
