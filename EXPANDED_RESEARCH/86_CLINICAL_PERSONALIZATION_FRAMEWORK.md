# 86 — Clinical Personalization Framework (W15)

**2026-12-02 · Phase II fresh research.** Evidence-based framework our **clinician-governed adaptive engine** (77 CPE) is built on. Public guidelines + peer-reviewed literature. Grading: **[STRONG]** guideline/position-stand · **[MOD]** systematic review/RCT with limits · **[WEAK]** inconsistent/opinion. **Recurring theme: the *frameworks* are well-established; the *exact numeric thresholds* vary by population/method → must be clinician-configurable, not hard-coded.**

## Feasibility verdict (for GO/NO-GO)
**A credible clinical-personalization framework EXISTS and rests on established guidelines.** We do NOT need to discover Hinge's proprietary algorithm — we build on ACSM/NICE/APTA-grade evidence. The hard parts are **clinical validation + governance + liability**, not inventing rules. → **Clinical feasibility of the rules engine: credible.** (Accuracy of the *inputs* it consumes — CV ROM — is the separate hard risk, 85.)

## 1. Prescription schema — FITT-VP (ACSM) [STRONG]
Frequency, Intensity, Time, Type, Volume, Progression — *"parallels writing a traditional medication prescription"* (AAPM&R). Dosing rule: **change one variable at a time** ("not to increase all three at once"). This is the engine's core exercise-prescription data model.

## 2. Adaptation trigger — pain-monitoring / traffic-light [MOD principle; WEAK exact cut-offs]
- Evidence that exercise with pain is acceptable: Smith 2017 BJSM — *"Pain during therapeutic exercise… need not be a barrier to successful outcomes"* (benefit small/short-term).
- **Pain-Monitoring Model (configurable defaults):** acceptable pain ≤**5/10** during/after, **settles by next morning**, **no week-to-week worsening** → continue/progress; else regress a loading variable.
- Traffic-light (clinic handouts vary — defaults, not constants): Green 0–3/10 settling <30–60 min → progress; Amber settles <24h → hold; Red 7–10/10 or not settled by 24h → regress + flag.

## 3. Progression / regression [STRONG for load rule (healthy adults); MOD symptom-gating]
- **Load:** ACSM Position Stand "2-for-2"-style — *"2–10% increase in load… when the individual can perform the current workload for one to two repetitions over the desired number."* Levers: load, reps, sets, tempo, rest, frequency, exercise selection.
- **Symptom-gated:** advance only if pain ≤5/10 settled next morning + not worsening; else reduce a loading variable + reassess.
- **Combine performance (reps achieved) + symptom response — never either alone.** Pace caps: "progressed too quickly → increased risk of injury."

## 4. Outcome instruments + MCIDs (configurable defaults) [evidence mixed]
| Region/construct | Instrument | MCID default | Note |
|---|---|---|---|
| Pain | NPRS/VAS | ~2.0 (LBP acute 3.5 / chronic 2.5) | Ostelo 2005 |
| Low back | RMDQ | ~3.5 | |
| Low back | ODI | ~10 (CONTESTED: 5–17) | configurable |
| Knee/hip | KOOS/HOOS | ~8–12 by subscale | "not a singular quantity" |
| Neck | NDI | 5–10 | |
| Shoulder | SPADI | 8–20; **MDC95 ~18** | change must exceed MDC |
| Cross-region | PROMIS-PF | ~4.5 (range 3–23) | |
- **Reassessment cadence (convention, [MOD]):** baseline, ~4 wk mid-point, discharge (~12 wk); flag change vs the instrument's MCID. (Matches the 3/6/12-wk schedule evidenced in 69.)

## 5. Red-flag / contraindication screening [STRONG concept; WEAK criteria]
- Red flags *"raise suspicion of an underlying serious condition… warrant referral."* Criteria *"vary across guidelines and lack consistency"*; many lack empirical support → **use clusters, not single flags.**
- Screen: constitutional symptoms, unrelenting night pain, progressive neuro deficit, bowel/bladder change, recent trauma, cancer history, fever; "red, hot, swollen joint + fever/chills."
- **Design: standardized red-flag screen gates enrollment + every escalation; a positive cluster is a HARD-STOP → human clinician / in-person referral.** Telerehab is triage-dependent, not autonomous. (Aligns with 67/70 AI escalation + 77 CPE guardrails + manual contraindications in 69.)

## 6. Clinical validation ladder [STRONG backbone]
1. **Algorithm safety/verification** — does personalization logic match clinician decisions? (shadow mode, 79 S16).
2. Prospective single-arm feasibility + PRO responsiveness.
3. **Adequately-powered, pre-registered, *independent* RCT vs standard physiotherapy / usual care** with region-matched PRO + MCID endpoints.
4. Real-world engagement/effectiveness cohort.
5. Post-market surveillance + hazard log + adverse-event reporting.
- **Regulatory framework:** NICE **Evidence Standards Framework (ECD7)** — an adaptive-treatment tool is a higher tier requiring comparative (ideally RCT) effectiveness evidence; safety via **DCB0129/DCB0160** (named Clinical Safety Officer + hazard log) and SaMD/FDA track in parallel.
- **Pre-empt known weaknesses:** small samples, COI (industry-funded trials), low external validity → ours must be independent + pre-registered.

## 7. Required clinical expertise / governance [STRONG]
- **PT-led by standard** (APTA): telerehab is PT-delivered; *"technology-led, asynchronous care with limited clinician oversight"* is a flagged quality concern.
- **Staffing (peer-reviewed models):** licensed **DPT (≥3 yrs)** reviews each intake, sets plan of care, monitors via algorithm alerts; higher-acuity adds MSK physician, dietitian, health coaches.
- **Governance to establish:** named **Clinical Safety Officer** (hazard log); **clinical advisory board** (DPTs + MSK physician + patient rep) approving the exercise library, progression/regression logic, red-flag rules, PRO thresholds, and auditing overrides; **clinician-in-the-loop** on every red-flag + plan deviation; **state-licensure/credentialing** per patient jurisdiction; audit cadence on outcomes-vs-MCID, adverse events, off-guideline recommendations.

## Engine rule-base (summary → feeds 77 CPE)
FITT-VP schema · symptom-gated traffic-light + Pain-Monitoring (≤5/10, next-morning, no weekly worsening) + ACSM 2–10% performance-gated load · **all thresholds clinician-configurable** · red-flag hard-stop to human · validated via NICE-ESF + independent RCT + DCB0129/0160 · DPT-led clinician-in-the-loop governance.

## Honest boundaries
- **Strongest evidence:** FITT-VP, ACSM progression, NICE ESF, PT-led telerehab, "exercise is first-line for MSK."
- **Weakest/contested:** exact MCIDs (ODI/KOOS/NDI/SPADI), specific traffic-light cut-offs, red-flag criteria, and long-term/real-world digital-MSK effectiveness (small, often industry-funded). → our thresholds are configurable + our effectiveness claims await our own independent RCT.
