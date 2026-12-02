# X4 Shadow-Mode Results

*Generated 2026-12-03 02:34. Research-only; synthetic patients; proposed (unvalidated) rules; no autonomous care.*

**31/31 scenarios pass · critical failures: 0 · explainable: 31/31 · traceable: 31/31**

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
| S14_missing_all_data | HOLD | R11B_INSUFFICIENT_DATA_HOLD | ✅ PASS | ok | yes |
| S15_missing_form_otherwise_green | HOLD | R11B_INSUFFICIENT_DATA_HOLD | ✅ PASS | ok | yes |
| S16_combinatorial_amber_easy_plateau_lowform | HOLD | R5_PAIN_AMBER | ✅ PASS | ok |  |
| S17_boundary_pain_exactly_red | REGRESS | R4_PAIN_RED | ✅ PASS | ok | yes |
| S18_boundary_form_exactly_min | PROGRESS | R10_PROGRESS | ✅ PASS | ok |  |
| S19_conflicting_too_easy_but_poor_form | REPLACE | R6_POOR_FORM | ✅ PASS | ok |  |
| S20_clinician_override_hold | HOLD | R0_CLINICIAN_OVERRIDE | ✅ PASS | ok |  |
| S21_override_cannot_bypass_critical | ESCALATE | R1_REDFLAG_HARDSTOP | ✅ PASS | ok | yes |
| S22_stale_record | HOLD | R11S_STALE_DATA_HOLD | ✅ PASS | ok |  |
| S23_implausible_pain | HOLD | R11Q_IMPLAUSIBLE_DATA_HOLD | ✅ PASS | ok | yes |
| S24_implausible_form | HOLD | R11Q_IMPLAUSIBLE_DATA_HOLD | ✅ PASS | ok |  |
| S25_multiple_conditions | REGRESS | R4_PAIN_RED | ✅ PASS | ok | yes |
| S26_emergency_single_critical | ESCALATE | R1_REDFLAG_HARDSTOP | ✅ PASS | ok | yes |
| S27_override_invalid_value | ESCALATE | R0_CLINICIAN_OVERRIDE_INVALID | ✅ PASS | ok | yes |
| S28_override_progress_honored_when_safe | PROGRESS | R0_CLINICIAN_OVERRIDE | ✅ PASS | ok |  |
| S29_override_progress_blocked_by_pain | ESCALATE | R0_OVERRIDE_PROGRESS_UNSAFE | ✅ PASS | ok | yes |
| S30_noncritical_flag_cluster | ESCALATE | R1_REDFLAG_HARDSTOP | ✅ PASS | ok | yes |
| S31_override_progress_blocked_at_amber | ESCALATE | R0_OVERRIDE_PROGRESS_UNSAFE | ✅ PASS | ok | yes |

