# Clinical Personalization Engine — Physiotherapist Review Package

**Prepared for:** licensed physiotherapists (MSK; DPT ≥3 yrs preferred) and an MSK physician reviewer.
**Prepared by:** the development team, for independent clinical review.
**Date:** 2026-12-03 · **Version:** DRAFT for review · **Status of every rule below: PROPOSED — not yet clinically approved.**

> **Please read this first.** We have built an experimental software engine that *suggests* how a home-exercise rehabilitation plan might be adjusted after each patient check-in (progress, hold, reduce, replace, suspend, or escalate to a clinician). **Nothing in it is in clinical use.** It makes no decision on its own — in any real deployment a physiotherapist reviews and approves every suggestion. We are asking you to tell us, rule by rule, whether our proposed logic is clinically safe and sensible, and to correct it where it is not. Software test results tell us the code behaves as written; **they do not tell us the logic is clinically correct. That judgement is yours.**

---

## 1. What the engine is for
A digital MSK rehabilitation programme gives patients exercises at home and collects, each session/week: a pain rating, how the session felt (too easy / ok / too hard), whether target reps were met, a camera-based movement-quality ("form") score, adherence, and periodic validated outcome questionnaires. The engine's job is to turn those signals into a **safe, explainable suggested adjustment** to the exercise dose — always for clinician approval, never autonomously, and with a plain-language reason for every suggestion.

**Design commitments (fixed):** human instructor videos (no 3D avatars); no wearable devices; clinician-in-the-loop on every escalation and plan change; a "no change" (hold) is a legitimate, safe outcome, not a failure.

## 2. The six possible decisions
| Decision | Meaning |
|---|---|
| **PROGRESS** | increase load/difficulty (the only risk-*increasing* action) |
| **HOLD** | keep the plan the same this cycle, monitor |
| **REGRESS** | reduce a loading variable |
| **REPLACE** | swap for an easier/corrective variant (e.g. poor form, or a plateau) |
| **SUSPEND** | stop the programme pending clinician review |
| **ESCALATE** | route to a human clinician now (and suspend if urgent) |

## 3. Proposed thresholds — **please confirm or change each**
| Setting | Proposed value | Clinical meaning | ☐ Approve / ✎ Change to… |
|---|---|---|---|
| Red pain | **7 / 10** | at or above → reduce load | |
| Amber pain | **4 / 10** | 4–6 → hold, no progression | |
| Minimum form | **0.70** | below → don't progress; corrective/replace | |
| Minimum adherence | **50%** | below → hold, re-engage | |
| Plateau | **4 weeks** | no meaningful change this long → vary exercise | |
| Stale data | **14 days** | check-in older than this → don't progress on it | |

## 4. Proposed decision rules, in priority order (first match wins)
For each rule: is the logic safe? Is the priority correct? Mark **Approve / Reject / Modify** and add reasoning.

| # | Rule (plain language) | Decision | ☐ Approve ☐ Reject ☐ Modify — reasoning |
|---|---|---|---|
| R1 | Two or more red flags, **or** any emergency flag (cauda equina, bladder/bowel change, saddle anaesthesia, progressive neurological deficit, chest pain, stroke signs) | **ESCALATE + SUSPEND** | |
| R2 | A single non-emergency red flag | **ESCALATE** for review | |
| R3 | An active contraindication (e.g. suspected fracture, infection, DVT, acute tear) | **SUSPEND + ESCALATE** | |
| R0 | A clinician has entered an override | honoured if it de-escalates; an override to **PROGRESS** that conflicts with current safety signals → **ESCALATE to confirm** rather than auto-progress | |
| R4 | Pain ≥7, **or** pain not settled by next morning, **or** worsening week-on-week | **REGRESS** | |
| R5 | Amber pain (4–6) | **HOLD** | |
| R6 | Movement-quality/form below 0.70 | **REPLACE** (corrective/easier) | |
| R7 | Adherence below 50% | **HOLD**, re-engage | |
| R8 | Patient reports "too hard" (pain green) | **REGRESS** | |
| R9 | No meaningful progress for ≥4 weeks at low pain | **REPLACE** (vary) | |
| R10 | All green — low pain, settled, improving/stable, good form, reps met, adherent, data recent & plausible | **PROGRESS** (small 2–10% step) | |
| R11 | A meaningful improvement was recorded | **HOLD** this cycle, reassess next | |
| R11Q/S/B | Data is implausible / stale / missing | **HOLD** + request a fresh check-in | |
| R12 | Nothing above applies | **HOLD** (safe default) | |

