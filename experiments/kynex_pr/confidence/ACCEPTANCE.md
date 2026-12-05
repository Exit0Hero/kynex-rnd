> **SUPERSEDED 2026-12-05 — not to be submitted.** A head-to-head against Kynex M1 found two defects these tests missed (medium-spike lockout, permanent lockout on genuine relocation). See ../CONSOLIDATION.md.

# PR #1 — Landmark confidence for Kynex's motion engine · acceptance criteria

**Status:** validated in isolation; **NOT submitted** (awaiting collaboration/IP authorisation). No Kynex
branch, fork, or push exists. This folder is independently owned code; it contains no Kynex source.

## What this PR does (scope — one capability only)
Adds a per-landmark **soft confidence** that down-weights a joint when it is reported "visible" but has
*teleported* far from where its own recent velocity predicted it (a bad MediaPipe detection). It is wired
into the existing visibility gate so such a frame is skipped instead of feeding a false angle. It does
**not** touch rep logic, ROM, faults, smoothing, or subject selection (those are separate, later PRs).

## Files
| File | Role |
|---|---|
| `confidence.ts` | `LandmarkConfidence` — host-agnostic, no deps. Becomes `lib/motion/src/confidence.ts`. |
| `integration.ts` | Confidence-aware supersets of `geometry.visibility()` / `hiddenLandmarks()` with one optional `conf?` param. Becomes the new bodies of those two functions. |
| `confidence.test.ts` | Unit + behaviour + regression (standalone). |
| `kynex-regression.test.ts` | Regression **against Kynex's actual `geometry.ts`** (clone via `KYNEX_SRC`). |

## Integration point (minimal diff, once authorised)
1. Add `conf?: number[]` as the trailing param of `visibility()` and `hiddenLandmarks()` in
   `lib/motion/src/geometry.ts` (bodies = `integration.ts`). With `conf` omitted → identical to today.
2. In `Tracker` (`lib/motion/src/tracker.ts`): hold one `LandmarkConfidence`, `reset()` it in `reset()`,
   compute `const conf = this.conf.update(f)` once in `step()`, and pass `conf` to the two gate calls at
   `tracker.ts:404` (`visibility`) and `:407` (`hiddenLandmarks`). Nothing else changes.

## Acceptance criteria (all MUST hold) — and current results
| # | Criterion | Target | Result |
|---|---|---|---|
| A1 | **No-op vs the ACTUAL Kynex engine on clean frames**: confidence-aware gate === stock `visibility`/`hiddenLandmarks` | 0 divergent frames / 300 | **0 / 300 — PASS** |
| A2 | **Pure signature extension**: with `conf` omitted, both functions byte-identical to stock | 240/240 frames | **240 / 240 — PASS** |
| A3 | **Spike closed**: a "visible-but-teleported" required joint is hidden by the gate (stock keeps it) | hidden by ours, kept by stock | **PASS** |
| A4 | **Recovers**: after a one-frame spike, a joint returning to track regains full confidence | ≤1 frame | **PASS (next frame)** |
| A5 | **Clinical floor**: a spiked joint's confidence drops below 0.5 so it cannot feed ROM/reps/faults | < 0.5 | **PASS (→ 0)** |
| A6 | **Clean static & fast-smooth motion unchanged**: soft confidence === raw visibility | exact | **PASS** |

Run: `KYNEX_SRC=<path>/kynex/lib/motion/src node --test` → **9 tests, 9 pass** (5 standalone + 4 against-engine).
Without `KYNEX_SRC` the 4 against-engine tests skip and the 5 standalone tests pass — the suite is portable.

## Real-device evidence (iQOO Neo 9, squat + person-entering, 474 frames)
From the exported run (`cvbench3_squat_person_entering`), corroborating A1 on live data:
- Baseline produced **47** valid clinical angles; improved produced **48**; the **47 shared angles were identical**.
  → confidence/occlusion changed **no** clinical measurement — consistent with "no-op on clean input".
- Tracking continuity rose 8.41% → 12.52% and interruptions fell 25 → 18, but **this is tracking-continuity
  only, explicitly NOT a clinical-accuracy claim.** ROM was identical (87.61°) in both pipelines.

## Non-goals / guardrails
- Not a clinical-accuracy improvement; synthetic + single-device data only.
- Estimated/low-confidence landmarks remain barred from rep completion, ROM, and fault cues.
- One capability per PR: occlusion handling and subject selection are **not** in this PR.
