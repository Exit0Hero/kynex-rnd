# CV Test Bench — deployment record

**Live:** https://msk-cv-bench.vercel.app  ·  Vercel project `msk-cv-bench` (team exit0heros-projects).
**Current: v3.4 — recording start delay + on-video REC state** (deployed 2026-12-05, deploy id dpl_G2DuDuS3qhpfUmhkLriUQQfZRUqq; live file byte-identical to repo, sha256 4721f89274336b55…; live `__selfcheck` passed: version v3.4, default start delay 10 s).
Previous: v3.3 dpl_78AL8qShXmeviJaqX6SKdwz9ANeu · v3.2

## v3.4 changes
On 2026-12-05 a whole shoulder session was exercised while the bench was **not recording**; only 1 s at the phone was exported (see `experiments/regression/REPORT_2026-12-05_shoulder_video.md`).
- **Start delay** (live camera; default 10 s; 0/5/10/15): after Start recording, a countdown runs while the person walks into place, then recording begins.
- **Recording state on the video**: a full-width bar shows NOT RECORDING (dark), the countdown (amber), or ● REC m:ss · frames (red), readable from across the room.
- Uploaded videos start recording immediately.
- Verified locally in file mode and in a simulated camera countdown. During that test the raw log exported 63 with-person frames, which is the first time the person branch ran. dpl_GeS7GbxkHLbfgnMH66jRozMnzneA · v3.1 dpl_7Vp1LE6yiESaqVCFR4gD4bCwmwFz · v3 dpl_3XikKmK2kjx3BwWfWTdzHv6Hb1Dv.

## v3.3 changes (regression investigation)
- **Removed** ConfidenceEstimator (its conf-0 lockout rejected 169/224 shoulder frames in the real shoulder recording, including a 3.5 s lockout) and SubjectSelector. `numPoses: 1`, as in Kynex.
- **Baseline gate now matches Kynex**: mean visibility of the required joints ≥ 0.5 and every joint on-screen with visibility ≥ 0.2 (v3–v3.2 wrongly required every joint ≥ 0.5).
- The occlusion model is the only remaining option, and it is **off by default** (`tgOcc`).
- **Raw landmark log** button: downloads `cvbench_raw_<exercise>_<scenario>_<stamp>.json` (format `kynex-replay-v1`: all 33 image + world landmarks per frame, with timestamps). Replay it through real Kynex revisions with `experiments/regression/replay_kynex.ts`. The pipeline was validated end-to-end with a no-person video only; the with-person branch has not run yet.
- Export meta `app` = `cv_test_bench_v3.3`.

## v3.2 changes
Each CSV row adds the RAW (unsmoothed) world coordinates, visibility and on-screen flag of the 12 body joints of the improved subject (`w<j>_x/_y/_z/_v/_in`, j = 11–16, 23–28). Purpose: measure real segment-length noise offline with `experiments/kynex_pr/segment_noise.ts`, which replays the CSV through Kynex's actual `SegmentLengthGuard`. Export meta `app` = `cv_test_bench_v3.2`. Nothing else changed. The CSV row path was code-reviewed but not exercised headlessly (needs a camera or video).

## v3.1 changes
Counters advance only while recording (JSON == CSV); frame vs landmark-entry counts split; genuine subject switches vs reacquisitions split; one CSV row per recorded frame with `dt_ms`, max gap and stall count; latency = detector time; removed double One-Euro stepping; numPoses 2; independent ablation toggles (confidence / occlusion / subject) recorded in export meta.

## Role
Development and validation tool only. Production work lives in the Kynex fork (see experiments/kynex_pr/CONSOLIDATION.md).

## What v3 is
Runs MediaPipe Pose Full once, then compares two gate strategies on identical frames:
- **BASELINE (Kynex-equivalent):** One-Euro smoothing + 3D world-landmark angles + pause-on-hidden + raw-visibility confidence + first-detection subject. Approximates Kynex's techniques — NOT Kynex's actual code.
- **IMPROVED:** + soft confidence (spike rejection) + short-horizon occlusion estimation (estimated landmarks tagged, conf<0.5, barred from clinical use) + smart subject selection.
Side-by-side metrics, landmark-status overlay (observed/estimated/rejected), subject-switch flash, scenario tagging, per-frame CSV (both pipelines + per-joint status/conf/coords) + summary JSON.

## Verified live (window.__selfcheck on the deployed app)
5 exercises; occlusion → estimated (conf 0.393, non-clinical=true); teleport → conf 0 (rejected); 3D angle math OK. Only console error = favicon 404 (benign).

## Privacy / scope
All inference on-device; only model libraries + weights are fetched. No upload/telemetry. Exports are local files. Measures model output / algorithm behaviour, NOT clinical accuracy. Public-but-unlisted URL (hobby plan); delete the Vercel project to take offline.

## Canonical source
Repo `experiments/cv_app/index.html` is canonical; the deployed copy is a whitespace-trimmed equivalent. Improved algorithms mirror the PR-ready TS in `experiments/cv_improvements/`. Redeploy = re-run a Vercel deployment of index.html to project `msk-cv-bench` (production). No Kynex change.
