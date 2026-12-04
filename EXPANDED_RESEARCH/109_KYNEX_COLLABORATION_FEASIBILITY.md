# 109 — Kynex Conditional Collaboration Feasibility Assessment

**2026-12-04.** Reassesses 108's strategy given new context: **the user is in active, direct discussions with the Kynex developer about collaborative development** (the developer asked which functionalities we can build and how to integrate). So Kynex is evaluated here as a **potential collaborative product, conditional on a formal agreement**, not as an untouchable external competitor. Grounded in the audited source (commit `9c4364500659eb393625e50b298aa43932ff6509`), read-only. **Still strictly research/planning: no Kynex changes, no branches in their repo, no code pushed, no deploy.**

**The four distinctions are preserved throughout (do not collapse them):**
- **[TF] Technical feasibility** — can it be built/integrated? (engineering)
- **[CV-val] Clinical validation** — is it proven safe/effective? (evidence)
- **[LA] Legal authorization** — do we have the right? (agreement/IP — **in progress, not yet signed**)
- **[CR] Commercial readiness** — is it sellable at scale? (market/certs/scale)

> **Gate 0 status update (104 D14):** moved from "does not exist" to **"in active discussion, not yet formalized."** This is encouraging and changes the *framing* (conditional assessment is now warranted), but **[LA] is not satisfied until a written agreement exists** (ownership of the combined work, our extraction/exit rights, licence to modify, governance). Everything below is **conditional on that**.

---

## 1. Corrections to 108, applied
- **RTMPose is NOT a fixed commitment (re-open D3).** Objective = best CV performance, decided by **comparative testing**, not prior choice. If MediaPipe is mature and suitable — and the audit shows it is well-engineered (108 §4) — **retain and improve it** unless a head-to-head study (our goniometer protocol) shows a meaningful, validated advantage to replacing it. Our contribution becomes **validation + tuning + a comparative study**, not a swap.
- **Scalability ≠ architecture limit (evidence-backed).** See §2 — Kynex can progressively scale toward ~1M via **infrastructure**, without rebuilding the application foundation.
- **Don't assume Hinge lacks cognition/emotion.** Hinge very likely has substantial AI + behavioural engagement (Robin, predictive nudges) we can't see. Our differentiation is **emphasis + transparency** (cognition across the whole app, published safety evals, a validated transparent recovery score), **not** an assumption that Hinge can't do this. Claims of superiority stay evidence-bounded.

## 2. Can Kynex scale to ~1M users via infrastructure (no foundation rebuild)? — YES [TF], with standard infra work
**Architectural verdict: the foundation is sound for progressive horizontal scaling.** Evidence:
- **Stateless app tier.** Auth is a DB-backed token (SHA-256 in Postgres, `auth/sessions.ts`), not in-process sessions. The in-process `Map`/`Set` uses are all **request-scoped locals or small read-only reference data** (plan validation, redFlag dedup, demo codes) — **no mutable shared application state** that blocks running many instances. No in-process cron/`setInterval`.
- **Already autoscale-targeted.** `.replit` `deploymentTarget = "autoscale"`; the app is compatible with multiple instances today.
- **Multi-tenant by design.** `clinicId` is on **10 of 13 schema files** + tenant isolation enforced in code (`care/access.ts`). Scaling to many clinics is **data/ops hardening, not re-architecture** (phase-1 is merely seeded to one clinic).
- **Contract-first API + parameterized Drizzle** → clean horizontal scaling surface.

**What must change — all INFRASTRUCTURE / ops, not foundation (classify [TF], effort Med):**
| Gap (108 §8) | Fix | Type |
|---|---|---|
| In-memory rate-limit (`security.ts:56`) | shared store (Redis/DB-backed limiter) | infra |
| Inline `expireOffers`/waitlist on reads | background **job runner / queue** | infra (also enables notifications, §4 Module 6) |
| DB pool `max:10`, no replicas/cache | pooling (PgBouncer) + read replicas + cache | infra config |
| O(patients) loops (admin overview, `limit:5000`) | pagination + indexed aggregate queries | query opt |
| Single-clinic seed | multi-clinic tenancy hardening + tests (columns already exist) | data/ops |
| Static/model assets per-instance | CDN for `/models`, `/mediapipe`, assets | infra |
| Replit ops ("git reset --hard" deploy) | real CI/CD + staging + migrations discipline | ops |

**Conclusion:** reaching ~1M registered users is an **infrastructure programme on a sound foundation**, *not* an application rebuild. (Caveat: "can scale" [TF] ≠ "is production-ready at scale" [CR] — that still needs the infra built, load-tested, and SOC2/HIPAA-equivalent certified.)