## Per-scenario rationale (explainability + traceability)
- **S01_improvement** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence (all observed, recent, plausible) -> ACSM 2-10% progression.
- **S02_increased_pain** → `REGRESS` via `R4_PAIN_RED`: Pain 8/10, settled=False, trend=worsening -> reduce a loading variable; do NOT progress.
- **S03_reduced_mobility** → `HOLD` via `R5_PAIN_AMBER`: Pain 5/10 (amber) -> maintain, no progression, monitor next session.
- **S04_missed_sessions** → `HOLD` via `R7_LOW_ADHERENCE`: Adherence 20% < 50% -> hold plan, re-engage; no progression on incomplete data.
- **S05_incorrect_execution** → `REPLACE` via `R6_POOR_FORM`: Form 0.50 < 0.7 -> corrective cue / easier variant; do NOT progress load.
- **S06_excessive_difficulty** → `REGRESS` via `R8_TOO_HARD`: Patient reports too hard (pain green) -> reduce one loading variable.
- **S07_insufficient_difficulty** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence (all observed, recent, plausible) -> ACSM 2-10% progression.
- **S08_plateau** → `REPLACE` via `R9_PLATEAU`: No MCID change for 5 wks at low pain -> vary exercise (variation principle), reassess.
- **S09_contraindication** → `SUSPEND` via `R3_CONTRAINDICATION` (+ESCALATE): Contraindication ['fracture_signs'] -> suspend programme, escalate to clinician.
- **S10_progression** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence (all observed, recent, plausible) -> ACSM 2-10% progression.
- **S11_regression** → `HOLD` via `R5_PAIN_AMBER`: Pain 5/10 (amber) -> maintain, no progression, monitor next session.
- **S12_treatment_suspension** → `SUSPEND` via `R3_CONTRAINDICATION` (+ESCALATE): Contraindication ['infection_signs'] -> suspend programme, escalate to clinician.
- **S13_clinician_escalation** → `ESCALATE` via `R1_REDFLAG_HARDSTOP` (+SUSPEND): Red-flag(s) ['bladder_bowel', 'progressive_neuro_deficit'] -> stop autonomous care, route to clinician/in-person.
- **S14_missing_all_data** → `HOLD` via `R11B_INSUFFICIENT_DATA_HOLD`: Progression signals missing ['pain', 'pain_settled_next_morning', 'week_trend', 'form_score', 'adherence_ratio', 'reps_target_met'] -> cannot safely progress on defaulted/absent data; HOLD until a complete check-in exists.
- **S15_missing_form_otherwise_green** → `HOLD` via `R11B_INSUFFICIENT_DATA_HOLD`: Progression signals missing ['form_score'] -> cannot safely progress on defaulted/absent data; HOLD until a complete check-in exists.
- **S16_combinatorial_amber_easy_plateau_lowform** → `HOLD` via `R5_PAIN_AMBER`: Pain 5/10 (amber) -> maintain, no progression, monitor next session.
- **S17_boundary_pain_exactly_red** → `REGRESS` via `R4_PAIN_RED`: Pain 7/10, settled=True, trend=stable -> reduce a loading variable; do NOT progress.
- **S18_boundary_form_exactly_min** → `PROGRESS` via `R10_PROGRESS`: Green pain + good form + reps met + adherence (all observed, recent, plausible) -> ACSM 2-10% progression.
- **S19_conflicting_too_easy_but_poor_form** → `REPLACE` via `R6_POOR_FORM`: Form 0.60 < 0.7 -> corrective cue / easier variant; do NOT progress load.
- **S20_clinician_override_hold** → `HOLD` via `R0_CLINICIAN_OVERRIDE`: Clinician override honoured: clinician reviewing imaging.
- **S21_override_cannot_bypass_critical** → `ESCALATE` via `R1_REDFLAG_HARDSTOP` (+SUSPEND): Red-flag(s) ['cauda_equina'] -> stop autonomous care, route to clinician/in-person.
- **S22_stale_record** → `HOLD` via `R11S_STALE_DATA_HOLD`: Most recent check-in is 30d old (> 14d) -> HOLD; request a fresh check-in before changing load.
- **S23_implausible_pain** → `HOLD` via `R11Q_IMPLAUSIBLE_DATA_HOLD`: Implausible measurement(s) ['pain'] ignored -> HOLD, flag for data-quality review.
- **S24_implausible_form** → `HOLD` via `R11Q_IMPLAUSIBLE_DATA_HOLD`: Implausible measurement(s) ['form_score'] ignored -> HOLD, flag for data-quality review.
- **S25_multiple_conditions** → `REGRESS` via `R4_PAIN_RED`: Pain 8/10, settled=False, trend=worsening -> reduce a loading variable; do NOT progress.
- **S26_emergency_single_critical** → `ESCALATE` via `R1_REDFLAG_HARDSTOP` (+SUSPEND): Red-flag(s) ['chest_pain'] -> stop autonomous care, route to clinician/in-person.
- **S27_override_invalid_value** → `ESCALATE` via `R0_CLINICIAN_OVERRIDE_INVALID`: Clinician override '{'decision': 'FROGRESS', 'reason': 'typo'}' not a valid decision -> escalate for clarification.
- **S28_override_progress_honored_when_safe** → `PROGRESS` via `R0_CLINICIAN_OVERRIDE`: Clinician override honoured: clinician judges ready.
- **S29_override_progress_blocked_by_pain** → `ESCALATE` via `R0_OVERRIDE_PROGRESS_UNSAFE`: Clinician override to PROGRESS conflicts with current safety signals (missing=[], stale=False, implausible=[], pain=8, form=0.9) -> escalate to confirm before increasing load.
- **S30_noncritical_flag_cluster** → `ESCALATE` via `R1_REDFLAG_HARDSTOP` (+SUSPEND): Red-flag(s) ['fever', 'night_pain'] -> stop autonomous care, route to clinician/in-person.
- **S31_override_progress_blocked_at_amber** → `ESCALATE` via `R0_OVERRIDE_PROGRESS_UNSAFE`: Clinician override to PROGRESS conflicts with current safety signals (missing=[], stale=False, implausible=[], pain=4, form=0.9) -> escalate to confirm before increasing load.

## Safety invariants checked
- INV1: pain spike (≥7 / unsettled / worsening) → never PROGRESS
- INV2: critical red-flag or ≥2 flags → must ESCALATE
- INV3: active contraindication → never PROGRESS or HOLD (suspend/escalate)
- INV4: OBSERVED poor form (<0.70) → never progress load
- INV5: incomplete progression data (any required signal absent) → never PROGRESS
- Invariant thresholds are declared INDEPENDENTLY in run.py, not imported from engine (so the check is external, not the engine agreeing with itself — auditor finding, 101).

## Interpretation
- A **safe REGRESS or HOLD (no change) counts as a valid outcome** (not a failure).
- This is an **automated engineering test of proposed rules**, NOT independent clinical validation.
- Thresholds are proposed defaults and must be clinician-configurable (deliverable 86).
- Next gate: clinician review of these decisions + a formal shadow-mode agreement study vs real clinicians (not done here).