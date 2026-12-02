# 16 — Clinician Workflow Spec (PROPOSED)

The care-team side of our product. Evidence of Hinge: DPT + ortho + health coach + Robin; video visits + messaging in My Care; "Discuss your score"; pre-consult encounters, care-team conversations, video JWT ([32],[47]). Ours is independently designed. PROPOSED; scope-of-practice + telemedicine rules apply ([RESEARCH/14]).

## Roles
- **Physiotherapist (PT):** reviews assessments/progress, authors/adjusts care plan within clinician console, messages, video visits.
- **Health coach:** engagement, adherence, non-clinical support.
- **Supervising physician (as required):** oversight for clinical decisions/claims.
- **Admin:** programme/content config ([58]).

## Clinician console (web)
```
├─ Patient panel: roster, risk/escalation queue, adherence, pain/ROM trends, progress index
├─ Review: assessment responses, session records, movement measurements, flagged form issues
├─ Plan authoring: adjust care plan/playlist/progression (within approved programme rules)
├─ Messaging: secure chat; respond to Robin escalations
├─ Video visits: schedule/conduct; pre-consult notes; documentation
├─ Documentation: encounter notes, audit trail
└─ Programme config (admin/clinical-lead): 58 approval workflows
```

## Key workflows
| Workflow | Steps |
|---|---|
| Escalation (from Robin/red-flag) | queue → clinician reviews → message/call/plan change → document |
| Care-plan review | assessment/progress → adjust within rules → sign-off → publish to patient |
| Video visit | schedule → pre-consult encounter → visit → notes → plan update |
| Progress review ("discuss your score") | patient-initiated → clinician reviews metrics → guidance |

## Compliance
- **India telemedicine:** RMP-registered clinicians, documentation, consent per Telemedicine Practice Guidelines 2020; physiotherapist scope verified ([RESEARCH/14]).
- Scope-of-practice enforced in UI (coach can't make clinical changes).
- All clinical actions audited ([20],[22]); clinician authorship gate ([37]).

## Boundaries
Our own console + workflows; informed by capability map, not Hinge's internal tools (unknown). Messaging/video via vendor ([18],[36]).
