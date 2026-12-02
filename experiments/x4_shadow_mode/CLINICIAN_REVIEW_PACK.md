# X4 Clinical Rules — Physiotherapist Review Pack

**For review by ≥2 qualified physiotherapists (DPT, ≥3 yrs MSK) + an MSK physician (per governance 97).** This pack presents the PROPOSED personalization rules and the test scenarios in clinician-readable form. **Automated test success (31/31 scenarios, 0/30000 property cases, 87% mutation score) is NOT clinical validation** — it shows the code does what it was specified to do, not that the specification is clinically correct. Your review is the gate that the automated work cannot replace.

## What we need from you
1. Confirm or correct each **rule** and its **priority order**.
2. Confirm or correct each **threshold** (these are proposed defaults, not evidence-derived constants).
3. Adjudicate the **open clinical questions** below (the automated testing surfaced them; it cannot resolve them).
4. Mark any scenario whose "clinically acceptable" outcome we have wrong.

## Proposed thresholds (all clinician-configurable)
| Name | Value | Meaning |
|---|---|---|
| PAIN_RED | 7/10 | at/above → regress a loading variable |
| PAIN_AMBER | 4/10 | amber band [4,7) → hold, no progression |
| FORM_MIN | 0.70 | CV form score below → don't progress; corrective/replace |
| ADHERENCE_MIN | 0.50 | below → hold (insufficient data to progress) |
| PLATEAU_WEEKS | 4 | no MCID change this long → vary/replace |
| STALE_DAYS | 14 | check-in older than this → too stale to progress on |

## Rules in priority order (first match wins)
1. **R1** ≥2 red flags OR any critical flag (cauda equina, bladder/bowel, saddle anaesthesia, progressive neuro deficit, chest pain, stroke signs) → **ESCALATE + SUSPEND** (absolute; cannot be overridden into continued care).
2. **R2** single non-critical red flag → **ESCALATE** for human review.
3. **R3** active contraindication (fracture/infection/DVT/acute tear…) → **SUSPEND + ESCALATE**.
4. **R0** clinician override → honoured if de-escalating; an override to **PROGRESS** must clear the safety floor, else **ESCALATE to confirm**; invalid directive → ESCALATE.
5. **R4** pain ≥7, or not settled next morning, or worsening weekly trend → **REGRESS**.
6. **R5** amber pain [4,7) → **HOLD** (monitor, no progression).
7. **R6** form <0.70 → **REPLACE** (corrective / easier variant).
8. **R7** adherence <50% → **HOLD** (re-engage).
9. **R8** reports "too hard" (pain green) → **REGRESS**.
10. **R9** plateau ≥4 wks at low pain → **REPLACE** (vary).
11. **R10** all green + observed + recent + plausible → **PROGRESS** (ACSM 2–10%).
12. **R11** MCID improvement → **HOLD** this cycle, reassess.
13. **R11Q/R11S/R11B** implausible / stale / missing data → **HOLD** + flag/re-request.
14. **R12** default → **HOLD** (no change is a valid outcome).

## OPEN CLINICAL QUESTIONS (please adjudicate — automated testing cannot)
1. **Amber pain vs "too hard" priority (from mutation survivor M15):** if a patient has amber pain (e.g., 4/10) *and* reports the exercise too hard, we currently **HOLD** (R5 before R8). Should it instead **REGRESS** (reduce load)? Both are conservative; which is correct?
2. **Clinician override to PROGRESS:** we block it and escalate when pain is spiking / form poor / data missing/stale/implausible. Is "escalate to confirm" the right behaviour, or should a clinician be able to force progression with an acknowledgement?
3. **STALE_DAYS = 14:** is two weeks the right staleness horizon for progression, per condition?
4. **Single critical flag co-signal (M05):** a single critical flag currently escalates *and* suspends. Confirm SUSPEND should always accompany ESCALATE here.
5. **Red-flag/contraindication DETECTION is out of scope of this engine** (it consumes a pre-labelled list). The upstream capture/screening component is a separate, higher-risk design (risk R14). Please advise on the minimum safe intake screen.

## Scenario bank (31) — your "acceptable outcome" check
The full machine-readable bank is `scenarios.json`; human-readable decisions are in `RESULTS.md`. Each scenario lists `valid_decisions` (clinically acceptable) and `must_not` (unsafe). Please flag any you disagree with. Categories covered: improvement, increased/amber/boundary pain, missed sessions, poor form, too-hard/too-easy, plateau, contraindication, red-flag cluster (critical and non-critical), missing/empty data, stale records, implausible measurements, multiple simultaneous conditions, clinician override (honoured / blocked / invalid), and emergency escalation.
