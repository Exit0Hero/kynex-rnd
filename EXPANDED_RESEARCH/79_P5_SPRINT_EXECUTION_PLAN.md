# 79 — P5 Sprint Execution Plan

**2026-12-02 · Part-5.** 26 two-week sprints · **364-day target / 540-day contingency.** No financial figures. Baseline cadence assumes the **5-developer scenario** (see §3 for 1/3/5/10). Clinical validation and instructor-content production run as **parallel streams throughout**, not single sprints — they are the floor (§4).

## 1. Per-sprint 12-field template (applies to every sprint)
Each sprint record carries: **(1) Objective · (2) Engineering tasks · (3) Clinical tasks · (4) Dependencies · (5) Owner · (6) Working increment · (7) Management demo · (8) Acceptance criteria · (9) Testing requirements · (10) Definition of Done · (11) Risks/blockers · (12) Release eligibility.** Fields 8–10 default to the governance DoD (76) unless a sprint adds specifics; fields 2/3/6/12 are tabulated below; representative sprints are fully elaborated after the table.

## 2. Sprint roadmap (5-dev baseline)

| S | Phase | Objective | Eng increment (modules) | Clinical/content parallel | Release eligibility |
|---|---|---|---|---|---|
| 1 | Foundation | Governance + architecture | ADRs, repo/CI/CD, staging, SEC/INF skeleton | clinical gov board stood up; catalogue outline | none |
| 2 | Foundation | Data + API spine | DB schema v1, GraphQL BFF, auth/OIDC (SEC,DB,API) | PRO instrument set finalized (69) | none |
| 3 | Foundation | Mobile shell + design system | RN/Expo app, design tokens/components, server-driven renderer (MOB) | exercise catalogue v1 authored | none |
| 4 | Foundation | Native CV spike | VisionCamera+MediaPipe on-device, PoseProvider (CV) | first instructor shoot (pilot exercises) | none |
| 5 | Core loop | Camera-setup gate | full-body-visibility + distance/lighting gate (CV-003) | pilot videos reviewed/approved | internal |
| 6 | Core loop | Exercise player | state machine, EXI config schema (EXI) | VO scripting begins | internal |
| 7 | Core loop | Rep/ROM/fault v1 | per-exercise state machines, counting (CV,EXI) | shoot batch 2; captions pipeline | internal |
| 8 | Core loop | Session persistence + offline | local-first, sync queue (OFF,DB) | — | internal |
| 9 | Core loop | Onboarding + assessment | account/eligibility stub, movement eval (ASSESS,MEM) | assessment instruments wired (69) | alpha |
| 10 | Measurement | Movement Analysis | ROM/strength/endurance/balance metrics (MA) | **CV accuracy validation harness vs goniometer/mocap** | alpha |
| 11 | Measurement | Recovery score v1 | transparent composite, explainability (RS) | scoring methodology drafted for validation | alpha |
| 12 | Measurement | CV accuracy validation round 1 | regression + out-of-frame suites (CV,TST) | **clinical accuracy study round 1** | alpha |
| 13 | Personalization | Rules engine core | versioned CPE, reasons/ids (CPE) | clinical rules authored + reviewed | alpha |
| 14 | Personalization | Pain-gating + guardrails | contraindication/pain-gating (CPE-002) | safety rules clinician sign-off | alpha |
| 15 | Personalization | Pathways | CPM stages/transitions/reassessment (CPM) | pathway definitions approved | alpha |
| 16 | Personalization | Shadow mode + overrides | CPE shadow vs clinician, overrides (CPE,CAI) | **shadow-mode comparison study** | beta-candidate |
| 17 | AI | Patient AI (Robin) | LLM+RAG+tools, red-flag escalation (PAI) | escalation protocols w/ care team | beta-candidate |
| 18 | AI | AI safety integration | deliverable-67 suite in CI, calibration (PAI,TST) | safety review | beta-candidate |
| 19 | AI | Clinician AI (CTA) | draft-only copilot, triage, audit (CAI) | clinician workflow validation | beta-candidate |
| 20 | Portals | Clinician dashboard | roster/detail/plan editor/messaging (CDB) | clinician UAT | beta |
| 21 | Portals | Care channels | secure messaging, video visits, scheduling (CARE) | care-team process test | beta |
| 22 | Enterprise | Membership + entitlements | eligibility ingest, entitlement enforcement (MEM) | — | beta |
| 23 | Enterprise | Admin + multi-tenant | enterprise portal, tenant isolation, reporting (ENT) | de-identified reporting review | beta |
| 24 | Hardening | Scale + performance | load/soak at projected peak, autoscale (SCA,INF) | — | RC |
| 25 | Hardening | Security certification | pen-test, SAST/DAST, audit coverage (SEC) | **external pen-test (audit cycle)** | RC |
| 26 | Readiness | Beta → release readiness | fixes, observability, rollback drills (DEP) | **content complete + validation sign-off + beta outcomes** | **Commercially-Releasable (if gates met)** |