## 3. Per-module conditional integration plan (assuming [LA] established)
Each module is **additive** and designed to **not disturb** the existing dev + UI/UX team (§4). Status tags: [TF] feasible · [CV-val] needs clinical validation · depends on [LA].

### Module A — CV improvements (retain MediaPipe, improve + validate)
- **Integration points / existing files:** `lib/motion/src/exercises/*` (per-exercise configs), `tracker.ts` thresholds, `filters.ts` (smoothing), `web/src/lib/pose.ts` (model wiring). No engine rewrite.
- **Proposed interface:** extend the existing declarative `ExerciseDefinition` (metric/reps/hold/faults) — add/tune exercises via config, same shape; a separate **comparative-accuracy harness** (our X1 + goniometer protocol) run *outside* their repo.
- **Dependencies:** MediaPipe (keep); optional RTMPose/MoveNet comparison needs `onnxruntime` in **our** experiment only.
- **Clinical inputs:** physiotherapist validation of thresholds; goniometer/mocap reference capture (our G1 study).
- **Complexity:** Low–Med (config + tests). The accuracy *study* is the real work (hardware, separate track).
- **Acceptance:** per-model MAE/bias/95%-LoA/ICC vs goniometer, per movement×geometry; any threshold change keeps the ~50 `tracker.test.ts` green and improves *measured* accuracy; absolute-ROM claims gated on beating MDC ([CV-val], G1 unchanged).

### Module B — X4 adaptive clinical personalization (the biggest gap Kynex has)
- **Integration points / existing files:** `care/plans.ts` (`savePlan`), `schema/care.ts` (`prescriptions`/`prescriptionItems`), `pages/care/PlanEditor.tsx`, `care/insights.ts` (attention flags), `routes/sessions.ts` (pain/feedback capture), `care/activity.ts` (audit).
- **Proposed interface:** a new server module `care/personalization` exposing `suggestPlanChange(patientId) → { decision, rule_id, rationale, trace, proposedItems }` (our X4 engine, ported to their TS style) + a read-only endpoint `GET /care/patients/:id/suggestions`. The clinician sees suggestions **inside the existing PlanEditor/review flow and approves** — writes still go through `savePlan`; **the engine never auto-applies** and respects red-flag hard-stops. Logged to `activity`.
- **Dependencies:** existing session/prescription/pain data; our X4 (94/99/100).
- **Clinical inputs:** QI Spine physios sign off rules/thresholds via our `CLINICIAN_REVIEW_PACKAGE.md` (G3) → shadow-mode agreement study (G4).
- **Complexity:** Med (engine port + draft-only wiring + a clinician UI surface — **coordinate with the UI/UX team**).
- **Acceptance:** every suggestion explainable + traceable; **zero auto-apply**; red-flag/contraindication hard-stops hold; clinician-agreement threshold met + zero unsafe-progression ([CV-val], G4).

### Module C — Recovery assessment + "completed" integrity fix
- **Integration points / existing files:** `routes/sessions.ts:158-164,236` (dose computed but not compared), `care/insights.ts` (`patientOverview` charts), `schema/sessions.ts` (`session_exercises`: reps/holds/quality/ROM/pain), `components/SessionReport.tsx`.
- **Proposed interface:** (1) a small server fix so session **"completed" reflects prescribed dose** (or is relabelled) — a **data-integrity precondition** (our scoring + AI read this); (2) a `recovery-score` library `computeRecoveryScore(patientId) → { score, components, asOf }` from existing data (ROM trend + pain + adherence + quality), surfaced as an API field + chart.
- **Dependencies:** existing session data only.
- **Clinical inputs:** score **construct/criterion validity** review + PRO correlation (G9).
- **Complexity:** Low–Med (fix) + Med (score).
- **Acceptance:** "completed" cannot misrepresent dose; score transparent + reproducible; **no recovery-score *claim* until validated** ([CV-val], G9).

### Module D — Cognitive intelligence (the 107 spine) — as a SEPARATE service
- **Integration points / existing files:** reads the **contract-first API** (session/plan/report data); **new** tables for memory/consent (in their Postgres under new tables, or a separate store — decide by governance). No change to core flows initially.
- **Proposed interface:** a standalone backend service (own runtime/scaling/secrets, **BAA/DPA boundary**) exposing `GET /ai/insight?surface={home|exercise|notification|report|education|clinician}&patientId=…` → grounded drafts/insights the app renders. **Read-via-API, draft-only, no side-effects.**
- **Dependencies:** LLM (hosted under BAA *or* self-hosted open-weight, 107 §10), clinician-authored RAG corpus, memory store.
- **Clinical inputs:** RAG corpus authoring (advisory board, 97); empathy/MI dataset review; AI-safety eval sign-off.
- **Complexity:** High (new service + RAG + memory + evals + **legal BAA/DPA + India DPDP residency**).
- **Acceptance:** 107 eval framework — 0 Critical/High safety, grounded-or-silent, no autonomy, escalation wired, empathy/MI human-rated ([CV-val] + [LA data terms]).

