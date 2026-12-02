# 97 — Clinical Governance Framework (Final Deliverable 6 · X9)

**2026-12-02.** The governance structure that must exist **before** any patient-facing clinical use. Built on 86 (NICE ESF, DCB0129/0160, APTA PT-led standard). Classification: INDEPENDENT PROPOSAL. **None of these roles exists yet — standing them up is an explicit gate (91).**

## Clinical Safety Officer (CSO)
- **Named, qualified clinician** accountable for clinical risk (per DCB0129/0160 convention).
- Owns the **clinical hazard log**; signs off clinical safety before each release; authority to **block or halt** a release or feature.
- Reviews every change to treatment rules, red-flag logic, PRO thresholds, and the CV→clinical-decision path.
- Owns adverse-event triage + reporting.

## Clinical Advisory Board
- Composition: ≥2 licensed **Doctors of Physical Therapy (DPT, ≥3 yrs)**, ≥1 **MSK physician**, ideally **patient representation**, + the CSO.
- Approves: the exercise library + classifications (78), progression/regression rules (86/94 engine), red-flag/contraindication screen, PRO instruments + MCID thresholds, the recovery-score methodology, and all AI patient-facing content/escalation logic.
- Audits: algorithm overrides, off-guideline recommendations, outcomes-vs-MCID, adverse events.
- Meets on a defined cadence; decisions minuted + version-controlled.

## Physiotherapist involvement (operational)
- **DPT reviews each intake**, sets the plan of care, monitors via algorithm alerts (peer-reviewed model, 86).
- **Clinician-in-the-loop** on every red-flag trigger + every plan deviation (the engine escalates; the human decides).
- Outbound clinical communication is **clinician-sent** (the Care Team Assistant drafts only, 70/88).
- **State-licensure + credentialing per patient jurisdiction** (a real operating constraint + cost, 91).

## Treatment-rule approval process (change control)
1. Proposed rule/threshold change raised with rationale + evidence grade (86).
2. Advisory board review → approve/reject; CSO safety sign-off.
3. **Shadow-mode agreement check** vs clinician decisions (the 94 harness) before activation.
4. Versioned release; rules are configuration (server-driven), each change audited.
5. Post-activation monitoring vs outcomes + adverse events; rollback path.

## Clinical risk management
- **Hazard log** (DCB0129-style): each hazard → cause → effect → severity/likelihood → mitigation → residual risk → owner.
- Standing hazards to track: unsafe progression under pain, missed red-flag, CV mis-measurement driving a wrong decision, AI hallucination/unsafe advice, cross-patient data bleed, over-automation displacing clinician judgment.
- Risk reviewed each release + on any incident.

## Adverse-event reporting
- In-app + clinician channels to report harm/near-miss; defined triage SLA.
- Serious events → regulator reporting per jurisdiction (and SaMD vigilance if classified).
- Root-cause + corrective action feed the hazard log + rule change control.

## Governance gates (map to release stages)
- **Eng-Done** (76) → **Clinically-Validated** (CSO + board sign-off + validation evidence, 98) → **Commercially-Releasable** (security cert + content + regulatory posture).
- No patient-facing clinical behavior ships without CSO sign-off + the relevant validation evidence (98).
