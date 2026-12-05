# Camera investigation: 2026-12-05 side-view shoulder flexion (real phone session)

Tracking and measurement behaviour on one real recording. **Not clinical accuracy.** One subject, one exercise, one recording.

## Inputs and session check
| Item | Finding |
|---|---|
| Video | `WhatsApp Video 2026-12-05 at 10.45.24 PM.mp4`: a phone **screen recording of the bench**, 57 s, 576×1280. Not committed (it shows the face). |
| Exports | CSV, summary and raw log (bench v3.3), 31 frames / 1.0 s, stamped 17:13:40–45 UTC (22:43 IST). |
| Same session? | Yes. The phone clock in the video reads 22:42–22:43. The exports match the 54–55 s close-up at the phone, when the shirt fills the frame: landmarks are far off-screen, which is why the summary shows 0 valid frames. |
| Why nothing was recorded | During the exercise (17–51 s) the bench shows "● Start recording" idle and "continuity —%", so it was **not recording**. Start/Stop was pressed back at the phone. **Fixed in bench v3.4**: start-delay countdown plus a full-width REC / NOT RECORDING bar on the video. |

## Ground truth (frame-by-frame review of the video)
- **Reps:** 7 shoulder-flexion reps, all to overhead with straight elbows. Peaks at 21.7, 26.0, 30.3, 33.8, 39.5, 45.8 and 49.8 s (video time).
- **Other phases:** walk-in from 15–19 s, rest from 36–38 s, an arm-horizontal pause during one descent (41–43 s), walk back to the phone from 51–53 s.
- **Faults:** none visible.
- **Conditions:** strong backlight from a doorway; the bench skeleton overlay is drawn on the frames.

## Method
1. Cropped the camera image from the screen recording (x 99–477, y 376–1050, 379×675, aspect 0.561 = 720×1280), resampled to 30 fps using real timestamps (1251 frames, 12.3–54.0 s).
2. Ran MediaPipe Pose (tasks-vision 1.2.3, the same web runtime as the app, VIDEO mode) in headless Chromium (`run.html` + `serve.py`). Six configurations: full / lite / heavy, thresholds 0.5 / 0.3, 15 fps, and brightness +25% / contrast +25%.
3. Replayed each pose log through the **actual** engines, wired as the app wires them (`compare.ts`, `replay_kynex.ts`, `rep_detail.ts`): original upstream main, M1 (#33), M2 (#34), fix 9cef973, and new b9f5de0.

Logs: `data/2026-12-05_shoulder_video/*.json.gz` (kynex-replay-v1).

## Where the bottleneck was
| Stage | Finding |
|---|---|
| Camera acquisition | Bench at 29.4 fps, 22.7 ms inference on the phone. No stalls. |
| Pose estimation | **100% detection during the exercise** for every model and configuration. All misses (~92 of 1251 frames) fall in the close-ups at 12.3–14.7 s and 53.3–54 s, where no body is in view, so they are correct. |
| Landmark processing | One Euro `beta` 0.05 barely adapts to speed: about 100 ms of lag. It also turned scattered depth noise into sustained dips. |
| Exercise evaluation | **Main bottleneck.** (a) 3D elbow angle of straight arms read a median of ~143° at the top of the rep (image plane ~159°), right at the 140° fault threshold, so false "keep your elbow straight" cues downgraded full reps. (b) 3D arm elevation varied 25° between models; heavy read 132–146° for overhead arms. (c) The unilateral side was locked on the first frame, which is a close-up or a frontal frame, and so it locked the hidden far arm. |

## Changes in the Kynex fork (`fix/tracking-regression`, b9f5de0)
1. `elbowBent(140, "image")` for shoulder flexion: straightness measured in the image plane, which for a side view is the plane of motion. The threshold is unchanged.
2. Shoulder-flexion metric is now `armElevationImage`. The rep thresholds are unchanged.
3. The unilateral side is locked when the first rep or hold starts. Until then it follows the near side.
4. One Euro `beta` 0.05 → 2.

No rejection mechanism was added.

## Results (truth: 7 reps, 7 full, 0 faults)
| Pose log | original reps / full / false cues | new reps / full / false cues |
|---|---|---|
| full 30 fps (app config) | 7 / 5 / 2 | **7 / 7 / 0** |
| lite 30 fps | 7 / 7 / 3 | **7 / 7 / 0** |
| heavy 30 fps | 7 / **0** / 7 | **7 / 7 / 0** |
| full, thresholds 0.3 | **1 / 1** / 0 | **7 / 7 / 0** |
| full 15 fps | 7 / 4 / 3 | **7 / 7 / 0** |
| full, brightened | 7 / 6 / 1 | **7 / 7 / 0** |
| **Total** | **36/42 reps, 23/42 full, 16 false cues** | **42/42, 42/42, 0** |

On the app config (full 30 fps), M1, M2 and fix 9cef973 gave 7 reps with 4–5 full and 1–2 false cues. M1 and M2's subject guard dropped about 3% of frames.

| Latency and cost | original | new |
|---|---|---|
| Metric lag, 30 fps | 99 ms | 33 ms |
| Metric lag, 15 fps | 134 ms | 67 ms |
| Still-period jitter (SD) | 0.62° | 0.85° |
| Engine cost per frame | 28 µs | 30 µs |

The smoother stays on: without it the full 30 fps run counted a false 8th rep.

Inter-model agreement of the peak per rep: image plane 7.5°, 3D 25.5° (mean spread).

Tests: motion 75/75, including 4 new tests, which fail on the original engine. api-server 97/97. Typecheck and build pass.

## Limits
- One subject, one exercise, one session. A screen-recording crop is lower quality than the live camera and has the overlay drawn on it.
- The ROM angle is **not validated against a goniometer**.
- Front-view exercises keep 3D elbow and elevation measures (no evidence yet). The smoother `beta` change affects all exercises.
