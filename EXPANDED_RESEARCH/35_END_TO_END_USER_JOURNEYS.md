# 35 — End-to-End User Journeys

Full journeys for our app (PROPOSED), per persona/programme, mapping to specs + the research simulator ([51],[52],[53]). "SIM" = runs against the local simulator; "DEVICE" = real on-device CV.

## Patient — Acute MSK (knee) [PROPOSED]
Sign up → consent + safety screen (red-flag) → baseline (KOOS-JR + NPRS + CV baseline) → plan preview → Day-1 session [DEVICE: pose+reps+ROM+cues] → check-in (difficulty+pain) → daily playlists → progress (ROM trend, index) → "discuss your score" → coach video visit → progression → maintenance.
Gates: clinician plan rules [13]; validation [23].

## Patient — Chronic MSK (low back) [PROPOSED]
As above with chronic pathway, longer horizon, pain-flare handling (de-load, [13]); AI assistant check-ins ([15]) with escalation.

## Patient — Pelvic health [PROPOSED, later phase]
Specialist onboarding/assessment → pelvic programme → sessions (some camera-free) → specialist PT. **Higher clinical/regulatory bar** ([57],[23]); phase 3.

## Patient — Prevention/Wellness [PROPOSED]
Goal-based mobility/strength; no clinical claims; engagement-led.

## Clinician — PT [PROPOSED]
Roster/escalation queue → review assessment/progress/flags → adjust plan within rules → message/video → document. ([16])

## Coach [PROPOSED]
Adherence nudges, non-clinical support, hand-off to PT for clinical.

## Admin/clinical-lead [PROPOSED]
Author/modify programme/questionnaire/playlist/rules via config → validate → approve → stage → publish/rollback. ([58])

## Classification per journey step (per Part E)
- **Real implemented:** camera pose/reps/ROM (PoseFit), pure-logic (tested).
- **Simulated services:** backend content/state via simulator ([51]).
- **Proposed clinical rules:** assessments, plan, progression, thresholds — clinician-gated placeholders ([37]).
- **Unimplemented:** coaching/video/AI/device integrations (specced, not built).

Equivalence vs Hinge documented in [53]; nothing asserts Hinge's internal journey.
