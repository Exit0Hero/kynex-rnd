# X1 Measured Results — TEMPLATE (empty until real hardware runs)

**No values below are filled: they must come from executing PROTOCOL.md on real hardware with a goniometer/mocap reference. Do NOT populate with estimates or literature values — those live in deliverables 85/92, clearly labeled as literature, not our measurement.** Each tier is reported separately. `run_video.py` emits the recorded-tier rows automatically; device-timing rows require the physical-device tier.

## Tier labelling (mandatory on every number)
`SIMULATED` (synthetic backend, plumbing only — see SIMULATED_SELFTEST.txt) · `RECORDED` (real clip, deterministic model comparison) · `DEVICE` (real phone — only valid source for FPS/latency/battery/thermal).

## 1. Joint-angle accuracy (RECORDED, vs goniometer) — per model × movement × geometry
| Model | Movement | Geometry | n | MAE° | bias° | 95% LoA | RMSE° | ICC(2,1) | repeatability MDC° | pass<MDC? |
|---|---|---|---|---|---|---|---|---|---|---|
| RTMPose |  |  |  |  |  |  |  |  |  |  |
| MediaPipe |  |  |  |  |  |  |  |  |  |  |
| MoveNet |  |  |  |  |  |  |  |  |  |  |

## 2. Repetition counting (RECORDED)
| Model | Exercise | n reps | correct % | over-count rate | under-count rate |
|---|---|---|---|---|---|

## 3. Hold-time accuracy (RECORDED, vs stopwatch)
| Model | Movement | target s | measured s | abs error s |
|---|---|---|---|---|

## 4. Movement-quality / compensation detection (RECORDED, labeled clips)
| Model | Fault type | n correct / n faulty | sensitivity | specificity |
|---|---|---|---|---|

## 5. Tracking stability (RECORDED, at rest) — landmark jitter
| Model | Condition | jitter SD° (frame-to-frame) |
|---|---|---|

## 6. Camera-positioning sensitivity (RECORDED) — accuracy vs geometry/distance
| Model | Geometry (sagittal/frontal/45°) | Distance (1.5/3/4.5 m) | Height (floor/hip/chest) | MAE° | dropout % |
|---|---|---|---|---|---|

## 7. Lighting sensitivity (RECORDED)
| Model | Lighting (bright/normal/dim/backlit) | detection % | MAE° | jitter SD° |
|---|---|---|---|---|

## 8. Partial-body visibility (RECORDED) — degradation curve
| Model | Out-of-frame % (0/10/25/40) | detection % | MAE° on visible joints |
|---|---|---|---|

## 9. Processing latency & frame rate (DEVICE ONLY)
| Model | Device (flagship/mid/low-end) | OS | FPS | per-frame ms (p50/p95) | battery %/10min | thermal throttle? |
|---|---|---|---|---|---|---|

## 10. Low-end Android viability (DEVICE ONLY)
| Model | Low-end device | FPS sustained | dropped-frame % | usable for real-time cueing? |
|---|---|---|---|---|

## Failures / dropouts (reported openly — never omitted)
| Model | Tier | Condition | Failure mode | rate |
|---|---|---|---|---|

Raw records: attach per-run CSV/JSON (`results/recorded/*.raw.csv`, `*.summary.json`) alongside this file. Report means + 95% CI, not point estimates.
