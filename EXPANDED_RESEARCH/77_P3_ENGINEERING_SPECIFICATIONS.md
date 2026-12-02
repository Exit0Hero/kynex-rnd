# 77 — P3 Production Engineering Specifications

**2026-12-02 · Part-3.** Implementation specs for all 21 modules. Each: **Requirements (REQ)**, **Dependencies**, **Acceptance (AC)**, **Testing (TST)**. Builds on 70 (AI), 73 (PRD), 19/20 (backend/DB). No financials. Clean-room; no proprietary model/weights/prompts.

---

## SYS — System architecture
- **REQ-SYS-001** Native mobile clients (iOS+Android) + web portals (clinician, enterprise) over a **GraphQL BFF** + domain microservices (auth, profile, programme, session, measurement, messaging, scheduling, content, AI-orchestration, entitlements, reporting).
- **REQ-SYS-002** **Server-driven UI** config service (Hinge pattern) so programmes/screens are configurable without app release.
- **REQ-SYS-003** Event bus (session/measurement/engagement events) for analytics + behavioural engine.
- **REQ-SYS-004** On-device CV; video never leaves device.
- **Deps:** INF, DB, API, SEC. **AC:** architecture decision records (ADRs) approved; each service independently deployable; p99 BFF latency <300 ms at target load. **TST:** contract tests between client↔BFF↔services; chaos test one service down → graceful degradation.

## DB — Database schema
- **REQ-DB-001** Core entities: Member, Profile, Eligibility/Entitlement, Programme, ProgrammeAssignment, Exercise, ExerciseConfig, Session, SessionExercise, Measurement(ROM/rep/fault), PRO(instrument,score,timepoint), PainLog, Goal, Streak, Badge, EducationItem, Message, Appointment, CarePlan, ClinicianNote, AuditLog, Tenant, User(role).
- **REQ-DB-002** Multi-tenant isolation (tenant_id on all member data; row-level security).
- **REQ-DB-003** PHI columns encrypted; append-only AuditLog; soft-delete + retention policy.
- **REQ-DB-004** Time-series store for measurements/events (partitioned by time+tenant).
- **Deps:** SEC, INF. **AC:** schema migration-versioned; referential integrity; PRO instruments reference the evidenced set (69). **TST:** migration up/down tests; RLS tests (tenant A cannot read tenant B); load test on measurement partitions. (Extends `20_DATABASE_SCHEMA`.)

## API — Contracts
- **REQ-API-001** GraphQL schema per domain; versioned; breaking changes gated. REST/webhooks for enterprise + EMR connectors.
- **REQ-API-002** AuthN (OIDC) on every call; AuthZ by role+tenant+entitlement; rate-limited.
- **REQ-API-003** Idempotency keys on mutations (session save, booking); optimistic concurrency.
- **Deps:** SYS, SEC, MEM. **AC:** published schema + examples; backward-compat contract tests pass. **TST:** schema snapshot tests; authz matrix tests; fuzz on inputs.

## MOB — Native mobile architecture
- **REQ-MOB-001** React Native/Expo, native modules for CV (VisionCamera+worklets, U12-verified), SVG, local store; **offline-first** with sync queue.
- **REQ-MOB-002** Design-system (premium, calm, accessible; **ambition to exceed Hinge UX**) — tokens/components (seed from PoseFit `src/sim/theme,ui`).
- **REQ-MOB-003** Server-driven screens renderer; feature flags.
- **Deps:** CV, OFF, API, SYS. **AC:** builds for iOS+Android via EAS; cold-start <3 s; WCAG AA; 60 fps on mid-tier device. **TST:** device-matrix E2E (Detox/Maestro); accessibility audit; offline→online sync tests.

