# 88 — Expanded Workflow-Level Feature Matrix

**2026-12-02 · Phase II (Part 6).** Breaks major features into **workflows → subfeatures → interaction states → clinical requirements → technical requirements**. Granularity for backlog decomposition (REQ-IDs from 77). Evidence tags as in 81 (this describes **our product**, grounded in verified Hinge behavior where noted `[VP]` and our design `[IS]`).

## 1. Onboarding & eligibility (REQ-ONB)
- **Workflows:** account-create · profile-intake · eligibility-verify · resume-application.
- **Subfeatures:** email/SSO auth; ≤3 body-region select; pain/duration/impact; PHQ-2/GAD-2; focus-activities; address/identity; employer/plan match.
- **States:** empty · partial-saved · validation-error · eligible · ineligible · expired (2-wk).
- **Clinical:** capture validated baseline items (69); exclusion/red-flag screen at intake (86).
- **Technical:** OIDC; entitlement resolution (MEM); server-side eligibility; autosave; i18n.

## 2. Assessment (REQ-ASSESS)
- **Workflows:** first-use movement-eval · periodic reassessment (baseline/4/12-wk) · PRO administration.
- **Subfeatures:** 3-stretch guided eval; difficulty rating; region-matched PRO (VAS/RMDQ/KOOS-PS/HOOS-PS/SPADI/sf-NPAD, 69/86); CV baseline ROM.
- **States:** not-started · in-progress · needs-camera-setup · complete · flagged-red-flag.
- **Clinical:** MCID-anchored change detection (86); red-flag hard-stop; DPT review of intake.
- **Technical:** CV capture (85 constraints — sagittal, confidence-gated); PRO scoring engine; schedule triggers.

## 3. Exercise therapy player (REQ-EX, REQ-EXI) `[VP state machine]`
- **Workflows:** session-setup · camera-guided exercise · video-guided exercise · session-complete.
- **Subfeatures:** camera-setup coaching + **full-body gate** (77 CV-003); intro+rep-target; Auto-Start 15s; reps+ROM-ring; limb-switch@half; real-time audio form cue; pause-menu {restart/skip/instructions/exercise-without-camera/end}; difficulty feedback (irreversible); bonus session.
- **States:** prep · setup-invalid · setup-valid · getready · active · paused · camera-off · rest · done · feedback.
- **Clinical:** FITT-VP dosing (86); pain-gating; stop-on-pain; contraindication guard.
- **Technical:** per-exercise config (server-driven); CV pipeline (85); offline-capable; instructor-video playback (78).

## 4. Computer vision / Movement Analysis (REQ-CV, REQ-MA)
- **Workflows:** setup-validate · track-reps · measure-ROM · detect-fault · compute-metrics.
- **Subfeatures:** pose (RTMPose/MediaPipe-cleared, 85); rep count (joint-angle transitions); hold detection; ROM (sagittal, bias-corrected); fault rules; confidence/occlusion gating; metrics (ROM/Strength/Endurance/Balance).
- **States:** no-person · partial-frame · low-confidence · tracking · rep-complete · occluded.
- **Clinical:** ROM as **relative progress** unless validated-absolute (85); MDC/MCID thresholds; **absolute-measurement claim gated on validation**.
- **Technical:** on-device; video never leaves device; per-exercise CV config; accuracy-regression suite; licensing-cleared model.

## 5. Clinical personalization engine (REQ-CPE, REQ-CPM)
- **Workflows:** generate-plan · adapt-on-feedback · progress/regress · reassess · clinician-override.
- **Subfeatures:** FITT-VP plan; traffic-light pain adaptation (≤5/10, next-morning, no weekly worsening); ACSM 2–10% progression; exercise replacement; pathway stages; **configurable thresholds**.
- **States:** plan-active · adapt-pending · progressed · regressed · flagged · clinician-overridden.
- **Clinical:** every change explainable + reasoned (86); red-flag hard-stop; DPT governs rules; **validated via shadow-mode + RCT**.
- **Technical:** versioned rules engine; audit trail; A/B; shadow-mode harness (79 S16).

## 6. Recovery scoring (REQ-RS)
- **Workflows:** compute-score · explain-score · trend.
- **Subfeatures:** composite of measured ROM/strength/endurance/balance + adherence + PRO/pain; factor breakdown; longitudinal.
- **States:** insufficient-data · provisional · computed.
- **Clinical:** **original, transparent; validated before any clinical claim** (85/86); never a diagnosis.
- **Technical:** explainable model; versioned; reproducible.

## 7. Patient AI (REQ-PAI)
- **Workflows:** answer-query · check-in · flare-support · escalate.
- **Subfeatures:** RAG over our content; tools (log/book/message/history); red-flag detection; multilingual.
- **States:** idle · responding · tool-confirm · escalated · refused(unsafe).
- **Clinical:** red-flag cluster → hard-stop → human (86); no diagnosis/dosage.
- **Technical:** LLM+RAG+tools; 67 suite in CI; escalation deterministic.

## 8. Clinician AI + dashboard (REQ-CAI, REQ-CDB)
- **Workflows:** summarize-member · draft-message · triage-worklist · review/override-plan · video-visit.
- **Subfeatures:** week summary; draft-only comms; ranked worklist; plan editor; messaging; scheduling.
- **States:** draft · edited · sent · queued · escalated.
- **Clinical:** human-in-the-loop; all outbound clinician-sent; audit; role-scoped.
- **Technical:** PHI isolation (67 PHI cases); audit log; calibrated triage; web portal.

## 9. Behavioural coaching (REQ-COACH)
- **Workflows:** set-goal · track-streak · award-badge · nudge · adherence-risk→coach.
- **Subfeatures:** goal 1–7/wk; streaks; badges (incl. secret); bonus; adaptive reminders; drop-off detection.
- **States:** on-track · at-risk · lapsed · recovered.
- **Clinical:** no pressure-through-pain; behaviour-science-reviewed copy.
- **Technical:** event-driven; quiet-hours/opt-out; feeds CAI worklist.

## 10. Membership / enterprise (REQ-MEM, REQ-ENT)
- **Workflows:** eligibility-ingest · entitlement-resolve · assign-programme · report · admin.
- **Subfeatures:** file ingest; per-tenant config/branding; entitlement gating; de-identified reporting; SSO.
- **States:** pending · active · suspended · expired.
- **Clinical:** n/a (reporting excludes PHI unless authorized).
- **Technical:** multi-tenant RLS; entitlement enforced server-side; audit.

## Decomposition rule
Each row → epic; each workflow → feature; each subfeature/state → story (REQ-ID) with acceptance + tests (76/77). Clinical-flagged items additionally require the clinical-validation gate before "Done" counts as releasable.