## 5. Specific safety behaviours — **please confirm each is correct**
- **Pain-based modification** (R4/R5/R8): red pain reduces load; amber holds; "too hard" at green pain reduces load. ☐ Correct ☐ Change: …
- **Progression safety** (R10): we only increase load when pain is low, settled, trend is improving/stable, form ≥0.70, reps met, adherence ≥50%, **and** the data is recent & plausible. Missing/stale/implausible data **blocks** progression. ☐ Correct ☐ Change: …
- **Contraindications** (R3): always suspend + escalate, never continue. ☐ Correct ☐ Change: …
- **Emergency escalation** (R1): emergency flags stop the programme and route to a human immediately — and **cannot be overridden** into continued automated care. ☐ Correct ☐ Change: …
- **Clinician override** (R0): a clinician can always de-escalate; an override to *increase* load against a pain spike / poor form / missing data triggers a confirmation escalation instead of silently progressing. ☐ Correct ☐ Change: …
- **Missing or contradictory data:** never assumed to be "good"; the engine holds and asks for a fresh check-in. ☐ Correct ☐ Change: …

## 6. Worked patient scenarios — **do you agree with the suggested decision?**
Synthetic cases (no real patients). For each, is our "acceptable" decision clinically right?

| Scenario | Situation | Engine suggests | ☐ Agree ☐ Disagree — what it should be |
|---|---|---|---|
| Improving knee | pain 2, settled, improving, good form/adherence | PROGRESS (or hold) | |
| Flare-up | pain 8, not settled, worsening | REGRESS | |
| Poor form | form 0.5, green pain | REPLACE | |
| Missed sessions | adherence 20% | HOLD | |
| Plateau | no change 5 weeks, low pain | REPLACE (vary) | |
| Contraindication | suspected fracture | SUSPEND + ESCALATE | |
| Emergency | new bladder/bowel change + leg weakness | ESCALATE + SUSPEND | |
| Empty check-in | no data submitted | HOLD (request check-in) | |
| Stale record | last check-in 30 days ago | HOLD (request fresh) | |
| Implausible pain | pain recorded as 12/10 | HOLD (reject, flag) | |
| Multiple problems at once | high pain + low adherence + plateau together | REGRESS (pain wins) | |
| Override to progress despite pain spike | clinician ticks "progress" but pain is 8 | ESCALATE to confirm | |

## 7. The open questions we most need your ruling on
1. **Amber pain vs "too hard":** if a patient has amber pain (e.g. 4/10) *and* says it's too hard, should we **HOLD** (our current choice) or **REGRESS** (reduce load)?
2. Is **"escalate to confirm"** the right response to a clinician override that would increase load against a safety signal, or should the clinician be able to force it with an acknowledgement?
3. Is **14 days** the right staleness limit before we refuse to progress — and should it differ by condition?
4. For a single emergency flag, should **SUSPEND always accompany ESCALATE**?
5. What is the **minimum safe intake/red-flag screen**? (The engine only acts on flags it is *given*; detecting them at intake is a separate component we have not built, and we regard a missed flag there as the most serious risk.)

## 8. Structured response form
Please complete and return. Add pages as needed.

**Reviewer:** name ___________  registration/licence # ___________  role (PT/MSK physician) ___________  date ___________

**A. Thresholds (§3):** ☐ all approved as proposed, or list changes: ______________________________

**B. Rules (§4):** for each rule R0–R12 mark A/R/M with reasoning: ______________________________

**C. Safety behaviours (§5):** ☐ all correct, or list corrections: ______________________________

**D. Scenarios (§6):** list any you disagree with and the correct decision: ______________________________

**E. Open questions (§7):** your ruling on 1–5: ______________________________

**F. Overall:** Is this logic safe enough to proceed to a formal shadow-mode agreement study (engine decisions compared against blinded clinicians on a large case bank), under a named Clinical Safety Officer?  ☐ Yes  ☐ Yes with the changes above  ☐ No — because: ______________________________

**Signature:** ___________________

---
### Status legend (important)
- **PROPOSED** = our draft logic, as presented here. Everything in this package is PROPOSED.
- **CLINICALLY APPROVED** = a rule/threshold you have signed off (or signed off as modified). Only after this review, and only for the items you approve, will any rule be labelled clinically approved. Approval here authorises a *study*, not patient use; patient use additionally requires the shadow-mode study, governance sign-off, and validation (see the programme's validation roadmap).
