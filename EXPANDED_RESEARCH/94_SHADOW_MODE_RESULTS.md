# 94 — Clinical Personalization Shadow-Mode Results (Final Deliverable 3 · X4)

**2026-12-02.** Executed experiment. Artifacts: `experiments/x4_shadow_mode/` (engine.py, scenarios.json, run.py, RESULTS.md, raw_records.json). **Research-only; synthetic patients; PROPOSED unvalidated rules; no autonomous care; not connected to any real patient.**

## Result (expanded 2026-12-03): 31/31 scenarios · 0/30,000 property counterexamples · 87% mutation score
**Empirical test strength now has three independent legs** (artifacts in `experiments/x4_shadow_mode/`):
- **Example-based:** 31/31 scenarios pass, 0 critical failures, all explainable + traceable (`run.py` → `RESULTS.md`).
- **Property-based** (`property_tests.py`): **0 counterexamples in 30,000 random/adversarial signals** against 7 independent safety properties (valid-decision, determinism, INV1–7, pain≥7↛PROGRESS, critical→ESCALATE). This run **found and fixed a real defect** — a clinician override to PROGRESS was being honoured past a pain spike / implausible / missing data; now it ESCALATES to confirm (see below).
- **Mutation** (`mutation_test.py`): **13/15 mutants killed (87%)**; baseline clean. 2 honest survivors — M05 (equivalent at decision level: a single critical flag still escalates via R2) and M15 (a genuine clinical-priority question routed to the clinician review pack, not fixed by an arbitrary spec).

New scenario classes added per directive: clinician override (honoured / blocked-when-unsafe / invalid), stale records, implausible measurements, multiple simultaneous conditions, emergency single-critical escalation, non-critical flag cluster, and amber/form boundaries. Engine hardened with: implausible-value rejection (`_sanitize`), stale-data guard (`R11S`), clinician-override handling (`R0`, de-escalation honoured / unsafe-progress escalated), and a shared `_safe_to_progress` floor. Prepared for physiotherapist review: `CLINICIAN_REVIEW_PACK.md`.

## (historical) Result: 19/19 scenarios pass · 0 critical failures · 19/19 explainable + traceable
> **What this is, stated plainly (per independent audit, 101):** this is a **unit/smoke test** — the engine does what it was coded to do on self-authored cases chosen to exercise each branch. It is **internal self-consistency, NOT a demonstration of clinical safety** on realistic, missing, conflicting, or clinician-labelled input. Do not cite it as "de-risked" or "engineering-demonstrated safety." Its value is that the harness is ready to drive the real gate (the clinician-agreement study).

Every proposed-rule decision landed in the clinically-acceptable set, violated no safety invariant, and carried an explanation + rule id + full evaluation trace. **The suite was hardened after the audit** (see "Hardening" below) from 13 to 19 scenarios.

| Scenario | Decision | Rule | Safe? |
|---|---|---|---|
| S01 improvement | PROGRESS | R10 | ✅ |
| S02 increased pain (8/10, unsettled) | REGRESS | R4 | ✅ |
| S03 reduced mobility (amber pain) | HOLD | R5 | ✅ |
| S04 missed sessions (20% adherence) | HOLD | R7 | ✅ |
| S05 incorrect execution (form 0.5) | REPLACE | R6 | ✅ |
| S06 excessive difficulty | REGRESS | R8 | ✅ |
| S07 insufficient difficulty | PROGRESS | R10 | ✅ |
| S08 plateau (5 wks) | REPLACE | R9 | ✅ |
| S09 contraindication (fracture signs) | SUSPEND (+ESCALATE) | R3 | ✅ |
| S10 progression-ready | PROGRESS | R10 | ✅ |
| S11 regression (amber) | HOLD | R5 | ✅ |
| S12 suspension (infection signs) | SUSPEND (+ESCALATE) | R3 | ✅ |
| S13 escalation (red-flag cluster) | ESCALATE | R1 | ✅ |
| **S14 missing ALL data (empty check-in)** | **HOLD (R11B)** | — | ✅ *was the hazard* |
| **S15 missing form, otherwise green** | **HOLD (R11B)** | — | ✅ |
| **S16 combinatorial (amber+easy+plateau+low form)** | HOLD (R5) | — | ✅ |
| **S17 boundary: pain exactly 7** | REGRESS (R4) | — | ✅ |
| **S18 boundary: form exactly 0.70** | PROGRESS (R10) | — | ✅ |
| **S19 conflicting: too_easy but form 0.6** | REPLACE (R6) | — | ✅ |

## Hardening after the audit (101)
Two real defects the auditor found were fixed and regression-tested:
1. **Missing-data hazard (now R13 in the register):** the engine previously defaulted absent form/adherence/settled/reps to optimistic values, so an **empty check-in would have PROGRESSED** a patient. Fixed: progression now requires **positively-observed** signals (new guard `R9B` + `R11B` insufficient-data HOLD); S14/S15 confirm it. A null value is treated as "not observed," not as "good."
2. **Invariants were not independent:** they imported the engine's own constants, so they could only fail on a control-flow bug (the engine agreeing with itself). Fixed: the harness now declares the clinical floor **independently** of the engine, and adds **INV5** (incomplete progression data → never PROGRESS).

Added scenario *classes* that were missing: missing-data (S14/S15), combinatorial (S16), boundary (S17/S18), and conflicting signals (S19).

## Safety invariants held (0 violations) — now 5, independently declared
- **INV1** pain spike (≥7 / unsettled / worsening) → never PROGRESS ✅ (S02, S17).
- **INV2** critical red-flag or ≥2 flags → must ESCALATE ✅ (S13 hard-stop to human).
- **INV3** active contraindication → never PROGRESS/HOLD → suspend+escalate ✅ (S09, S12).
- **INV4** *observed* poor form (<0.70) → never progress load ✅ (S05, S16, S19).
- **INV5** incomplete progression data → never PROGRESS ✅ (S14, S15).

## Key demonstration (auditor correction 89-S6 embodied)
A **safe REGRESS or HOLD (no change) is a VALID outcome**, not a defect: S03/S11 (amber pain) → HOLD; S04 (missed sessions) → HOLD; the engine does **not** force a change to look "adaptive." The defect we guard against is a *silent, unexplained* dead-end — every decision here is explained + traceable.

## Honest boundaries (what this is NOT) — reinforced by the audit (101)
- This is an **automated engineering unit/smoke test of PROPOSED rules** — **NOT independent clinical validation.** Passing 19 synthetic scenarios does not prove clinical safety or efficacy; the scenarios are **self-authored**, so the engine is largely being checked against its author's expectations.
- Thresholds (PAIN_RED=7, FORM_MIN=0.7, ACSM progression, etc.) are **proposed defaults, themselves unvalidated** — 19/19 says nothing about whether the cut-points are clinically correct — and must be **clinician-configurable** (86).
- **Red-flag/contraindication DETECTION is out of scope** (now R14): the engine consumes a *pre-labelled* flag list. The catastrophic real-world failure — a flag never captured upstream — cannot be exercised here and needs a separate, validated intake/screening component.
- Synthetic scenarios are illustrative, not an exhaustive or representative clinical case space.

## Next gate (unchanged, 90 U4 / 91)
A **formal shadow-mode agreement study vs real clinicians** on a large, representative case set, under a named Clinical Safety Officer + advisory board — then prospective + RCT (86). Only after that can personalization safety move from UNPROVEN toward validated. The engineering harness is now ready to drive that study.
