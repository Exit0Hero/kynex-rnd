# CV Test Bench — deployment record

**Live:** https://msk-cv-bench.vercel.app  ·  Vercel project `msk-cv-bench` (team exit0heros-projects).
**Current: v3.1 — diagnostics fixes + ablation toggles** (deployed 2026-12-05, deploy id dpl_7Vp1LE6yiESaqVCFR4gD4bCwmwFz; live file hash-verified identical to repo; live `__selfcheck` passed).
Previous: v3 dpl_3XikKmK2kjx3BwWfWTdzHv6Hb1Dv.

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