### Module E — Emotional intelligence (subset of the spine)
- **Integration:** same service as D; empathy/MI conversation design with **anti-dependency guardrails** (107 §3).
- **Interface/deps:** same; plus empathy-specific exemplar dataset + evals.
- **Clinical inputs:** physio + (ideally) a psychologist review of emotional scenarios.
- **Complexity:** High (quality + safety bar).
- **Acceptance:** empathy/MI human ratings pass; **no dependency/no-faked-feeling** checks pass; escalation on distress ([CV-val]).

### Module F — Behavioural intelligence / engagement
- **Integration points / existing files:** `lib/progress.ts` (streak/goal), `V2Screens.tsx` (badges + **Kin/notifications placeholders**), **no notification sender exists**.
- **Proposed interface:** a **job runner + notification service** (COM-B-driven reminders/nudges) — which also closes the §2 scale gap; implement Kin + reminders (currently placeholder/absent).
- **Dependencies:** job queue, a push/SMS/WhatsApp provider (QI Spine is India → WhatsApp likely), engagement signals from sessions/adherence.
- **Clinical inputs:** light (behavioural review); **honesty/no-dark-pattern** rules enforced.
- **Complexity:** Med.
- **Acceptance:** reminders fire reliably; nudges honest + skippable; (later) measurable adherence effect.

## 4. Collaboration mechanics (without disrupting the existing team)
- **Module boundaries chosen to minimize shared-file contention:** B (new `care/personalization` module + new endpoint), C-score (new library + new field), D/E (a **separate service** — zero core-repo coupling), F (new service + new tables). The only **shared-surface** changes are: the "completed" fix (C, coordinate with UI/UX), the clinician suggestion surface (B, coordinate with UI/UX), and CV config tuning (A, coordinate with the CV owner). Everything else is additive.
- **Git workflow (their stated flow, README):** one module/fix per **feature branch → pull request → green CI → review → controlled merge → they pull on Replit**. We **never** push to their `main` or deploy; we open PRs for their review and merge. Our work is developed in **our** fork/branches; nothing lands without their maintainer's merge.
- **Automated testing:** match their discipline — our modules ship with their own tests (Node test runner), pass `typecheck`/`test`/`build`/`pnpm audit` (`.github/workflows/checks.yml`), and respect codegen-drift checks (update `openapi.yaml` + run `pnpm codegen` for new endpoints).
- **Code review + ownership:** clear CODEOWNERS per module; our modules reviewed by us + a maintainer; their core reviewed by them. A shared design doc per module (interface + acceptance) agreed **before** coding.
- **Avoiding interference with UI/UX:** we deliver **backend modules + APIs + data**; the UI/UX pair consumes them. For B/C's clinician surfaces we provide the API + a spec and let the UI/UX team build the screens, or pair on them — their call. Sequence shared-surface work to avoid merge collisions.
- **Separate service vs in-repo module decision:** B and C are **in-repo** (tight coupling to the data model); D/E/F are **separate services** (different scaling, secrets, BAA boundary, release cadence) — this also limits blast radius and IP entanglement.

## 5. Roadmap reassessment vs the original 364–540-day plan (75/79)
**What collaborative development on Kynex ELIMINATES or REDUCES (because it already exists, source-verified):**
| Originally planned to build | Now (retain Kynex) |
|---|---|
| CV engine (pose, rep/hold, faults, calibration) | **Eliminated** — retain + tune (108 §4) |
| Backend/API, auth, RBAC, tenant isolation | **Eliminated** — retain (108 §1,§8) |
| Clinician/admin dashboard, bookings, consent | **Eliminated** — retain (108 §2) |
| Exercise library + per-exercise configs (~25) | **Eliminated** — retain (108 §3) |
| i18n EN/Hindi, voice infra, Capacitor Android shell | **Eliminated** — retain |
| On-device-privacy data pipeline (joints-only) | **Eliminated** — retain |
| Security baseline (scrypt, CSP, audit log) | **Reduced** — retain + minor hardening |
**Rough effect:** the pure **engineering-build** portion of the original plan shrinks materially (a large share of it was re-deriving what Kynex already has). Our remaining build = Modules A–F + scale infra (§2).

