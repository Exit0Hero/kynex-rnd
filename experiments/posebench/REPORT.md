# Pose-model benchmark, day 1 (EXPLORATORY; RECORDED VIDEO; no ground truth)

No manifest was frozen before this run (POSE_BENCHMARK_CRITERIA.md section 4), so it can rank models but cannot promote
one. Accuracy is not measured (no ground truth): low jitter means steadier, not more correct. 18 clips = 6 development
subjects (010, 013, 014, 018, 019, 021) x front/diagonal/side squats. Sealed data: 0 accesses (access_log.txt checked).
Run 1 and run 2 identical for all 10 desktop models. Full tables: results/tables.md; per clip: results/per_clip.csv.

| model | jitter (per-mille body height) | diff vs mp_full [95% CI] | 2D bone CV still/moving | L/R ratio SD moving | all-12 joints (side) | points | 3D | in-run ms* | MB |
|---|---|---|---|---|---|---|---|---|---|
| mp_heavy | 3.09 | -0.71 [-0.92,-0.49] | .068/.124 | .140 | 0% | 33 | yes | 169 | 30 |
| mp_full (current app model) | 3.80 | 0 | .070/.126 | .142 | 0% | 33 | yes | 82 | 9 |
| rtmo_s | 4.10 | +0.30 [+0.09,+0.54] | .066/.123 | .132 | 71% | 17 | no | 309 | 73 |
| rtmpose_m_halpe26 | 4.19 | +0.40 [+0.17,+0.61] | .065/.125 | .147 | 99% | 26 | no | 39 | 103 |
| rtmpose_m_body7 | 4.22 | +0.42 [+0.22,+0.59] | .065/.132 | .146 | 97% | 17 | no | 62 | 101 |
| mp_lite | 4.28 | +0.48 [+0.17,+0.80] | .075/.138 | .157 | 0% | 33 | yes | 46 | 6 |
| rtmpose_s_halpe26 | 4.66 | +0.86 [+0.68,+1.13] | .067/.135 | .155 | 95% | 26 | no | 54 | 43 |
| rtmpose_s_body7 | 5.25 | +1.45 [+1.24,+1.75] | .076/.146 | .201 | 88% | 17 | no | 80 | 41 |
| movenet_thunder | 5.35 | +1.55 [+1.31,+1.83] | .072/.129 | .155 | 63% | 17 | no | 56 | 24 |
| movenet_lightning | 7.07 | +3.27 [+2.84,+3.67] | .079/.131 | .146 | 69% | 17 | no | 16 | 9 |

*In-run timing on a shared desktop CPU: rough order only. Mobile speed is unmeasured (PHYSICAL item).

Findings
- Browser MediaPipe (mp_full_web) matches desktop mp_full (jitter 3.81, diff +0.01 [-0.08,+0.08]).
- Only MediaPipe gives 3D/depth: 3D bone CV 0.045 still / 0.072 moving (full), 0.043 / 0.071 (heavy).
- Side view: MediaPipe marks the far leg low-visibility; RTM/MoveNet return the far leg with high scores (far knee/ankle
  mean 0.99 rtmo_s vs 0.51 mp_full). Which is right cannot be decided without ground truth.
- Forearm is the least consistent segment for every model (still CV 0.13-0.16). L/R identity swaps 0-0.98 per 1000 frames.
- Partial-body (cropped) tracking was NOT tested: every clip shows the whole body.
- Licences: MediaPipe and MoveNet Apache-2.0; RTMPose/RTMO/Halpe weights not verified (Halpe may be research-only).

Ranked shortlist (ranking only, no promotion)
1. mp_heavy: lowest jitter in every view, best 3D consistency, keeps 3D and occlusion flags. About 2x mp_full time and
   30 MB: needs clean timing and a phone test.
2. rtmpose_m_halpe26: best joint coverage, 26 points incl. heels, toes, head top. Worse jitter than mp_full, no 3D, needs
   a person detector, 103 MB, licence unchecked. Candidate 2D foot/head supplement, not a replacement.
3. mp_full: current model; nothing here justifies replacing it.

Canonical schema: schema/canonicalLandmarks.ts, adapters fromMediaPipe33, fromCoco17, fromMoveNet, fromHalpe26
(8 node tests). Missing points absent (never zero), low confidence flagged not dropped, derived points marked.

Next (needs a frozen manifest first): partial-body clips; clean CPU timing; phone timing of mp_heavy vs mp_full.
