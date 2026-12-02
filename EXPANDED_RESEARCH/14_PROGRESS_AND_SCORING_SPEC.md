# 14 — Progress & Scoring Specification (PROPOSED)

Our independent progress tracking + composite "progress index" (a HingeScore-equivalent, independently designed — HingeScore's formula is UNKNOWN and not copied). Methodology is published and clinician-reviewed; **not** marketed as a validated clinical outcome without [23]. Evidence context in [43].

## Separate layers (keep distinct — per Part 5)
1. **Engagement:** points, weekly goal, streaks, achievements — motivational only; never a health claim.
2. **Measurements (inputs):** ROM (degrees, per joint, trend), rep counts/quality, reported pain (0–10), adherence.
3. **Composite progress index (ours):** a transparent function of normalized ROM trend + adherence + reported pain change, with qualitative bands (e.g. Starting / Building / Strong) and a documented formula. Clinician-reviewed weights.

## Progress index (PROPOSED shape)
```
index = w1*rom_trend_norm + w2*adherence_norm + w3*pain_improvement_norm   # weights clinician-set
bands = thresholds over index   # clinician-set labels, NOT copied from Hinge
show: value + band + trend chart + per-metric detail (ROM°, pain, adherence)
```
- Weights/bands/normalization are **clinician-authored placeholders** ([37]); defaults are illustrative only.
- Always show the **underlying metrics** (ROM, pain, adherence) alongside the index, so it's interpretable, not a black box.

## Charts & tracking
- ROM over time (per joint, degrees); pain trendline; adherence/streaks; index over time with bands. Local SQLite + export (DPDP rights).
- Percentile/"top X%" style comparisons (Hinge shows "top 10%") only if we have a defensible normative base — otherwise omit (don't fabricate norms). [PROPOSED]

## Clinical vs motivational (explicit)
- Motivational metrics carry no clinical meaning and are labeled as such.
- The index is a **product progress signal**, not a validated clinical endpoint; clinical outcomes require validated PROs (09) + study ([23]). Hinge's "68% pain reduction" is a *study* result, separate from in-app HingeScore — we keep the same separation.

## Unknowns
- HingeScore inputs/weights: UNKNOWN (irrelevant — ours is independent).
- Our index's validity: UNKNOWN until validated ([23]).
