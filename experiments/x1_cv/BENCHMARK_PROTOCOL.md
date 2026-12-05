# CV Benchmark Protocol — 5 target exercises (reproducible)

**2026-12-05.** How to produce a **reproducible baseline** for the camera CV, starting with the existing **MediaPipe Pose Landmarker Full** engine, across 5 representative exercises. The phone app (`experiments/cv_app/`, deployed) captures; this harness (`ingest_bench.py`) scores exports against **manual reps + goniometer** references. **No number is "accuracy" without a reference; nothing is fabricated.**

## Baseline first (per directive)
MediaPipe (as used by Kynex, 108 §4) is the **baseline**. Alternatives (MoveNet, later RTMPose) are compared **only against this baseline on identical clips**, and only after licensing + device compatibility are verified (see backlog 112). Do not assume any alternative is better without this head-to-head.

## Equipment (minimum)
1. The target phone(s) (flagship / mid / **low-end** Android; iPhone for iOS). 2. A **universal goniometer** (the accuracy reference). 3. Tripod/stand + tape measure. 4. A consenting adult volunteer (**not a patient**).

## The 5 exercises — placement, movement, and goniometer reference
| Exercise | App id | Camera view | Phone placement | Reference angle (goniometer) | Reps/hold |
|---|---|---|---|---|---|
| Shoulder flexion (front raise) | `shoulder_flexion` | side-on, working arm nearest | waist height, 2–3 m | shoulder flexion at end-range (arm up) | 10 slow reps, ~2 s hold at top |
| Standing back extension | `back_extension` | side-on | waist height, 2–3 m | trunk extension from neutral | 10 slow reps |
| Squat | `squat` | facing camera | waist height, 2–3 m | knee flexion at bottom (both knees) | 10 slow reps |
| Glute bridge | `glute_bridge` | side-on, lying | low, 2–3 m | hip extension at top | 10 slow reps |
| Single-leg balance | `single_leg_balance` | facing camera | waist height, 2–3 m | — (timed hold; + sway) | 1 timed hold (e.g. 30 s) per leg |

## Recording procedure (per exercise × condition)
1. In the app pick the exercise + model + camera; the help line shows where to stand.
2. Enter **Subject ID**, **Condition tags** (e.g. `sagittal,3m,chest,bright,full_body`), **Device**.
3. **Start recording** → perform the reps / hold → **Stop**.
4. At the paused end-range of reps 1/5/10, a second person reads the **goniometer** and says it on camera; record the values. Enter the representative **goniometer ROM**, the **manual rep count** (10), and the **stopwatch hold** seconds.
5. **Export per-frame CSV + summary JSON.** Name them by the clip; keep the subject video on the device (personal media).

## Condition matrix (vary to test robustness — focus areas 1, 9, 11, 12)
geometry (side/front/45°) × distance (1.5/3 m) × height (hip/chest) × lighting (bright/dim/backlit) × clothing (fitted/loose) × body visibility (full / ~25% cropped) × camera (front/rear) × device (flagship/mid/low-end).

## Scoring (offline, this harness)
1. Put all `*.summary.json` (+ optional `*.raw.csv`) into `experiments/x1_cv/results/device/` (live) or `results/recorded/` (clips).
2. For per-frame accuracy, add a `<clip>.truth.txt` next to a `.raw.csv` (one goniometer angle per frame).
3. Run: `python ingest_bench.py results/device` → a per-(exercise×model) table: ROM abs error°, rep-count error, hold error, detection %, FPS, latency; and, where truth files exist, **MAE / bias / 95% LoA / ICC** per the verified `analysis.py`.

## Pass/fail gates (what "good" means — feeds 112 acceptance criteria)
- **Rep counting:** |detected − manual| ≤ 1 over 10 reps, across the condition matrix.
- **ROM (relative):** stable, monotonic with true ROM; report error distribution.
- **ROM (absolute, the hard gate G1):** bias-corrected MAE 95% CI **< MDC (~5–7° knee)** → absolute-ROM claim; otherwise the product ships CV as **relative progress only**.
- **Performance:** sustained real-time FPS on the **low-end** device without thermal collapse; report p50/p95 latency.
- **Robustness:** detection rate + error reported per condition; failure modes logged openly.

**This protocol produces the baseline. It does not itself prove clinical accuracy — that is the measured output of running it on real hardware with a goniometer.**
