# 25 — Testing & Benchmarking Plan (with measurable acceptance criteria)

How we prove the CV/measurement features work, on-device, before any clinical claim. **PROPOSED.** Complements per-feature acceptance in [34_FEATURE_ACCEPTANCE_CRITERIA.md](34_FEATURE_ACCEPTANCE_CRITERIA.md).

## Benchmark axes (per brief)
Pose accuracy, landmark resolution, 3D accuracy, joint-angle accuracy, inference latency/FPS, mobile perf, occlusion handling, temporal stability, exercise recognition, rep segmentation, quality assessment, camera placement, clothing/lighting robustness, orientation, standing/seated/lying, on-device vs server.

## Test tiers
1. **Pure-logic unit tests** (no device): rep FSM, joint-angle math, ROM extrema, One-Euro filter, status reducer — synthetic + replay fixtures. (PoseFit already: 16 tests green.) Deterministic.
2. **Model benchmark** (offline): run candidate models (MediaPipe/MoveNet/RTMPose) on a labeled validation set → joint-angle MAE (deg), keypoint localization error, 3D MPJPE where ground truth exists. Use **UI-PRMD** (public domain) + our captured set; **not** AMASS/3DPW/H36M (non-commercial).
3. **On-device perf**: FPS, inference ms, memory, battery/thermal across a device matrix (arm64 high/mid/low-end; GPU + CPU-fallback). Capture via `adb logcat`/`screenrecord` (read-only).
4. **Robustness suite**: scripted recordings — standing/seated/lying × clothing (fitted/loose) × lighting × camera angle × partial occlusion.
5. **Rep/ROM/quality accuracy**: vs human-counted reps and (for ROM) goniometer/mocap on a sample.
6. **E2E**: against the local mock backend ([RESEARCH/06]).

## Acceptance criteria (measurable, MVP)
| Metric | Target |
|---|---|
| Pose FPS (mid device) | ≥ 15 fps sustained |
| Inference latency (mid) | ≤ 66 ms/frame |
| Joint-angle MAE (primary joints, in-plane) | ≤ 5–8° vs reference (clinician-ratified band) |
| Rep count | ±1 over 10 reps; ≥95% exact on clean sets; 0 phantom at rest |
| ROM trend repeatability | test-retest ICC ≥ 0.8 on a sample |
| Temporal jitter (at rest) | landmark std ≤ threshold after smoothing |
| CPU-fallback | runs ≥ 10 fps on non-GPU device |
| Crash-free sessions | ≥ 99.5% |
| Accessibility | WCAG 2.1 AA checks pass |

## MediaPipe-sufficient vs needs-more (decision gate)
- **Sufficient** if joint-angle MAE + rep accuracy meet targets for standing exercises on mid devices.
- **Escalate** (2D→3D lift / RTMPose-trained / multi-angle) only if a measured axis fails (e.g. seated hip ROM MAE too high). Decision recorded with data — never on landmark count alone.

## CI
`tsc` + ESLint + Jest on every push (PoseFit has this); model/robustness benches run as scheduled jobs (not CI) on the device lab; SBOM + `licenses:check` to enforce [36].

## Honesty gate
Passing these is **engineering** validation, not **clinical** validation; clinical claims require [23_CLINICAL_VALIDATION_PLAN] + regulatory review. Device functionality is NOT TESTED until the PoseFit build runs (U12).