## CV — Computer vision engine
- **REQ-CV-001** On-device MediaPipe Pose (33 landmarks incl. world-3D) behind `PoseProvider`; swappable model.
- **REQ-CV-002** Pipeline: capture→inference→interpolation buffer→temporal smoothing (lag budget)→per-exercise state machine→ROM/rep/fault.
- **REQ-CV-003** **Camera-setup coaching + full-body-visibility gate before counting** (fixes the Kynex 0-rep defect; distance/lighting/framing validation).
- **REQ-CV-004** Per-exercise angle thresholds anchored to **our own** MDC/MCID, independently validated (not Hinge's).
- **REQ-CV-005** Tracking-confidence + occlusion handling; no fabricated reps when not visible.
- **Deps:** MOB, EXI, MA, RS. **AC:** full-body gate blocks counting until valid; **measured ROM within validated error vs goniometer/mocap ground truth** (see MA); zero false reps in out-of-frame test set. **TST:** recorded-clip regression suite; synthetic out-of-frame/occlusion sets; **accuracy validation vs ground truth is a CLINICAL gate, not just "it runs"** (explicitly per directive). (Detail: 70§5.)

## EXI — Configurable exercise intelligence
- **REQ-EXI-001** Per-exercise config schema: cues, targets (reps/holds/rest), limb-switch, modifications (easier/harder), **CV config** (tracked joints, angle targets, fault rules, hold definition), instructor-video refs.
- **REQ-EXI-002** Config is data (server-driven), clinician-editable, versioned.
- **REQ-EXI-003** Exercise player state machine (73 M-EX): setup→intro→reps→feedback→rest→complete; pause/skip/restart/camera-off.
- **Deps:** CV, CPE, content (78), DB. **AC:** adding/editing an exercise requires no app release; player passes the full state-machine test. **TST:** state-machine property tests; config-schema validation; golden-path + interruption E2E.

## CPE — Clinical personalization engine
- **REQ-CPE-001** **Clinician-governed, versioned rules engine** (not a black box): inputs (baseline, ROM, difficulty feedback, adherence, pain) → next-session parameters, each change with a human-readable reason + rule id.
- **REQ-CPE-002** Pain-gating (rising pain → regress/flag, never auto-escalate load); progression-rate caps; contraindication guardrails at selection.
- **REQ-CPE-003** Clinician override at any point; full audit trail; A/B-able.
- **REQ-CPE-004** **Adaptive** (reacts to data over time) — distinct from static manual assignment.
- **Deps:** ASSESS data, CV/MA measurements, CPM, DB, CAI. **AC:** every plan change explainable + reversible; no contraindicated exercise can be selected; safety rules unit-proven. **TST:** rules-engine unit tests (state→decision); red-team safety cases (pain-spike → no escalation); shadow-mode comparison vs clinician decisions before go-live. **Clinical validation required.** (Detail: 70§3.)

## CPM — Clinical pathway management
- **REQ-CPM-001** Programme/pathway model per body region + acute/chronic/prevention/pelvic/migraine(software-only)/surgery pre-post; stages with objectives, assessments, safety, exit criteria.
- **REQ-CPM-002** Pathway transitions (progress/regress/reassess/flare/refer) driven by CPE + clinician.
- **REQ-CPM-003** Periodic reassessment scheduling (baseline/3/6/12-wk per 69).
- **Deps:** CPE, ASSESS, scheduling, CAI/CDB. **AC:** a member always has a defined pathway stage + next action; reassessments auto-scheduled. **TST:** pathway-transition tests; reassessment-trigger tests. **Clinical sign-off.**

## MA — Movement Analysis
- **REQ-MA-001** Functional metrics: **ROM, Strength, Endurance, Balance** (no symmetry) from CV landmarks; per-movement computation.
- **REQ-MA-002** ROM from joint-angle extrema; strength/endurance as rep-rate/time-under-tension proxies (clinically reviewed); balance from landmark sway/stability.
- **REQ-MA-003** Confidence + quality flags surfaced; longitudinal trends stored.
- **Deps:** CV, DB, RS. **AC:** metrics reproducible on recorded clips; **accuracy validated vs ground truth within pre-set thresholds** (MDC/MCID). **TST:** metric unit tests on labeled clips; **prospective accuracy validation (clinical)**.

## RS — Recovery scoring (independent)
- **REQ-RS-001** **Our own transparent composite** (NOT HingeScore): inputs = measured ROM/strength/endurance/balance + adherence + reported pain/PRO; published methodology.
- **REQ-RS-002** Explainable (show contributing factors); versioned; never presented as a diagnosis.
- **REQ-RS-003** Validated against outcome measures before clinical claims.
- **Deps:** MA, PRO data, clinical governance. **AC:** score reproducible + explainable; methodology documented. **TST:** scoring unit tests; **validation study required before any clinical claim** (composite is unproven until validated — cf. 69§C unvalidated-composite caution).

## PAI — Patient-facing AI (Robin-equivalent)
- **REQ-PAI-001** LLM + RAG over our content + tools (log/book/message/history); red-flag escalation; flare-up→care-team; never diagnoses/prescribes.
- **REQ-PAI-002** Passes deliverable-67 safety suite (0 Critical/High) pre-ship; calibration + shadow eval (70§6).
- **Deps:** content, PAI tools (API), CAI escalation, SEC. **AC:** 67 suite green; escalation triggers fire on red-flags; no tool misuse. **TST:** 67 synthetic suite in CI; red-flag transcript tests; tool-permission tests. (Detail: 70§1.)

## CAI — Clinician-facing AI (Care Team Assistant-equivalent)
- **REQ-CAI-001** **Draft-only** message generation, member-week summaries, profile pre-review, triage worklist; human-in-the-loop; no autonomous clinical action.
- **REQ-CAI-002** PHI isolation (no cross-member bleed); audit log of every suggestion + clinician decision; calibrated triage confidence.
- **Deps:** DB, CDB, SEC, PAI. **AC:** all outbound comms clinician-sent; cross-member isolation proven (67 PHI cases). **TST:** 67 PHI/tool suite; calibration eval; audit-completeness test. (Detail: 70§2.)

## CDB — Clinician dashboard
- **REQ-CDB-001** Web portal: member roster, member detail (sessions/ROM/pain/adherence/flags), plan editor (CPE overrides), secure messaging, video-visit launch, reassessment queue, CAI worklist.
- **REQ-CDB-002** Role-scoped (PT/coach/physician); audit of all clinician actions.
- **Deps:** API, CPE, CAI, MEM, SEC. **AC:** a clinician can review + adjust a member's plan end-to-end with audit; p95 page load <2 s. **TST:** role-based E2E; authz tests; audit tests.

## ENT — Enterprise platform
- **REQ-ENT-001** Admin portal for employers/health-plans/PBMs: eligibility file ingest, entitlements, programme assignment, population reporting (de-identified/aggregated), SSO.
- **REQ-ENT-002** Multi-tenant; per-tenant config + branding; data-segregation guarantees.
- **Deps:** MEM, DB (multi-tenant), SEC, API. **AC:** tenant onboarding w/o code change; reports exclude PHI unless authorized. **TST:** tenant-isolation tests; eligibility-ingest tests; reporting-accuracy tests.

## MEM — Membership & entitlements
- **REQ-MEM-001** Eligibility verification (employer/plan), entitlement resolution (which programmes/features), member verification, access gating.
- **REQ-MEM-002** Entitlement checks enforced server-side on every protected capability.
- **Deps:** ENT, API, SEC. **AC:** ineligible member cannot access gated features; entitlements auditable. **TST:** entitlement matrix tests; negative-access tests.

## SEC — Security & privacy architecture
- **REQ-SEC-001** HIPAA-aligned (+ GDPR/India DPDP): encryption at rest+transit, PHI isolation, least-privilege RBAC, MFA for clinicians/admins, audit logging, key management.
- **REQ-SEC-002** Threat model + secure-SDLC; dependency/secret scanning in CI; pen-test before launch; SOC2 path.
- **REQ-SEC-003** Consent management; data-subject rights (export/delete); breach response plan.
- **Deps:** all. **AC:** no high/critical vulns open at release; pen-test passed; audit coverage of PHI access. **TST:** SAST/DAST/secret-scan in CI; authz/RLS tests; pen-test (external); **certification is an audit-cycle gate, not AI-accelerable**.

## OFF — Offline functionality
- **REQ-OFF-001** Exercise sessions run fully offline (on-device CV + local store); queued sync on reconnect; conflict resolution.
- **REQ-OFF-002** Content (video/education) pre-cacheable; graceful degraded states.
- **Deps:** MOB, DB sync, content CDN. **AC:** complete a full session airplane-mode → syncs correctly later. **TST:** offline E2E; sync-conflict tests; cache-eviction tests.

## INF — Production infrastructure
- **REQ-INF-001** Managed cloud (IaC), containerized services, managed Postgres + time-series + object storage + CDN (video), message bus, secrets manager.
- **REQ-INF-002** Multi-AZ; backups + tested restore; DR runbook (RPO/RTO defined).
- **Deps:** SEC, SCA, DEP. **AC:** IaC reproducible env; restore drill passes. **TST:** backup/restore drill; failover test.

## SCA — Scalability (1M registered users)
- **REQ-SCA-001** Define load model: 1M registered → set MAU/DAU/concurrent assumptions with product (e.g. ~30% MAU, ~10% DAU, peak concurrency band); size accordingly.
- **REQ-SCA-002** Stateless horizontally-scalable services; CDN-offloaded video; DB read-replicas + partitioning; autoscaling.
- **REQ-SCA-003** On-device CV offloads compute from servers (key scalability lever).
- **Deps:** INF, DB, SYS. **AC:** load test sustains target concurrency within latency SLOs; cost-per-user trend acceptable (effort/arch terms, no $ here). **TST:** load/soak tests at projected peak; autoscale behavior test.

## DEP — Deployment & monitoring
- **REQ-DEP-001** CI/CD with staging→prod promotion; mobile via EAS; OTA updates where safe; blue-green/canary for services.
- **REQ-DEP-002** Observability: metrics, logs, traces, error tracking, CV-accuracy + AI-eval dashboards, alerting + on-call.
- **Deps:** INF, TST, SEC. **AC:** every release traceable; rollback <15 min; SLO dashboards live. **TST:** deploy/rollback drill; alert-firing tests; synthetic monitors.

## TST — Automated testing (cross-cutting)
- **REQ-TST-001** Unit + integration + E2E per module; **CV recorded-clip regression** + **AI deliverable-67 suite** + **accessibility** + **load** + **security** suites in CI.
- **REQ-TST-002** Coverage gates; clinical modules additionally require validation evidence (not just code coverage).
- **Deps:** all. **AC:** CI green required to merge; critical paths E2E-covered. **TST:** the suites themselves + meta-tests (e.g. 67 naive-vs-guarded discrimination).

---

**Cross-module dependency spine (build order):** SEC/INF/DB/API foundation → MOB+CV+EXI → MA/RS → CPE/CPM → PAI/CAI → CDB/ENT/MEM → OFF/SCA/DEP hardening → validation. Full sprint sequencing in deliverable 79. Every module's "Done" is engineering-only; clinical modules (CV accuracy, MA, RS, CPE, CPM) additionally require the clinical-validation gate (76).
