# 59 — Clinical Programme Data Model (PROPOSED)

Our original, configuration-driven data model for programmes (consumed by 58's config service + 19/20 backend). Enables clinician-authored programmes without app releases. All clinical content clinician-ratified ([37]). No Hinge schema reproduced.

## Core entities
```
Program { id, key(acute_msk|chronic_msk|pelvic|pregnancy|perisurgical|wellness|prevention|maintenance),
          name, version, status(draft|in_review|approved|published|retired),
          eligibility_rules_ref, journey_ref, assessment_set_ref[], contraindication_set_ref,
          clinician_owner, approvals[] }
Journey { id, programId, steps[]: {type(onboarding|assessment|consent|plan|session|checkin|review|milestone), order, config, branch_rules} }
AssessmentSet { id, instruments[]: {ref(PROMIS|ODI|KOOS-JR|NDI|BBS|TUG|custom), licensing_ok, scoring_ref} }
Questionnaire { id, items[]: {q, type, options, scoring}, version, clinician_approved }
ExercisePlaylistRule { id, programId, select_by{region,level,equipment,contraindications}, duration_target, variety }
Exercise { ...see 08/31... level_variants[], contraindication_flags[] }
ProgressionRule { id, programId, advance_if, hold_if, regress_if, safety_overrides, clinician_approved }
ContraindicationSet { id, red_flags[], per_program_cautions[] }   // clinician-authored
ContentItem { id, type(article|video), region, version, clinical_review }
FeatureFlag { key, config, targeting, rollout_stage }
ConfigVersion { entity, id, version, author, approvals[], published_at, diff }
AuditLog { actor, action, entity, before, after, ts }
```

## Patient-side (records; see 20 for full schema)
`Patient, Entitlement, CarePlan(programId,version), AssessmentResponse, SessionRecord(reps,rom,quality,pain), PainLog, ProgressIndex, Appointment, Message, DeviceSession, Achievement/Incentive, Consent`.

## Program lifecycle
draft → clinician review → approved → published (versioned) → (rollback possible) → retired. Patients pinned to a program **version** for consistency; migrations are explicit.

## Clinician-gated fields (cannot ship unapproved)
AssessmentSet, Questionnaire scoring, ProgressionRule, ContraindicationSet, Exercise targets, ContentItem clinical copy — all require `clinician_approved=true` + sign-off ([37]).

## Boundaries
Original schema; programmes authored by our clinicians. Pelvic/pregnancy/perisurgical programmes carry specialist sign-off + regulatory review ([57],[23]).
