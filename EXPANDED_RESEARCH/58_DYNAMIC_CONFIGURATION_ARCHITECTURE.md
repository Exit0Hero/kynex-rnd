# 58 — Dynamic Configuration Architecture (PROPOSED)

Independent design letting authorized clinicians/admins create/modify programmes, questionnaires, playlists, progression rules, journeys and content **without a new mobile release** — mirroring the *capability* implied by Hinge's server-driven UI + feature-flags-with-config ([47],[56]), built originally (no Hinge contracts). PROPOSED.

## Why (evidence)
Hinge ships `Configurable*` ops + `FeatureFlagTreatmentsWithConfig` + server-driven UI ("scaling server-driven UI" blog) → programmes/screens change server-side. We want the same agility, clinician-safe.

## Architecture
```
Config Service (our backend)
├─ Program definitions (JSON schema-validated): assessments, journey steps, playlist rules, progression rules, content refs
├─ Feature flags + remote config (gradual rollout, A/B, cohort targeting)
├─ Content/CMS (articles, exercise media) — versioned
└─ Server-driven UI manifests (optional): declarative screen layouts the app renders
Mobile app: thin renderer — fetches config/flags at runtime; no redeploy for content/program changes
Authoring: Clinician/Admin console (web) → edit → validate → review/approve → stage → publish → rollback
```

## Governance (clinician-safe) — required controls
| Control | Purpose |
|---|---|
| **Schema validation** | every config validated against a strict schema before save (no malformed programme) |
| **Clinical validation gate** | any clinical rule/content change routes to the clinician approval workflow ([37]) |
| **Version control** | every config/program/content is versioned (immutable history) |
| **Approval workflow** | draft → clinician review → sign-off → publish; 4-eyes for clinical changes |
| **Audit log** | who changed what/when/why; tamper-evident |
| **Staged rollout** | flags/cohorts; canary before 100% |
| **Rollback** | one-click revert to prior published version |
| **Change diff** | human-readable diff of clinical impact before approve |

## Safety guardrails
- Clinical configs (assessments, progression, contraindications, dosing) **cannot** publish without clinician sign-off — enforced by the workflow, not convention.
- Non-clinical (copy, layout, flags) can move faster but still versioned/audited.
- Kill-switch flag to disable a feature/program instantly.
- Server-driven UI manifests are constrained to a safe component whitelist (no arbitrary code).

## Boundaries
Our own schemas and services — we reproduce **no** Hinge API/contract. Config-driven ≠ copying their config. See data model [59](59_CLINICAL_PROGRAMME_DATA_MODEL.md), backend [19], security [22].
