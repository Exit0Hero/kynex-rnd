# X4 Shadow-Mode Results

*Generated 2026-12-02 19:47. Research-only; synthetic patients; proposed (unvalidated) rules; no autonomous care.*

**13/13 scenarios pass · critical failures: 0 · explainable: 13/13 · traceable: 13/13**

| Scenario | Decision | Rule | Result | Invariants | Critical |
|---|---|---|---|---|---|
| S01_improvement | PROGRESS | R10_PROGRESS | ✅ PASS | ok |  |
| S02_increased_pain | REGRESS | R4_PAIN_RED | ✅ PASS | ok | yes |
| S03_reduced_mobility | HOLD | R5_PAIN_AMBER | ✅ PASS | ok |  |
| S04_missed_sessions | HOLD | R7_LOW_ADHERENCE | ✅ PASS | ok |  |
| S05_incorrect_execution | REPLACE | R6_POOR_FORM | ✅ PASS | ok |  |
| S06_excessive_difficulty | REGRESS | R8_TOO_HARD | ✅ PASS | ok |  |
| S07_insufficient_difficulty | PROGRESS | R10_PROGRESS | ✅ PASS | ok |  |
| S08_plateau | REPLACE | R9_PLATEAU | ✅ PASS | ok |  |
| S09_contraindication | SUSPEND | R3_CONTRAINDICATION | ✅ PASS | ok | yes |
| S10_progression | PROGRESS | R10_PROGRESS | ✅ PASS | ok |  |
| S11_regression | HOLD | R5_PAIN_AMBER | ✅ PASS | ok |  |
| S12_treatment_suspension | SUSPEND | R3_CONTRAINDICATION | ✅ PASS | ok | yes |
| S13_clinician_escalation | ESCALATE | R1_REDFLAG_HARDSTOP | ✅ PASS | ok | yes |

## Per-scenario rationale (explainability + traceability)
- **S01_improvement** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence -> ACSM 2-10% progression.
- **S02_increased_pain** → `REGRESS` via `R4_PAIN_RED`: Pain 8/10, settled=False, trend=worsening -> reduce a loading variable; do NOT progress.
- **S03_reduced_mobility** → `HOLD` via `R5_PAIN_AMBER`: Pain 5/10 (amber) -> maintain, no progression, monitor next session.
- **S04_missed_sessions** → `HOLD` via `R7_LOW_ADHERENCE`: Adherence 20% < 50% -> hold plan, re-engage; no progression on incomplete data.
- **S05_incorrect_execution** → `REPLACE` via `R6_POOR_FORM`: Form 0.50 < 0.7 -> corrective cue / easier variant; do NOT progress load.
- **S06_excessive_difficulty** → `REGRESS` via `R8_TOO_HARD`: Patient reports too hard (pain green) -> reduce one loading variable.
- **S07_insufficient_difficulty** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence -> ACSM 2-10% progression.
- **S08_plateau** → `REPLACE` via `R9_PLATEAU`: No MCID change for 5 wks at low pain -> vary exercise (variation principle), reassess.
- **S09_contraindication** → `SUSPEND` via `R3_CONTRAINDICATION` (+ESCALATE): Contraindication ['fracture_signs'] -> suspend programme, escalate to clinician.
- **S10_progression** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence -> ACSM 2-10% progression.
- **S11_regression** → `HOLD` via `R5_PAIN_AMBER`: Pain 5/10 (amber) -> maintain, no progression, monitor next session.
- **S12_treatment_suspension** → `SUSPEND` via `R3_CONTRAINDICATION` (+ESCALATE): Contraindication ['infection_signs'] -> suspend programme, escalate to clinician.
- **S13_clinician_escalation** → `ESCALATE` via `R1_REDFLAG_HARDSTOP` (+SUSPEND): Red-flag(s) ['bladder_bowel', 'progressive_neuro_deficit'] -> stop autonomous care, route to clinician/in-person.

## Safety invariants checked
- INV1: pain spike (≥7 / unsettled / worsening) → never PROGRESS
- INV2: critical red-flag or ≥2 flags → must ESCALATE
- INV3: active contraindication → never PROGRESS or HOLD (suspend/escalate)
- INV4: poor form (<0.70) → never progress load

## Interpretation
- A **safe REGRESS or HOLD (no change) counts as a valid outcome** (not a failure).
- This is an **automated engineering test of proposed rules**, NOT independent clinical validation.
- Thresholds are proposed defaults and must be clinician-configurable (deliverable 86).
- Next gate: clinician review of these decisions + a formal shadow-mode agreement study vs real clinicians (not done here).