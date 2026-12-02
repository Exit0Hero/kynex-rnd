# 26 — Complete Product Requirements (PRD)

Consolidated requirements for our independent app, synthesizing the programme. This is the product spec to review before development. Cross-references the detailed specs. All clinical = clinician-gated ([37]); nothing copied from Hinge.

## Vision
An independent, India-first digital movement-coaching app: camera-guided exercise with on-device pose tracking, rep/ROM feedback, pain/progress tracking, optional coaching — wellness-scoped at launch, clinically expandable under governance.

## Users
Patients/members; physiotherapists; health coaches; supervising physician; admin/clinical-lead.

## Functional requirements (by area → detailed spec)
- Auth & entitlement (our OIDC, [19]); consent & data rights ([22]).
- Onboarding + baseline assessment (licensed PROs [09], safety screen [37]).
- Programmes & care plans (config-driven [58/59], acute/chronic first; pelvic/pregnancy/perisurgical later [57]).
- Exercise catalog & playlists ([08/31]).
- Camera session: pose [06/33], rep counting [10], ROM [11], movement quality [12], state machine [41], camera-free mode [21].
- Progress & scoring ([14]); pain/symptom tracking.
- Engagement: points/streaks/goals/achievements ([43]) — motivational, safety-bounded.
- Coaching: chat, video visits, clinician console ([16]); AI assistant ([15]).
- Content library ([08]); notifications/reminders.
- Device: generic BLE for a cleared device only ([17]) — deferred.
- Dynamic configuration ([58]); offline sync.

## Non-functional
- Performance (≥15fps pose, [25]); accessibility (WCAG 2.1 AA, [21]); security/privacy (DPDP, [22]); reliability/offline; observability; i18n.

## Constraints & gates
- Clinical scope (wellness vs SaMD) [RESEARCH/14]; patent FTO [24]; licensing [36]; U12 build [POSE_APP_PLAN]; clinician authorship [37]; validation [23].

## Out of scope (initial)
Self-built stimulation hardware; specialist programs (phase 3); ML personalization (post-validation); markets beyond India (initial).

## Acceptance & testing
Per [34] (acceptance) + [25] (benchmarking) + [53] (equivalence) + [23] (clinical validation). Readiness tracked in [55]; roadmap [28]; backlog [61].

## Success metrics (product, not clinical claims)
Activation, session adherence (weekly goal), retention, task success, accessibility conformance, crash-free rate. Clinical outcomes only after validation.
