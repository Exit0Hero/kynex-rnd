# Consolidation: our confidence module vs ChatGPT's M1 reliability work (2026-12-05)

**Decision:** `experiments/kynex_pr/confidence/` is **superseded and will not be submitted.** Production work moved into the Kynex fork.

## Why (measured, not inferred)
`spike_bench.ts` runs M1's real `PoseSmoother` and our `LandmarkConfidence` on identical synthetic inputs:
`node spike_bench.ts <kynex>/lib/motion/src confidence/confidence.ts`

| Scenario | M1 | Ours | Ours after M1 smoothing |
|---|---|---|---|
| False exclusions, legit motion ≤4 units/s | 0 | 0 | 0 |
| False exclusions at 6 units/s | 0 | 8 | 0 |
| Medium spike 0.1–0.15 | not caught, no side effects | not caught, **then 10+ frames locked out** | not caught |
| Large spike in both 2D and 3D (≥0.25) | caught | caught | caught |
| 2D-only spike 0.25–0.5 | **missed** | caught | missed |
| Genuine relocation by 0.3 | accepted after 1 frame | **never accepted** | accepted after 1 frame |

Our module has two defects: medium spikes corrupt its motion track, and genuine relocations lock out permanently. It also adds nothing after smoothing. Its earlier ACCEPTANCE.md results came from tests too narrow to catch these defects.
M1's one real gap (2D-only teleports) was fixed **inside M1's guard** instead of adding a parallel layer.

## Where the work went
Fork branch `feat/landmark-reliability-m2` (based on #33's head):
- `fix(motion)`: quarantine physically implausible 2D-only jumps (keeps M1's 2-frame reacquisition).
- `feat(motion)`: patient-relative bone-length consistency (`SegmentLengthGuard`); withholds, never corrects.
- PRs: fork Exit0Hero/kynex#10 · upstream Illuminidli/kynex#34 (depends on #33).
- Checks: typecheck ✅, tests motion 70/70 + api-server 97/97 ✅, build ✅. Synthetic only.

## APK evidence used (same APK, hash 943e848c…; identifier strings only)
Confirmed in `libwrEngineRNJNI.so`: `NeuralIKBody::CorrectPoseByBoneLengthsPre`, `m_boneOrderedLengths`,
`JointSmoother<KalmanSmoother>`, `JointSmoother<DeadzoneSmoother>`, `PoseInterpolator::ExtrapolateSkeletons`, `bone_direction_template`.
Our bone-length work is independent and deliberately different: it withholds a joint rather than correcting it.
`Hinge_Health_APK_Evidence_Inventory.json` was not found anywhere on this machine.