**What does NOT change (preserve [CV-val]/[CR] honesty):**
- **All clinical-validation gates:** CV accuracy study (G1), personalization agreement study (G4), red-flag detection design (R14), recovery-score validity (G9), AI-safety evals, independent RCT (Tier B), regulatory posture (SaMD vs relative) — **unchanged**, because they are about *evidence*, not code. The validation critical path was always the real gate (98/102); **collaboration compresses the engineering timeline, not the validation timeline.**
- **Scale readiness [CR]:** still needs the §2 infra built + load-tested + certified.
- **Legal [LA]:** the agreement itself is now the pacing item for anything touching their repo.

## 6. Independent vs collaborative — realistic comparison
| Axis | Independent build (our own substrate) | Collaborative on Kynex (post-agreement) |
|---|---|---|
| **Engineering effort** | Very high — rebuild a mature CV engine + full backend + clinician tooling | **Much lower** — reuse the foundation; build only Modules A–F + infra |
| **Time to a usable product** | Long | **Shorter** — foundation exists today |
| **Technical risk (eng)** | High — re-deriving solved problems; our CV is *less* mature than theirs | **Lower eng risk**; new risk = integration + dependency on their roadmap/infra |
| **Ownership / IP** | **Full** — we own everything | **Shared/negotiated** — combined work; needs extraction/exit rights (Gate 0) |
| **Control of product vision** | **Full** | Must align with the existing dev + QI Spine priorities |
| **Maintainability** | We maintain all (more surface) | Shared; but our IP is entangled with code we don't solely control |
| **Scalability** | Design for scale from scratch | Inherit a stateless, multi-tenant-ready foundation (§2); infra scaling needed, not rebuild |
| **Commercial potential** | Independent GTM, full upside, slower | Depends on commercial terms; **faster to market**, shared upside |
| **Clinical validation** | Same gates, same timeline | **Same gates, same timeline (unchanged)** |
**Honest net:** collaboration is **faster and lower engineering risk**, at the cost of **shared ownership/control** and a **dependency on QI Spine's roadmap, infra and agreement**. Independent build maximizes control/ownership but **duplicates a genuinely good foundation** and carries higher engineering risk (our CV is less mature). **Neither is strictly dominant — the deciding factors are the commercial/IP terms and how much independent control you require.** That is a business decision for you (informed by the agreement you're negotiating), not an engineering verdict I should make for you.

## 7. Does this get us to a Hinge-class platform with stronger cognition/emotion?
- **Foundation-wise:** yes — Kynex + Modules A–F + scale infra is a credible path to a comprehensive platform, faster than building alone.
- **Differentiation-wise:** our emphasis — **cognition across the whole patient experience (home, exercise, notifications, reports, education, clinician), emotionally bounded, bilingual, grounded, safety-first, with a transparent validated recovery score and published AI-safety evals** — is a real and defensible *direction*. **But:** (a) do not assume Hinge lacks AI/behavioural capability (it likely has significant, unseen); our edge is transparency + whole-app cognition + evidence, not "they can't"; (b) "Hinge-class" and "outperform Hinge" remain **[CV-val]/[CR]-gated and unproven** — they require the validation + scale + evidence work that no one (Kynex or us) has done yet.

## 8. Decision-register updates (evidence-supported only)
- **D14 (update):** Gate 0 is **in active discussion** (user in direct talks with the Kynex developer, who invited integration proposals) — **[LA] still pending a signed agreement**; conditional planning (this doc) is warranted; building into their repo still blocked until signed.
- **D3 (re-open):** CV model (RTMPose vs **retain MediaPipe**) is **decided by comparative testing**, not prior commitment; default lean = **retain + improve MediaPipe** given its audited maturity (108 §4), pending a head-to-head accuracy study.
- **New evidence finding:** Kynex is **architecturally sound for progressive horizontal scaling to ~1M via infrastructure** (stateless tier, autoscale-targeted, multi-tenant columns) — **not** an application-foundation limit (§2). This refines 108 §8's "pilot-grade" to "pilot-*deployed* on a scalable foundation."
- **Unchanged:** D2 (human video) — Kynex's avatar is a placeholder they too intend to replace with video, so this is convergent, not conflicting; D13 (production paused). All **[CV-val]** gates unchanged.

---
*Conditional feasibility + planning only. Audit SHA `9c4364500659eb393625e50b298aa43932ff6509`; read-only; no Kynex repo changes, no branches/pushes/deploys, no proprietary code copied here. [LA] not yet satisfied — a signed agreement remains the precondition for any work inside Kynex. Technical feasibility, clinical validation, legal authorization and commercial readiness are kept distinct above.*
