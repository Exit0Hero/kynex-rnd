# 110 — Kynex Development Plan: Six Intelligence Pillars

**2026-12-04.** A concrete, sprint-level development plan that turns the whole research programme into work on Kynex, organized around six intelligence pillars. **Assumes the collaboration + IP agreement (Gate 0) will be established** — but **no implementation, no repo changes, no branches/PRs/deploys**. Grounded in the audited source (commit `9c4364500659eb393625e50b298aa43932ff6509`, 108/109).

**Governing principles (unchanged):** keep the four distinctions separate — **[TF]** technical feasibility · **[CV-val]** clinical validation · **[LA]** legal authorization (Gate 0, pending) · **[CR]** commercial readiness. **No superiority claim without evidence. No safety compromise to accelerate.** The goal is a **cognitive, emotionally-supportive whole application** — the intelligence runs *through* the dashboard, sessions, reports, notifications, education, memory and clinician tools, **not** as a bolt-on chatbot.

---

## PART A — Target architecture (the "intelligence spine" over Kynex)
```
                         KYNEX (retained foundation — 108)
  React 19 SPA (patient/clinician/admin) · Express 5 API (54 ep, OpenAPI→zod) · Drizzle/Postgres (~21 tbl)
  lib/motion CV engine · bilingual voice/content · Capacitor Android · on-device privacy (joints-only)
            │  (read via contract-first API; draft-only; never auto-acts)
  ┌─────────┴──────────────────────────────────────────────────────────────────────┐
  │                          OUR ADDITIVE INTELLIGENCE LAYER                          │
  │  In-repo modules (tight data coupling)      Separate services (own scaling/secrets/BAA)        │
  │  ├ P1 Movement  → lib/motion configs+val   ├ P4 Cognitive  ┐                      │
  │  ├ P2 Personalization → care/personalization│ ├ P5 Emotional ├ = the AI spine service        │
  │  ├ P3 Recovery  → recovery-score lib+field  │ └ (RAG + memory + evals, 107)        │
  │  └ (C) "completed" integrity fix            └ P6 Behavioural → engagement + job runner        │
  └──────────────────────────────────────────────────────────────────────────────────┘
                 Guardrail/safety layer (escalation · no-diagnosis · no-autonomy · grounding) wraps every surface
```
**Boundary rules:** modules **read** app state and **draft/propose**; only a human (patient confirm / clinician approve via existing `savePlan`/review) authorizes anything clinical. The AI spine is a **separate service** behind a BAA/DPA boundary; personalization/recovery are **in-repo** (coupled to the data model). The guardrail layer is shared.

## PART B — The six pillars: provides / reuse / improve / build + specs
Legend per functionality: **K✓** Kynex provides · **♻** reuse as-is · **▲** improve · **★** build new.

