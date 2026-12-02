# 66 — Parallel Development Plan

Foundational engineering that can proceed **now** without depending on unknown Hinge behavior (class **E** + client shell **A** from [65]), run in parallel with the authorized-access research ([63],[64]). **No production *clinical* functionality** and **no representing proposed behavior as Hinge's**. Still gated by Phase-0 ([28]) for anything clinical/shipping.

## Can proceed without Hinge unknowns (independent)
| Workstream | Why safe to start | Spec |
|---|---|---|
| **Research simulator** (local, fictional, mock backend) | self-contained, no Hinge dependency | [51],[52],[53] |
| **Camera/pose/rep/ROM engine** (our algorithms) | our own math; convergent-but-independent of Hinge ([62]) | [06],[10],[11],[12] (PoseFit base) |
| **Pure-logic + tests** (FSM, angles, smoothing, status) | deterministic, device-independent | PoseFit (16 tests green) |
| **App shell + navigation + session UI** | class-A patterns; our own design | [21],[42] |
| **Backend/DB scaffolding** (our schema) | our contracts, not Hinge's | [19],[20] |
| **Dynamic config platform** | our design | [58],[59] |
| **Local mock auth/eligibility** | no Hinge backend | [RESEARCH/06],[51] |
| **CI: typecheck/lint/test, SBOM/license** | hygiene | [25],[36] |
| **Accessibility scaffolding** | standards-based | [21] |

## Must wait (gated)
- Any **clinical** rule/content (assessments, thresholds, progression, prescriptions) → clinician authorship + validation ([37],[23]).
- Coaching/video/telemedicine → compliance ([RESEARCH/14]).
- Specialist programmes, device, ML personalization → later phases ([28]).
- Patent-sensitive features (rep/form/scoring) → **FTO first** ([24]).

## U12 Android build verification — status
- Re-attempted EAS build this phase → **blocked: EAS account permission mismatch** (logged-in user `411da8f6…` not authorized for the `action_kamen` project `f2f0609e…`). The session's EAS login changed since the project was created.
- **Not worked around** (no account switch / re-create without approval).
- **To unblock (your choice):** (a) `eas login` as the account that owns `action_kamen/posefit-mobile`, or (b) authorize re-creating the EAS project under the currently logged-in account, or (c) a local build (JDK 17 + Android SDK). Static verification (expo-doctor 20/20, prebuild, plugins, model) already passed ([POSE_APP_PLAN §U12]); only the native compile remains.
- PoseFit code is **unchanged** (research phase; dev paused).

## Parallel plan (sequencing)
1. **Now (independent):** build the research simulator ([51]) + harden PoseFit's pure-logic engine + app shell, behind feature flags, against the simulator — all class-E/A.
2. **Research track (parallel):** pursue authorized access ([63]); if granted, run the parity tests ([64]) to resolve class-C/D unknowns.
3. **Gate track:** clinical scope decision, patent FTO, licensing, clinician onboarding, U12 unblock.
4. **Converge:** once gates clear + (optionally) parity data arrives, proceed per roadmap ([28]) — re-score readiness ([55]).

## Guardrails
- Nothing clinical ships without [37]+[23]. Nothing labeled as Hinge behavior. Simulator outputs clearly SIMULATED/PROPOSED. Development approval still pending your review.
