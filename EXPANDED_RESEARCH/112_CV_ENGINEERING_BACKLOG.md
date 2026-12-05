# 112 — Camera / CV Engineering Backlog (prioritized, measurable)

**2026-12-05.** A practical, prioritized backlog for the smartphone/tablet RGB CV workstream. Isolated experiments only (`experiments/cv_app/`, `experiments/x1_cv/` — independently owned). **Baseline = MediaPipe (as Kynex uses); alternatives are compared on evidence, not assumed better.** No Kynex repo changes until the agreement + explicit integration authorization.

**Done so far (this cycle):** `cv_app` v2 (5 target exercises, per-exercise faults, per-joint confidence, front/rear camera, exportable per-frame CSV + per-rep + summary JSON with manual/goniometer reference slots); `x1_cv/ingest_bench.py` (scores exports vs manual reps + goniometer, incl. MAE/bias/LoA/ICC when per-frame truth supplied); `x1_cv/BENCHMARK_PROTOCOL.md` (reproducible, 5 exercises). **Open — needs the user's hardware:** all actual device measurements (not fabricated).

## Pose-model licensing + device compatibility (verify-before-compare)
| Model | License | Device/runtime | Status |
|---|---|---|---|
| MediaPipe Pose Landmarker Full | Apache-2.0 (incl. weights) | WASM+GPU/CPU, mobile browser + native | **baseline (integrated)** |
| MoveNet Lightning/Thunder | Apache-2.0 | tfjs WebGL | integrated (comparison) |
| RTMPose/MMPose | Apache-2.0 (incl. weights) | ONNX; needs onnxruntime-web + SimCC decode | **deferred** until baseline benchmarked + decode wired |
| BlazePose GHUM (standalone) | Apache-2.0 | — | covered by MediaPipe |
| YOLO-pose (Ultralytics) | AGPL/commercial | — | **excluded** (licensing) |
Rule: a model enters the comparison only after license + on-device run are confirmed, and is judged head-to-head on identical clips (BENCHMARK_PROTOCOL).

## Backlog (priority order; each item has measurable acceptance criteria)
Focus-area tags in brackets map to the 15 requested areas.

### P0 — Establish the baseline (do first)
1. **Baseline benchmark of MediaPipe on the 5 exercises** [1-7,14]. *Acceptance:* ≥3 volunteers × 5 exercises × core conditions recorded; `ingest_bench` table produced; rep-count |err|≤1/10 reported with CI; ROM error distribution + detection rate + FPS/latency per device. *(Needs hardware — user.)*
2. **Goniometer accuracy capture (G1)** [5]. *Acceptance:* ≥1 movement × 3 geometries with per-frame `truth.txt`; MAE/bias/95% LoA/ICC computed; explicit verdict absolute-ROM **vs** relative-only against MDC (~5–7°). *No absolute-ROM claim before this.*

### P1 — Accuracy & stability of the core signals
3. **Rep counting across conditions** [4]. *Acceptance:* |detected−manual|≤1/10 across lighting/clothing/distance; over/under-count rates logged; no double-counts on pauses.
4. **ROM stability / landmark smoothing** [2,5]. *Acceptance:* at-rest jitter SD reported; smoothing reduces jitter without adding >1 frame of lag at 30 fps; ROM repeatable within a stated SEM across 3 repeats.
5. **2D vs 3D pose use** [3]. *Acceptance:* document where 3D world landmarks reduce perspective error vs 2D on the 5 exercises; keep the one that measurably lowers ROM error (evidence, not assumption).
6. **Per-person baseline calibration** [8]. *Acceptance:* neutral calibration (steady-sample median) implemented in the harness; reduces inter-person metric variance on a fixed movement vs no-calibration, reported.

### P2 — Fault & movement-quality detection
7. **Incorrect/compensatory movement detection for the 5 exercises** [6,7]. *Acceptance:* per-exercise fault rules (e.g. squat knee-valgus, shoulder-flexion trunk lean) with sensitivity/specificity vs clinician-labelled clips ≥ a target set with QI Spine physios; persistence-gated (no single-frame false positives).
8. **Real-time corrective feedback** [13]. *Acceptance:* on-screen cue + (optional) voice fires within <500 ms of a sustained fault; no cue on brief wobbles (persistence gate); does not interrupt rep counting.

### P3 — Robustness
9. **Camera positioning / exercise-specific framing** [1]. *Acceptance:* a setup gate (required joints in frame + correct view) blocks counting until satisfied; measured setup-success rate per exercise.
10. **Partial body visibility / occlusion** [9]. *Acceptance:* detection-rate degradation curve vs out-of-frame %; graceful pause (not wrong numbers) when a required joint is occluded.
11. **Multiple-person handling** [10]. *Acceptance:* with 2 people in frame, the subject is selected deterministically (e.g. largest/most-central) or counting is paused with a clear message; no silent mis-tracking.
12. **Lighting / clothing / body-type robustness** [12]. *Acceptance:* detection rate + ROM error reported across bright/dim/backlit, fitted/loose, ≥3 body types; failure modes logged.
13. **Front + rear camera compatibility** [11]. *Acceptance:* both cameras produce equivalent metrics (mirroring handled); documented per device.

### P4 — Performance & personalization
14. **FPS / latency / battery / thermal on low-end devices** [14]. *Acceptance:* sustained real-time FPS (target ≥~15–20) on a genuinely low-end Android without thermal throttling; p50/p95 latency + battery %/10 min reported (device-tier only).
15. **Clinician-approved personalized movement thresholds** [15]. *Acceptance:* per-exercise thresholds are configuration (already editable in the app) and are signed off by QI Spine physios before any clinical use; patient-specific adjustment path defined (clinician-set, not auto).

### P5 — Comparative model study (only after P0–P1 baseline exists)
16. **MediaPipe vs MoveNet vs (later) RTMPose** [all]. *Acceptance:* head-to-head on identical clips via BENCHMARK_PROTOCOL; a model replaces MediaPipe **only** if it shows a meaningful, validated accuracy/perf advantage at acceptable license/compat; otherwise **retain MediaPipe**.

## Guardrails
- No fabricated accuracy; synthetic tests verify the pipeline, never clinical validity.
- Absolute-ROM is "relative progress" until G1 passes on hardware.
- Thresholds/faults need physiotherapist sign-off before any patient-facing clinical use.
- All work isolated; no Kynex repo changes / branches / PRs / deploys until authorized.
