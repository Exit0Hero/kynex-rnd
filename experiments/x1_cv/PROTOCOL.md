# X1 — CV Benchmarking Protocol (reproducible)

**Purpose:** determine which commercially-licensable pose model offers the best balance of accuracy, reliability and mobile scalability for rehab. **This protocol defines HOW to measure; the measured device/model numbers are produced only by running it on real hardware against a reference instrument. None are fabricated here.**

## What has been done in this environment (honest status)
- ✅ **Analysis methodology built + verified on synthetic ground truth** (`analysis.py` + `test_analysis.py`, 5/5 pass): joint angle, hysteresis rep counting, ROM, hold time, and accuracy statistics (MAE, bias, SD, 95% Bland-Altman LoA, RMSE, ICC(2,1)).
- ✅ **Model-agnostic harness built:** `backends.py` (adapters for MediaPipe/BlazePose, ONNX-COCO for MoveNet/RTMPose exports, + a synthetic backend), `run_video.py` (RECORDED-tier runner → raw CSV + summary JSON, records dropouts/jitter), `selftest_pipeline.py`.
- ✅ **End-to-end pipeline self-test passes (SIMULATED tier):** backend→landmarks→analysis recovers known ROM (100.0°) and rep count (10/10), and error-propagation behaves (noise 3° → MAE 2.32°, bias 0.35°, ICC 0.996). See `results/SIMULATED_SELFTEST.txt`. **This proves the plumbing, NOT device/model accuracy** (a synthetic backend encodes the geometry the analyzer decodes).
- ❌ **NOT done (needs YOUR hardware — see "Physical involvement required"):** running real models on controlled video + physical phones; goniometer reference capture; FPS/battery/accuracy numbers. `mediapipe` is not installed here; `onnxruntime` is (so an ONNX export + weight file can run once supplied). Device testing is impossible in a text environment. **No accuracy number will be marked validated without these measurements.**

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

## Condition matrix (what to vary — covers the full P1 measurement list)
Run each model across these conditions; `run_video.py --condition` tags every summary.
- **Camera geometry:** sagittal (side), frontal, 45°.
- **Distance:** 1.5 m, 3 m, 4.5 m. **Camera height:** floor, hip, chest.
- **Lighting:** bright, normal indoor, dim, backlit.
- **Partial-body visibility:** full body, ~10%, ~25%, ~40% out-of-frame (crop the clip).
- **Movements (min set):** knee flexion (hip-knee-ankle), shoulder flexion/abduction (hip-shoulder-elbow), elbow flexion, sit-to-stand, hip abduction — each sagittal + frontal where meaningful.
- **Devices (DEVICE tier):** ≥1 flagship + ≥1 mid + ≥1 **low-end** Android; ≥1 recent + ≥1 older iPhone.

## ⚠️ Physical involvement required (YOU / a consenting adult subject)
These steps cannot be done by an AI agent — they need a camera, a body, and a reference instrument. This is a feasibility experiment on a **consenting adult volunteer (you or a colleague), not a patient**; no real patient data.

**Equipment:**
1. A phone per device tier (flagship / mid / **low-end** Android; iPhones for the iOS path).
2. A **universal goniometer** (cheap plastic is fine, ~£5) — the accuracy reference. (Optional better reference: an IMU or a markered mocap session.)
3. A tripod or stable mount; a tape measure (for distance/height); a way to vary room lighting.
4. A second person to read the goniometer and operate the camera (recommended).

**Recording procedure (per movement × condition):**
1. Mount the phone at the tagged geometry/distance/height; frame the whole body (or the planned crop for partial-visibility runs).
2. Subject performs **10 slow, controlled reps**, pausing ~2 s at end-range each rep.
3. At the paused end-range of reps 1, 5, 10, the second person measures the joint angle with the goniometer and **says the value aloud on camera** (so the reference is synced to the frame). Record these three reference angles.
4. For hold-time: subject holds end-range for a **stopwatch-timed 10 s** on one rep.
5. Save the clip named `<movement>_<geometry>_<distance>_<light>_<subjectID>.mp4`. Keep a log CSV: clip name → the 3 goniometer angles, the true rep count (10), the hold seconds.
6. Repeat across the condition matrix. For the DEVICE tier, also record FPS/latency/battery from the app's on-screen counters (the harness can't read device sensors from a clip).

**Consent + privacy:** keep clips local; they are personal media (already git-ignored, `*.mp4`). Do not upload subject video anywhere. If a colleague is the subject, get verbal consent on record.

## How to execute (once clips + weights exist)
1. Obtain a **commercially-licensed model weight** (RTMPose Apache-2.0 export preferred; MoveNet; or `pip install mediapipe` for the BlazePose adapter). For the ONNX path, wire the model-specific `decode()` in `backends.py` (it refuses to guess post-processing rather than emit wrong coordinates).
2. For each clip: `python run_video.py --video <clip> --backend <be> --joint <A B C> --fps <f> --flex-enter <x> --ext-exit <y> --truth-rom <goniometer ROM> --truth-reps 10 --condition "<tags>"`.
3. Collate `results/recorded/*.summary.json` into `results/MEASURED_TEMPLATE.md` (means + 95% CI).
4. **Pass/fail:** a model passes clinical-absolute ROM for a movement only if its bias-corrected MAE 95% CI sits **under the MDC** (~5–7° knee). Otherwise report it as relative-progress-only. The analysis math is already verified; only the capture + model weights remain.