## 3. Representative fully-elaborated sprints
**Sprint 5 (Camera-setup gate).** *Obj:* eliminate the 0-rep failure class. *Eng:* implement full-body-visibility + distance/lighting validation before counting; block timer until valid; real-time "move back"/"improve lighting" guidance. *Clinical:* physio review of setup cues. *Deps:* S4 CV spike. *Owner:* CV lead. *Increment:* a session won't count reps until the patient is correctly framed. *Demo:* live phone test showing gating. *Acceptance:* counting cannot start out-of-frame; valid framing → counting starts. *Testing:* recorded out-of-frame clips → 0 false reps; valid clips → reps count. *DoD:* govt-76 + accessibility. *Risks:* over-strict gate frustrates users (tune thresholds). *Release:* internal.
**Sprint 16 (Shadow mode).** *Obj:* evidence CPE safety before it drives care. *Eng:* run CPE in shadow, log its decisions vs clinician's, diff reports; overrides UI. *Clinical:* clinicians review divergences; sign-off criteria. *Deps:* S13–15 CPE/CPM. *Owner:* CPE lead + clinical. *Increment:* CPE recommendations visible but not acting. *Demo:* divergence dashboard. *Acceptance:* no unsafe CPE decision (pain-spike→escalate load) across the shadow set. *Testing:* rules unit tests + shadow comparison. *DoD:* +clinical sign-off. *Risks:* insufficient shadow data (extend window). *Release:* beta-candidate.
**Sprint 26 (Release readiness).** *Obj:* commercial-release gate. *Eng:* final hardening, observability, rollback. *Clinical:* validation sign-off, beta outcome review. *Deps:* all. *Acceptance:* 0 critical/high security; validation evidence attached; content complete; beta stable. *Release:* **Commercially-Releasable only if all three gates (§4) are met** — else contingency.

## 4. Critical path & the three distinct gates
```
S1-2 foundation (SEC/INF/DB/API) → S3-9 mobile+CV+player+offline+assessment →
S10-12 measurement + CV-accuracy validation → S13-16 CPE/CPM (+shadow study) →
S17-19 AI → S20-23 portals/enterprise → S24-26 scale/security/readiness
   ‖ PARALLEL (whole timeline): instructor-content production  +  clinical validation
```
**Critical path = the longest of {engineering spine, instructor-content production, clinical validation, security certification}.** Engineering can finish the spine by ~S24; but **content, validation and certification are calendar-bound** and define the 364→540-day band.
Three gates kept distinct (76): **Eng-Done** (feature complete, ~S24) ≠ **Clinically-Validated** (accuracy + shadow + outcomes signed off) ≠ **Commercially-Releasable** (security cert + content complete + beta-hardened + legal). **A prototype at S9–S16 is NOT a commercial product.**

## 5. Parallel execution scenarios (team size → wall-clock)
Effort is fixed (~460 eng-PD + ~170 clinical-PD, 75); team size changes *parallelism*, not the non-accelerable floor.
| Scenario | Eng streams | Realistic wall-clock to **commercial release** | Notes |
|---|---|---|---|
| **1 dev + AI** | 1 (serial) | **well beyond 540 days** | serial build dominates; only 1 module at a time; not viable for the 364 target |
| **3 devs + AI** | ~2–3 | **~540 days (contingency)** | some parallelism; foundation→validation still long |
| **5 devs + AI** | ~4 | **~364 days (target)** | the baseline above; streams for CV, backend/portals, AI, content-tooling |
| **10 devs + AI** | ~7–8 | **~300–330 days (floor-bound)** | extra devs compress engineering but **cannot** shrink validation/content/certification below their calendar floor → diminishing returns past ~5–6 |
**Required non-engineering resources (all scenarios):** clinical lead + ≥1–2 physiotherapists (catalogue, approvals, validation), clinical governance board, instructor talent + video production, security/pen-test specialist, QA, localization reviewers, product/PM. Adding developers does **not** substitute for these.

## 6. Shortest realistic route to production-grade
Prioritize the **critical-path floor early**: start **instructor-content production and the clinical-validation harness in Phase 0–1** (parallel to foundation), because they — not code — gate release. With 5 devs + AI + the parallel clinical/content streams, **~364 days** is realistic to a commercially deployable product; **540 days** is the sensible contingency. Beyond ~6 developers, wall-clock is floored by validation/content/certification, not engineering. **Do not confuse an engineering-complete build (~S24) with a commercially deployable healthcare product (S26 + gates).**
