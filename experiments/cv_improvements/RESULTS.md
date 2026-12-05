# CV improvements — experimental results (current vs proposed)

**2026-12-05.** Isolated, Kynex-compatible TypeScript bench comparing **current** vs **proposed** for three interconnected capabilities over **identical synthetic recordings with known ground truth**. Run: `node bench.ts` (+ `node --test`). **Honest scope: synthetic ground truth measures ALGORITHM behaviour, NOT clinical accuracy** — real recordings + goniometer (x1_cv) are required before any improvement is claimed or submitted.

## Measured results (from `BENCH_RESULTS.txt` / `.json`)
| Scenario | Continuity cur→prop | Obs. angle err cur→prop | Estimated frames (maxConf) | Reps cur/prop/true | False corrections |
|---|---|---|---|---|---|
| joint_occlusion | 97.2→98.0% | 0.00→0.00° | 7 (0.392) | 6/6/6 | 0 |
| partial_visibility | 88.0→88.4% | 0.00→0.00° | 0 | 5/5/6 | 0 |
| rapid_movement | 93.9→96.3% | 0.00→0.00° | 5 (0.392) | 5/5/6 | 0 |
| poor_lighting | 0.0→0.0% | NaN (all paused) | 0 | 0/0/6 | 0 |
| tracking_interruption | 98.4→99.2% | 0.00→0.00° | 4 (0.392) | 6/6/6 | 0 |
| **confidence_spike** | 100→99.2% | **0.87→0.00°** | 4 (0.392) | 6/6/6 | 0 |

| Multi-person scenario | Subject switches cur→prop | Correct-subject cur→prop |
|---|---|---|
| person_enters (smaller side intruder) | 0→0 | 100→100% |
| wrong_subject_bait (intruder briefly larger+central+first) | 2→2 | 94.0→**95.6%** |

**Latency:** proposed algorithm overhead ≈ 0.005–0.024 ms/frame (negligible; not device FPS).
**Safety invariants:** ✅ all held — estimated landmarks always conf<0.5 and non-clinical; no inflated clinical reps; **0** corrections on estimated joints; observed-angle error unchanged (<1°); subject correctness never worse. Unit tests (`engine.test.ts`): 4/4 pass.

## Honest verdict per capability
- **Confidence estimation (OPP-2): a genuine, demonstrated win.** On a "visible-but-teleported" joint (a bad detection that reports high visibility), the current path lets it corrupt the angle (**0.87° error**) while the proposed soft-confidence rejects it (**0.00°**). Cheap, additive, safe. **Strongest candidate.**
- **Occlusion handling (OPP-1): modest, promising, but NOT proven.** Continuity rises a little (97→98 / 94→96 / 98→99%) with estimated landmarks safely barred from clinical use and no accuracy regression. **Caveat: synthetic motion is smooth, so extrapolation here is near-perfect (landmark error ≈0); real movement is harder.** Needs real-clip + goniometer validation before any claim — the estimated-landmark error on real occlusion is the deciding number.
- **Subject selection (OPP-3): marginal on these baits.** Equal on the easy case; +1.6pp on the aggressive bait (hysteresis helps a little, but a 15-frame larger-central intruder legitimately tempts any size/centrality heuristic). A stronger identity-persistence/track-association approach would be needed for a clear win.
- **Poor lighting: no improvement (honest negative).** Uniformly low visibility (<0.5 floor) pauses both. This points to a **confidence-aware visibility floor** as the real lever for dim conditions — a separate follow-up, not claimed here.

## Mapping to Kynex (where a validated winner would go — small PRs; see 114/115)
- Confidence → a `confidence()` helper in `lib/motion/src/geometry.ts`, consumed in `tracker.ts` metric gate (OPP-2).
- Occlusion → a bounded-extrapolation layer between `filters.ts` (smoother) and `tracker.ts` visibility gate, with estimated landmarks tagged and excluded from rep/ROM/fault (OPP-1).
- Subject selection → `numPoses>1` + selection in `artifacts/web/src/lib/pose.ts` (OPP-3).
All shapes mirror Kynex (`PoseFrame`, landmark indices, `angle` math) and reuse its helpers — no new deps.

## Next (before any PR)
1. Record the real scenarios on the iQOO (occlusion, 2nd person, dim light) + goniometer; re-run the comparison on **real** landmark streams (replace the synthetic generator with recorded frames — the bench already accepts `PoseFrame[]`/`MultiFrame[]`).
2. Promote **only** capabilities that beat current on real data **without** accuracy regression. Confidence is the likeliest first PR; occlusion needs the real-occlusion error number; subject selection needs a stronger method or is deprioritised.
3. No PR until the collaboration agreement (Gate 0) and real-data evidence exist. No Kynex change here.