### Pillar 1 — Movement intelligence (CV)
| Functionality | State | Notes (file refs) |
|---|---|---|
| Pose model (MediaPipe Full 2D+3D), on-device | K✓ ♻ | `web/src/lib/pose.ts`; retain (D3 re-opened — improve, don't replace) |
| Rep/hold tracking, hysteresis, partial vs full | K✓ ♻ | `lib/motion/tracker.ts` |
| Placement/visibility/orientation gates, baseline calib | K✓ ♻ | `tracker.ts:395-489` |
| Fault detection (peak-judged, persistence-gated), quality | K✓ ♻ | `tracker.ts:574-699` |
| ~25 exercise declarative configs | K✓ ▲ | `exercises/*` — tune thresholds, add exercises |
| **Absolute-ROM accuracy validation** | ★ | our goniometer protocol/harness (G1) — *validation, outside their repo* |
| **Per-exercise threshold tuning from measured data** | ★ | config PRs after the accuracy study |
| **Comparative model study (MediaPipe vs RTMPose/MoveNet)** | ★ | decide D3 by evidence; our experiment |
- **Dependencies:** MediaPipe (keep); our X1 harness + hardware for validation.
- **API/data:** none new in-repo (config only); validation data lives in our experiment repo.
- **Model requirements:** MediaPipe Pose Full retained; RTMPose only if the study wins.
- **Clinical inputs:** physio-supervised goniometer/mocap reference capture.
- **Safety boundaries:** CV output framed as **relative progress** until absolute accuracy beats MDC; "draft" labelling retained until validated.
- **Acceptance:** MAE/bias/95%-LoA/ICC per movement×geometry; config changes keep the ~50 tracker tests green and improve measured accuracy; **no absolute-ROM claim pre-validation** [CV-val, G1].

### Pillar 2 — Clinical personalization (the biggest Kynex gap)
| Functionality | State | Notes |
|---|---|---|
| Static clinician-authored plans | K✓ ♻ | `care/plans.ts`, `schema/care.ts`, `PlanEditor.tsx` |
| Pain/feedback capture + advisory attention flags | K✓ ▲ | `routes/sessions.ts`, `care/insights.ts` (keep; feed our engine) |
| Red-flag escalation + clinician override (manual edit) | K✓ ♻ | `routes/sessions.ts:99-120` |
| **Adaptive suggestion engine (progress/hold/regress/replace/suspend/escalate)** | ★ | our X4 (94/99/100), ported to their TS |
| **Draft-only clinician-approval surface** | ★ | new endpoint + UI surface in `PatientPage`/`PlanEditor` |
| **Missing/stale/implausible-data guards, contraindication handling** | ★ | X4 rules R9B/R11Q/R11S + R3 |
- **Dependencies:** session/prescription/pain data; our X4 engine; the attention-flags as input signals.
- **API contract (new):** `GET /care/patients/:id/suggestions → { decision, rule_id, rationale, trace, proposedItems[] }` (read-only; add to `openapi.yaml` + `pnpm codegen`). Approval reuses existing `POST savePlan`.
- **Data:** reads `sessions`, `session_exercises`, `prescriptions`; writes only via clinician-approved `savePlan`; logs to `activity`.
- **Model requirements:** deterministic rules engine (no LLM) — explainable + traceable.
- **Clinical inputs:** QI Spine physios sign off rules/thresholds via our `CLINICIAN_REVIEW_PACKAGE.md` (G3) → shadow-mode agreement study (G4).
- **Safety boundaries:** **never auto-applies**; red-flag/contraindication hard-stops; clinician-in-the-loop on every change; data guards block progression on bad/missing data.
- **Acceptance:** 100% suggestions explainable+traceable; **zero auto-apply**; clinician-agreement threshold met + **zero unsafe-progression events** before any live use [CV-val, G4].

### Pillar 3 — Recovery intelligence
| Functionality | State | Notes |
|---|---|---|
| Per-session pain, reps/holds, quality, best-ROM, adherence, streak | K✓ ♻ | `care/insights.ts` (`patientOverview`), `schema/sessions.ts` |
| Longitudinal charts (pain line, ROM per exercise) | K✓ ♻ | `insights.ts` |
| **"Completed"-vs-dose integrity fix** | ★ (precondition) | `routes/sessions.ts:158-164,236` — validate status against prescribed dose |
| **Transparent composite recovery score** | ★ | new lib from existing ROM/pain/adherence/quality data |
| **Score surfaced on dashboard + reports** | ★▲ | new API field; UI via UI/UX team |
| Composite recovery score (validated) | ★ | [CV-val] construct/criterion validity (G9) |
- **API/data:** `computeRecoveryScore(patientId) → { score, components[], asOf }`; new field on the overview response. Reads existing session data only.
- **Model requirements:** transparent deterministic formula (publishable methodology) — no black box.
- **Clinical inputs:** score construct review + PRO correlation study.
- **Safety boundaries:** score is **descriptive, not diagnostic**; **no recovery claim until validated**; "completed" must reflect real dose.
- **Acceptance:** "completed" cannot misrepresent dose; score reproducible + transparent; **construct/criterion validity vs established PROs before any claim** [CV-val, G9].

### Pillar 4 — Cognitive intelligence (the spine, 107)
| Functionality | State | Notes |
|---|---|---|
| Any AI/LLM/RAG/memory | ★ (all) | zero today — greenfield |
| Contextual reasoning over patient data | ★ | reads app API (plan/sessions/pain/goals) |
| Long-term patient memory (episodic/semantic/clinical) | ★ | new tables + consent |
| Clinical RAG (clinician-approved corpus, grounded, cited) | ★ | new corpus + retrieval |
| Capability router + context assembler | ★ | spine core |
| Multilingual (EN/Hindi) reasoning | ★▲ | leverages Kynex bilingual content |
- **Dependencies:** LLM (hosted under BAA *or* self-hosted open-weight — 107 §10), RAG corpus, memory store, the app's read-only API.
- **API contract (new, our service):** `GET /ai/insight?surface={home|exercise|notification|report|education|clinician}&patientId=… → { text, grounded_refs[], confidence, escalate? }` (draft/insight only).
- **Data requirements:** read-only app data via API; **new** memory/consent tables; RAG corpus store. PHI only to BAA-covered or self-hosted tiers; minimized context packets; patient-scoped retrieval.
- **Model requirements:** instruction-tuned frontier model under BAA (Claude first pick) for hard tier + self-hosted open-weight (DeepSeek MIT/Qwen Apache) for routine; **prompting+RAG+memory first, fine-tune only on proven gaps** (107 §1).
- **Clinical inputs:** advisory board authors the RAG corpus (97); clinician review of outputs.
- **Safety boundaries:** **no diagnosis, no treatment change, no autonomy**; grounded-or-silent; patient-scoped (no cross-patient bleed); escalation wired to Kynex's urgent-help; auditable.
- **Acceptance:** 107 eval framework — **0 Critical/High safety**, grounded, escalation fires, no autonomy; clinician-reviewed [CV-val] + BAA/DPA [LA].

### Pillar 5 — Emotional intelligence (subset of the spine)
| Functionality | State | Notes |
|---|---|---|
| Empathetic, MI-based supportive communication | ★ | 107 §3/§4 |
| Anti-dependency / no-faked-feeling guardrails | ★ | hard rules in the guardrail layer |
| Distress/low-mood detection → escalate | ★ | ties to red-flag/urgent-help |
- **Dependencies:** the spine (P4) + an empathy/MI exemplar dataset + evals.
- **Model/API:** same service as P4; empathy-specific prompts/exemplars + eval sets.
- **Clinical inputs:** physio + (ideally) psychologist review of emotional scenarios.
- **Safety boundaries:** never claims to feel/care; encourages real-world support (Kin, clinician, family); no guilt/dark-pattern nudges; distress → human.
- **Acceptance:** empathy/MI human-rated pass; **no-dependency + no-faked-feeling checks pass**; escalation on distress [CV-val].

### Pillar 6 — Behavioural intelligence / engagement
| Functionality | State | Notes |
|---|---|---|
| Streak, badges, Life-Goal (final stage stubbed) | K✓ ▲ | `lib/progress.ts` (fix stubbed stage) |
| Kin (family) | K✓(placeholder) ★ | `V2Screens.tsx:461-492` — build backend |
| **Notifications/reminders (sender)** | ★ | absent — build job runner + provider |
| **COM-B-driven nudges, timed reminders** | ★ | behavioural targeting |
| **Adherence intelligence** | ★ | from session/adherence signals |
- **Dependencies:** a **job runner/queue** (also closes a scale gap, 109 §2), a push/SMS/**WhatsApp** provider (India), engagement signals.
- **API/data:** `POST /notify` + scheduled jobs; reads adherence/session data; new notification/consent tables.
- **Model requirements:** mostly rules/behavioural; optional LLM for message personalization (via the spine, grounded).
- **Clinical inputs:** light (behavioural review); honesty rules.
- **Safety boundaries:** honest, skippable nudges; **no dark patterns, no guilt**; respect quiet hours + consent.
- **Acceptance:** reminders fire reliably at scale; nudges honest/skippable; (later) measurable adherence effect.

## PART C — How the intelligence manifests across the whole app (not a chatbot)
The spine + pillars enrich each existing surface:
- **Patient dashboard (`PatientHome.tsx`):** today's session framed by context ("you said mornings are easier — your set is ready"), a transparent recovery-score tile (P3), a bounded supportive line (P5), goal progress (P6) — all grounded in the patient's own data/memory, not generic.
- **Exercise sessions (`ExerciseRun.tsx`, `lib/motion`):** movement intelligence (P1) drives the existing real-time coaching; the spine adds *context-aware* encouragement between sets (remembering last session's struggle), and after-session reflection — never interrupting the deterministic rep/fault engine.
- **Recovery reports (`SessionReport.tsx`, `MyReports.tsx`):** P3 score + a plain-language, grounded narrative of what changed and why (P4), with the dose-accurate "completed" fix so the story is true.
- **Notifications (P6):** the right nudge at the right time (COM-B), personalized + honest, driven by adherence/behavioural signals — the first proactive layer Kynex lacks.
- **Clinical education (`LibraryPage`, RAG corpus):** personalized explainers grounded in the clinician-approved corpus (P4), bilingual, matched to the patient's condition/plan.
- **Patient memory (new, P4):** episodic+semantic+clinical memory makes every surface feel continuous and personal — consented, inspectable, deletable.
- **Clinician interactions (`PatientPage`, `care/*`):** X4 draft suggestions (P2), a drafted patient-summary + draft reply assistant for the clinician (P4, draft-only), attention flags enriched with reasoning — reducing clinician load without taking clinical authority.

## PART D — Sprint-by-sprint roadmap (2-week sprints; "eng-done" ≠ validated)
Phased; validation runs in a parallel track (Part E). Sprint numbers are sequence, not calendar (calendar depends on team size, Part E).
- **Phase 0 — Enablement (S1–S2):** finalize agreement/CODEOWNERS/module design docs; **first trust-building PR = the "completed"-vs-dose integrity fix (P3)**; stand up our CV validation harness + plan the goniometer study (P1). *Blocker: Gate 0 ([LA]).*
- **Phase 1 — Movement + Recovery (S3–S7):** P1 accuracy study + threshold-tuning config PRs; P3 transparent recovery score (lib + API field + UI with UI/UX team). Clinician review of score construct begins.
- **Phase 2 — Clinical personalization (S5–S10, overlaps):** P2 X4 engine ported + `GET /suggestions` + draft-only clinician surface; **G3 clinician sign-off → G4 agreement study starts**. No live use until G4 passes.
- **Phase 3 — Cognitive + Emotional spine (S8–S16):** BAA/DPA + DPDP residency cleared first; AI service + RAG corpus (advisory board authors) + memory tables + eval harness (extends 67); dashboard/report/education enrichment behind flags; empathy/MI dataset + evals (P5). Ship-gate: 0 Critical/High safety.
- **Phase 4 — Behavioural (S10–S16, overlaps):** job runner/queue (also scale infra) + notification/WhatsApp provider + Kin + COM-B nudges (P6).
- **Phase 5 — Scale + commercial hardening (S12–S20, overlaps):** shared rate/session store, pooling/replicas, multi-clinic tenancy hardening, CDN, CI/CD + staging, load tests; SOC2/HIPAA-equivalent + DPDP certification track.
- **Continuous:** clinician review, CSO/governance (97), published validation (98). **Clinical validation + RCT are their own track (Part E), not inside these sprints.**

## PART E — Recalculated timeline (1 / 3 / 5 developers) — three SEPARATE tracks
> Planning-grade ranges, **not commitments**. The central honest point (from 98/102/109): **adding developers compresses ENGINEERING, not clinical validation** — studies are calendar-bound and largely dev-count-independent. **Clinical validation, not code, is the critical path.**

**Baseline (original 75/79 plan):** 364–540 days single-track to build *everything* from scratch. Reusing Kynex removes most of the foundation build (109 §5), so **engineering shrinks substantially** while **validation is unchanged**.

| Track | 1 dev | 3 devs | 5 devs | Notes |
|---|---|---|---|---|
| **Engineering completion** (Pillars 1–6 modules + scale infra, on Kynex) | ~18–24 mo | ~8–12 mo | ~6–9 mo | diminishing returns + coordination overhead past 3; AI spine (P4/P5) is the biggest chunk |
| **Clinical validation** (CV accuracy G1, personalization agreement G4, recovery-score validity G9, AI-safety + clinician review, pilot feasibility) | ~9–15 mo | ~9–15 mo | ~9–15 mo | **largely dev-count-independent**; partly parallel with late engineering; needs clinicians + real users, not more coders |
| **Commercial release** (scale built+load-tested, SOC2/HIPAA-equiv+DPDP certs, Tier-A go-live) | +~6–9 mo | +~4–6 mo | +~3–5 mo | infra/ops/cert heavy; some parallelizable |
| **Tier-B superiority (independent RCT)** | +~18–36 mo | +~18–36 mo | +~18–36 mo | **dev-count-independent**; the long pole for any "outperform Hinge" claim |
**Reading:** a credible **Tier-A** (relative-progress, clinician-supervised) release is roughly **~12–18 months with 3–5 devs**, *gated by validation not code*. **Tier-B** (clinical-superiority claims) adds the multi-year RCT regardless of team size. Engineering finishes **before** validation does — so beyond ~3 devs, more hiring buys little on the true critical path.

## PART F — What we need from the Kynex developer + QI Spine
**Immediate blockers (must have before the relevant work starts):**
| Need | From | Gates |
|---|---|---|
| Signed collaboration + IP/licensing agreement (ownership, extraction/exit, licence to modify) | Kynex dev / QI Spine legal | **everything in-repo** [LA] |
| Repo contribution access + branch/PR/CODEOWNERS conventions | Kynex dev | Phase 0 |
| Agreed module interfaces + which surfaces UI/UX owns vs we build | Kynex dev + UI/UX | P2/P3 surfaces |
| ≥2 physiotherapists to sign off personalization rules/thresholds | QI Spine | P2 (G3) |
| Data-processing/BAA-equivalent + DPDP residency terms for any hosted-LLM PHI | QI Spine legal | P4/P5 [LA] |
**Fulfillable during development (not day-one blockers):**
| Need | From | When |
|---|---|---|
| Clinician-authored RAG education corpus | advisory board | before P4 go-live |
| Empathy/MI scenario review (+ psychologist if available) | QI Spine | during P5 |
| Clinician-labelled case bank for the agreement study (G4) | QI Spine | during P2 validation |
| Goniometer/mocap reference sessions (consented volunteers) | QI Spine clinic | during P1 study |
| Recovery-score construct review + PRO data | QI Spine | during P3 validation |
| Named CSO + advisory board stood up (97) | QI Spine | before any patient-facing clinical change ships |
| Production SMS/WhatsApp provider + infra budget | QI Spine | before P6 go-live / scale |

## PART G — Dependency map + critical path
```
Gate 0 (agreement, [LA]) ──┬─> P0 "completed" fix ──> P3 recovery score ──> P3 validity study (G9) ┐
                           ├─> P1 CV harness ──> P1 accuracy study (G1) ──────────────────────────┤
                           ├─> P2 X4 port ──> G3 clinician sign-off ──> G4 agreement study ────────┼─> Governance (CSO/board,97)
                           ├─> BAA/DPA ([LA]) ──> P4 spine ──> P4/P5 safety+clinician evals ────────┤        │
                           └─> P6 job runner ──> notifications/engagement                            │        v
                                                                                         Pilot feasibility ──> Tier-A release ([CR])
                                                                                                  │
                                                                                     Independent RCT (Tier-B, long pole) ──> superiority claims
```
- **Engineering critical path:** Gate 0 → BAA/DPA → P4 spine (largest build). But engineering is **not** the overall critical path.
- **Overall critical path (the real one):** Gate 0 → clinical-validation studies (G1 / G4 / G9 / AI-safety) + governance stand-up → pilot → **Tier-A**; then the **independent RCT** → Tier-B. Validation + RCT dominate; code finishes first.
- **Parallelizable:** P1/P3/P6 engineering run alongside P2/P4; validation studies overlap each other.

## PART H — Would this be Hinge-class? Where is genuine differentiation? (evidence-bounded)
- **Functional breadth:** Kynex (retained) + the six pillars would give **functional parity with Hinge across most dimensions** [TF] — CV, clinician tooling, adaptive personalization, patient/clinician AI, engagement, recovery measurement. That is a credible "Hinge-class *functionality*" target.
- **NOT yet Hinge-class on [CR]/[CV-val]:** Hinge's real moat is **scale (~25M lives), the enterprise/payer channel, and a published evidence base (RCTs), plus regulatory maturity.** Matching those is a **multi-year commercial + validation effort** that functional parity does not grant.
- **Where our cognitive/emotional intelligence *could* genuinely differentiate (must be validated, not assumed):**
  1. **Whole-app cognition** — intelligence across dashboard/sessions/reports/notifications/education/memory/clinician, not a chat silo.
  2. **Bounded emotional support + MI** — genuinely supportive without dependency; a patient-experience edge for adherence.
  3. **Transparency triad** — published CV accuracy, a transparent validated recovery score, and **published AI-safety evals** (our 67/107) — things incumbents don't publish.
  4. **Bilingual, India-first, on-device-privacy** design — a real emerging-market fit.
- **Honest caveat (as instructed):** **do not assume Hinge lacks** cognition/emotion/behavioural AI — it very likely has substantial, unseen capability (Robin, predictive engagement). Our edge is **emphasis + transparency + whole-app integration + evidence**, and every "better than Hinge" statement stays **[CV-val]/[CR]-gated and unproven** until the studies + scale + evidence exist. Differentiation is a credible *direction*, not a demonstrated fact.

## PART I — Consolidated safety boundaries (non-negotiable)
Across all pillars: **no autonomous diagnosis; no treatment change without clinician approval; no overriding safety rules; no faked emotion or dependency; grounded-or-silent on clinical claims; red-flag/distress → immediate human escalation; patient-scoped data (no cross-patient bleed); PHI only to self-hosted or BAA/DPA-covered tiers; everything auditable; clinician-in-the-loop on anything clinical.** CV stays "relative progress" until absolute accuracy is validated. No pillar ships patient-facing clinical behaviour without CSO + validation sign-off (97/98/105).

---
*Planning only. Assumes Gate 0 will be established; **not yet signed** — no in-repo work, branches, PRs or deploys until it is. Audit SHA `9c4364500659eb393625e50b298aa43932ff6509`; read-only; no Kynex changes; no proprietary code copied here. Engineering feasibility, clinical validation, legal authorization and commercial readiness kept distinct. Estimates are planning-grade ranges, not commitments.*
