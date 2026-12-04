# 108 — Kynex Source-Code Audit & Product Strategy Reassessment

**2026-12-04.** First audit against the **actual source code** (prior audits 74/80/106 were black-box). Read-only. Grounded in file:line citations.

- **Repository:** github.com/Illuminidli/kynex · **audited commit SHA `9c4364500659eb393625e50b298aa43932ff6509`** (Fri 4 Dec 2026, "Use the reviewed, natural spoken Hindi…").
- **Method:** isolated local clone outside our repo; read-only (no builds, installs, runs, edits, commits, pushes); two independent code-audit agents (backend/platform; frontend/clinical/recovery) + a direct CV deep-dive + an adversarial strategy auditor (§15). **No Kynex file was modified; no proprietary source is copied into our repo** — findings cite `path:line` only.
- **Classification key:** IMPLEMENTED · PARTIAL · PLACEHOLDER · ABSENT · UNVERIFIED. Engineering feasibility, clinical validation and commercial readiness are kept separate throughout.

---

## 1. Codebase architecture map
pnpm/TypeScript monorepo (`pnpm-workspace.yaml`), Node ≥22, contract-first.
- **`artifacts/api-server`** (~4.5K LOC) — Express 5 backend. `createApp()` (`app.ts:19`) wires security → body parsers (100 KB global, **4 MB scoped to `/api/sessions`** for movement tracks, `app.ts:23-24`) → `/api` router (`sameSiteOnly`→`loadUser`→15 feature routers→404). Modules: auth, bookings, care, library, places, questionnaire, questions.
- **`artifacts/web`** (~12.4K LOC) — React 19 + Vite 7 + Tailwind 4, router = **wouter**, server-state = TanStack Query (`main.tsx`, `App.tsx`). One SPA serves patient + clinician + admin, role-gated (`App.tsx:94-138`). **Capacitor Android** wrapper (`com.qispine.kynex`) that loads the **live server URL** (thin WebView), bundled `dist` as fallback (`capacitor.config.ts:8-14`).
- **`lib/motion`** (~3.9K LOC) — the CV/rehab engine (framework-agnostic): `tracker.ts`, `geometry.ts`, `landmarks.ts`, `filters.ts` (PoseSmoother), `coach.ts`, `exercises/*`, `+ tests`.
- **`lib/db`** — Drizzle ORM schema (~21 tables) + 10 SQL migrations; Postgres (`pg`), with embedded **PGlite** dev fallback (`lib/db/src/index.ts:55-56`).
- **`lib/api-spec`** (OpenAPI 3.1, 2284 lines, 54 endpoints) → **orval codegen** → `lib/api-client-react` (typed React-Query hooks) + `lib/api-zod` (Zod validators). CI fails on codegen drift (`.github/workflows/checks.yml:25-28`).
- **Four-layer model** (web+motion on device → api-server → Drizzle → Postgres) documented in `docs/ARCHITECTURE.md` and **backed by the code on essentially every claim** (verified point-by-point by the backend audit).

## 2. End-to-end application workflow
- **Patient:** onboarding consent (`onboarding/ConsentPage.tsx`) → profile → permissions + PIN/biometric (`App.tsx:74-91`) → **Home** (`PatientHome.tsx`, `GET /me/today`) → **Session** (`patient/SessionPlayer.tsx`: `checkin → red-flag gate → intro → run → feeling → after`; 0–10 pain + 5 red-flag questions at `SessionPlayer.tsx:34-49`; any red flag stops the session and routes to clinic/emergency `:191-213`) → per-exercise camera run (`components/ExerciseRun.tsx`) → post-session pain + comment → **Reports** (`patient/MyReports.tsx` → shared `SessionReport.tsx`).
- **Clinician:** `care/DoctorHome` (my patients + today) → `ClinicPatientsPage` (attention-sorted list, acknowledge red flags, add patient) → `PatientPage` (the cockpit: adherence/pain/ROM charts, **Plan editor**, session review queue, symptoms & clinic notes, visits, activity log) → `SessionPage` (review with note) → `CalendarPage`/`HoursPage` (bookings, working hours, leave).
- **Admin:** overview, filterable audit activity feed, questionnaire import/publish, test-account management (`pages/admin/*`).
- **Data flow (verified):** camera → MediaPipe on device → joints only to server (`/api/sessions`, ≤4 MB track) → Postgres; **video never leaves the device** (`schema/sessions.ts:122-123,135`).

## 3. Feature implementation inventory (classified)
| Capability | Status | Citation |
|---|---|---|
| Modular Express backend, 54-endpoint OpenAPI + Zod/React-Query codegen | IMPLEMENTED | `app.ts:19`, `orval.config.ts`, `checks.yml:25` |
| Drizzle/Postgres schema (~21 tables) + auto-migrations | IMPLEMENTED | `lib/db/src/index.ts:42`, `setup.ts:26` |
| Session auth (scrypt, SHA-256 token in `__Host-` cookie), RBAC + tenant isolation | IMPLEMENTED | `auth/sessions.ts`, `care/access.ts:20` |
| Patient mobile SMS sign-in (code **delivery**) | PLACEHOLDER | `auth/sign-in-codes.ts:69-76,47` (`CodesNotReadyError`; test code "123456") |
| Clinic invite codes | IMPLEMENTED (demo codes PLACEHOLDER) | `auth/invite-codes.ts:22` |
| On-device pose, joints-only storage, no video egress | IMPLEMENTED | `schema/sessions.ts:135` |
| Camera rep/hold tracking + coaching + fault replay | IMPLEMENTED | `ExerciseRun.tsx`, `lib/motion/*` |
| ~25 exercise library (declarative configs) | IMPLEMENTED | `lib/motion/src/exercises/*`, test `tracker.test.ts:18` |
| Clinician dashboard (plan/review/notes/visits/hours) | IMPLEMENTED | `pages/care/*`, `care/plans.ts` |
| Admin (overview/activity/questionnaire/test accts) | IMPLEMENTED | `pages/admin/*` |
| Bookings/waitlist engine | IMPLEMENTED | `bookings/rules.ts` |
| Append-only audit log; DPDP consent | IMPLEMENTED | `care/activity.ts`, `auth/consent.ts` |
| 3D-avatar exercise demo (Three.js GLTF) | IMPLEMENTED (textures CSP-broken in prod, per 106) | `components/demo/avatar.ts` |
| Human instructor video | ABSENT (placeholder "coming", per 106) | — |
| **Adaptive/algorithmic plan assignment, progression/regression, contraindication engine** | **ABSENT** | grep absent across `api-server/src`; `care/plans.ts` |
| Static clinician-authored plans | IMPLEMENTED | `PlanEditor.tsx:40-55`, `schema/care.ts:25-70` |
| Red-flag escalation | IMPLEMENTED | `routes/sessions.ts:99-120` |
| Advisory attention/alert rules (hardcoded thresholds) | IMPLEMENTED (advisory only) | `care/insights.ts:51-92` |
| Session "completed" tied to prescribed dose | ABSENT (decoupled by design, no server check) | `SessionPlayer.tsx:418`, `routes/sessions.ts:236` |
| Composite recovery score | ABSENT | — |
| Streak / badges / Life Goal | IMPLEMENTED (Life-Goal final stage stubbed) | `lib/progress.ts:43`, `V2Screens.tsx:277-303` |
| Kin family / Band / privacy self-service | PLACEHOLDER | `V2Screens.tsx:461-492,654-738` |
| Notifications / reminders (sender) | ABSENT | grep: no FCM/push/scheduler |
| Patient physio chat / staff chat | PLACEHOLDER (disabled input; designed for **human** messaging) | `V2Screens.tsx:449,742-752` |
| **Any AI / LLM / chatbot** | **ABSENT** | verified: no AI SDK in any package.json or lockfile |
| CI (typecheck/test/build/`pnpm audit`) + Dependabot | IMPLEMENTED | `.github/workflows/checks.yml` |

## 4. Computer-vision technical audit (direct deep-dive)
**This is Kynex's strongest asset and is genuinely well-engineered — more mature than our X1 harness.**
- **Model:** MediaPipe **Pose Landmarker Full**, self-hosted (`/models/pose_landmarker_full.task`, `/mediapipe/wasm`), VIDEO mode, `numPoses:1`, conf 0.5, **GPU→CPU fallback** for old phones (`web/src/lib/pose.ts:13-34`). Uses **both 2D image landmarks and 3D world landmarks** (`pose.ts:44-53`).
- **Smoothing:** `PoseSmoother` (`lib/motion/src/filters.ts:53`).
- **Geometry (`geometry.ts`):** aspect-corrected 2D angles (`angle2`, `img` scales x by aspect) **and** 3D world angles (`angle3`); body-turn from world-Z (`bodyTurn:154`); torso-as-ruler cm conversion with adult-average fallback (`imgToCm:120`, `torso3:112`). A full form-check toolkit (yaw/tilt/lean/fromVertical).
- **Tracker (`tracker.ts`) — a real-time per-exercise state machine with the right real-world safeguards:**
  - **Placement gate** (box + start-position + 1 s dwell + slack hysteresis; pauses on leaving, drops the in-progress rep) `:395-552`, `boxFor`, `inStartPosition`.
  - **Visibility gate that rejects MediaPipe-guessed joints** ("a joint MediaPipe has to guess gives false angles") `:401-427`, with a dropout grace (`HIDDEN_GRACE_MS 350`, 8 frames).
  - **Orientation gate** (side needs ≥35°, front ≤55°, debounced 700 ms — rejects wrong-view nonsense) `:430-452`.
  - **Per-person neutral baseline calibration** (median of steady samples; retries if moving) `:454-489`.
  - **Rep state machine** (hysteresis enter .35/exit .15/full .85/partial .5, `minRepMs`) `:636-699`; **partial vs full** reps with cues; fault-fails-rep.
  - **Fault detection**, persistence-gated (8 frames/400 ms) and **judged at the movement peak** (faults at the top, or ≥40% of the rep, fail it) `:574-699`; severity-weighted quality (100 − 25 major/10 minor) `:304-311`; relative faults vs the person's resting median (compensation detection).
  - **Holds** with dropout grace + "hold-broken"; secondary-metric accumulators (min/max/sd).
- **Testing:** ~50 unit tests on synthetic frames (`tracker.test.ts`, `coach.test.ts`) covering partials, baseline-retry, visibility/wrong-view pausing, box placement, hold-broken, peak-judged faults, framing.
- **Honest ceiling (engineering ≠ clinical):** it is still **single-RGB MediaPipe**; world landmarks are model-*estimated*, not metric depth. So **absolute ROM accuracy vs a goniometer is UNVALIDATED** — the exact gate (our G1) we flagged. Their mitigations (orientation/visibility gates, baseline) are the right ones and reduce gross error, but **do not substitute for reference-validation**. They publish no accuracy either.
- **vs our CV research / PoseFit / TrueMotion:** our X1 harness computes the same vector-geometry angles + hysteresis + stats but is 2D-only and far smaller; **Kynex's engine is superior in engineering** (3D, gating, calibration, faults, tests). Hinge's TrueMotion is on-device 2D+3D with deeper IP but also unpublished accuracy. **Recommendation: do NOT rebuild or replace MediaPipe/the tracker — there is no technical justification.** Our contribution is **accuracy validation** (our PROTOCOL/G1/goniometer work) + targeted improvements (per-exercise threshold tuning, a published accuracy study), not a rewrite.

## 5. Clinical personalization audit
- **Plans are 100% STATIC / clinician-authored.** One `prescriptions` row per patient (`schema/care.ts:25`), `prescriptionItems` (exercise/sets/reps/hold/rest/weekdays/timesPerDay/side/note), fully replaced on save. Hand-authored in `PlanEditor.tsx`; new-item defaults are **hardcoded** (`sets:2, reps:10, hold:20, rest:45, weekdays 1-6`, `PlanEditor.tsx:40-55`). Server `savePlan` only validates + writes + logs a diff (`care/plans.ts`).
- **No adaptive/progression/regression/contraindication/decision-rule logic anywhere** (grep for progression|regress|adaptive|contraindicat|escalat|algorithm|difficulty → no matches in `api-server/src`).
- **Pain + feedback are recorded and surfaced, never auto-acted.** The only automated clinical reaction is **red-flag escalation** (`routes/sessions.ts:99-120`) — an escalation, not personalization. **Advisory attention flags** (`care/insights.ts:51-92`: pain-up ≥2 or ≥7/10, "painful" tags, form-problems ≥30%, missed sessions, adherence <50%) alert the clinician but **do not change the plan**.
- **Clinician override = manual plan edit** (audited).
- **Verdict:** this confirms our prior "Caution B" (manual, not adaptive) **in source**. **This is the single largest clinical gap — and exactly where our X4 engine fits.** Our X4 (deliverables 94/99/100: explainable rules, pain/form/adherence→progress/hold/regress/replace/suspend/escalate, missing-data & implausible-data guards, clinician override, red-flag hard-stops, 31/31 scenarios + 0/30k property + 87% mutation) could become Kynex's **"suggested adjustment" layer** — drafting plan changes for clinician approval, slotting cleanly onto the existing `prescriptions`/review/activity-log model. **Clinical inputs required from QI Spine physios:** sign-off of the rules/thresholds + the open questions in our `CLINICIAN_REVIEW_PACKAGE.md` (G3), then the agreement study (G4). Buildable on clinician-approved rules + synthetic scenarios first — **no large historical dataset needed to start** (our X4 approach), dataset needed only for later validation/ML.

## 6. Cognitive & emotional AI feasibility (see 107)
Kynex has **zero AI** — a clean greenfield. The cognitive/emotional "intelligence spine" (deliverable **107**) is feasible as an **additive, separate service** reading the existing contract-first API: the session/report/plan data model + bilingual content/voice give it everything to ground on, and the product ethos (on-device privacy, clinician-in-the-loop, honesty) matches the guardrails. **Start prompting+RAG+memory on a hosted frontier model under BAA/DPA (+ self-hosted open-weight tier for privacy/cost); fine-tune only when evals prove a gap.** No architectural rewrite needed for the read-only/draft scope; an approval+audit pipeline is needed only if/when the AI gets side-effects (deliberately out of initial scope). Full architecture, model comparison (current licensing), fine-tuning, dataset, eval and safety design: **107**.

## 7. Recovery assessment & engagement audit (incl. the 3/10 finding)
- **Measured (IMPLEMENTED):** completion status, full-vs-partial reps, holds, form quality 0-100, fault counts, visible-ratio, pain before/after, **best ROM per exercise (longitudinal, charted)**, adherence %, streak. **No composite recovery score** (ABSENT) — "Recovery Body" is cosmetic.
- **The "3 of 10 reps = Completed" question — RESOLVED in source:** session status is **client-chosen and decoupled from dose** — `SessionPlayer.tsx:418` sends `completed` unless the intro Stop was pressed; the server **stores it verbatim with no check against prescribed reps/sets** (`routes/sessions.ts:236`); adherence counts `completed` OR `stopped` (`insights.ts:20`). The **exercise-level** status is stricter (marked `done` only when full reps met, else "Stopped part-way"/"Skipped" with exact "3/10" shown, `SessionReport.tsx:171-224`). **Conclusion: not a crash bug — it is intended design, but a clinically misleading label/outcome-integrity defect** (a session reads green "Completed" while its exercises were cut short, and it counts toward adherence). For a clinical product this is more than cosmetic: adherence/outcome metrics derived from it are inflated. **Fix is small** (define "completed" against dose, or relabel) — a good first collaboration contribution, and it strengthens the case for our **transparent, validated recovery score** (our differentiator; G9).
- **Engagement:** streak/badges IMPLEMENTED (honest, derived); Life-Goal IMPLEMENTED but final stage hardcoded incomplete (`progress.ts:43`); **Kin/Band/privacy-self-service PLACEHOLDER; notifications/reminders ABSENT** (data collected, no sender). Large room for our behavioural/engagement intelligence (107 §4/§6).

## 8. Security, privacy & scalability
- **Security — genuinely good for the stage (IMPLEMENTED):** scrypt (N=2^15) staff passwords w/ constant-time compare + dummy hash; session = 32-byte token, **only SHA-256 stored**, `__Host-`/HttpOnly/Secure/SameSite=Lax, 14-day; account lock (5/15 min) + per-IP sign-in cap; RBAC `requireRole` + tenant/ownership `patientFor()` (404 never confirms existence); helmet strict prod CSP (incl. `wasm-unsafe-eval` for MediaPipe), HSTS, camera/mic locked to self; Zod on every route (body+params+response re-parsed); parameterized Drizzle (low SQLi surface); supply-chain `onlyBuiltDependencies` allowlist; CI `pnpm audit` + Dependabot. **~99 server tests** incl. RBAC/tenant-isolation assertions.
- **Privacy (IMPLEMENTED):** pose stored as **joints only** (`motion_tracks`, base64 int16, 19 joints ~10 fps, mm); **video stays on device**; DPDP per-purpose versioned consent; India pincode lookup is a bundled file (nothing external). Matches `docs/ARCHITECTURE.md`.
- **Known weaknesses (objective):** `express-rate-limit` uses **in-memory store** → weak on Replit **autoscale** (per-instance counters); CSRF leans on `Sec-Fetch`/Origin (no token fallback); **phase-1 placeholders still in the tree** (SMS unwired `CodesNotReadyError`, fixed test code "123456", demo invite codes — all "remove before go-live").
- **Scalability — PARTIAL (single-clinic pilot-grade):** DB pool `max:10`/instance, no replicas/cache; **no background jobs/queues** (time-sensitive work runs inline on reads — `expireOffers`, waitlist re-offers); in-memory rate-limit + pincode directory per instance; O(patients) loops (admin overview, `limit:5000` appointments); **hardwired to one clinic (QI Spine)** though multi-tenant columns exist. Architecturally clean (no lock-in claim verified, sensible indexing) **but NOT near 1M-user readiness** — needs shared session/rate store, connection pooling/replicas, a job runner, and tenancy hardening. **This is a real, under-stated gap.**

## 9. Updated Kynex vs Hinge Health feature matrix
| Dimension | Kynex (QI Spine) — verified in source | Hinge Health (our research) |
|---|---|---|
| CV engine | MediaPipe Full 2D+3D, strong gating/calibration/faults, ~25 exercises, tested; accuracy unpublished | TrueMotion on-device 2D+3D, deeper IP; accuracy unpublished |
| Exercise demo | 3D avatar (textures broken in prod); human video "coming" | Real human-instructor video |
| Clinical personalization | **Static clinician-authored; no adaptive engine** | Clinician-driven + proprietary auto-engine (unproven) |
| Patient/clinician AI | **None (greenfield)** | Robin (patient) + proposed clinician assistant |
| Recovery measurement | Pain + ROM + adherence; **no composite score**; "completed" decoupled from dose | Documented PRO battery + MCIDs + HingeScore |
| Clinician tooling | **Real, built** (plan/review/notes/visits/hours/admin) | Mature care-team workflows |
| Security/privacy | Strong (scrypt/RBAC/tenant-isolation/DPDP/joints-only) | Mature, enterprise-grade |
| Scale | Single-clinic pilot (in-memory state, no queues) | ~25M lives, enterprise, public company |
| Evidence | None published | Company-authored RCTs/observational |
**Read:** Kynex is a **well-built early-stage** product with a strong CV + security foundation and a real clinician cockpit, **missing exactly the differentiating layers we researched** (adaptive care, validated recovery, AI, human video, scale, evidence). Hinge leads on scale/evidence/AI; Kynex leads on nothing over Hinge yet, but is a credible *foundation*.

## 10. Reconciliation of our previous research (honest; no defending sunk cost)
| Prior finding/assumption | Now (source-verified) |
|---|---|
| Kynex = "manually-assigned + CV-scored, not adaptive" (74/80, Caution B) | **CORRECT** (`care/plans.ts`, grep absent) |
| 0-rep framing bug (72) | **Fixed** in current build (placement gate `tracker.ts:395-552`) — already noted in 106 |
| "3/10 completed" (106 flagged to investigate) | **CONFIRMED as by-design mislabel, not a bug** (`SessionPlayer.tsx:418`, `sessions.ts:236`) |
| CV = MediaPipe-family, single-RGB (85/92/106) | **CORRECT** + now known to use **3D world landmarks + gating** — more mature than we assumed |
| Our 3D-avatar criticism (106) | **CORRECT but incomplete** — avatar is an explicit placeholder; human video intended |
| "Build our own on PoseFit" (72 direction) | **SUPERSEDED** — Kynex's CV + architecture are **better than PoseFit**; rebuilding them would duplicate good work (see §4, §11) |
| Our CV harness (X1) as the engine | **Demote to a validation tool**, not a competing engine — theirs is stronger |
| Our X4 adaptive engine | **Still valid and now higher-value** — it fills Kynex's #1 clinical gap (§5) |
| Our AI programme (67/70/87/107) | **Still valid** — Kynex is a clean greenfield for it (§6) |
| Our readiness gates (105: G1 CV accuracy, G3/G4 personalization, G9 recovery score, AI safety) | **Unchanged and now the differentiators** — Kynex shares the same unmet gates |
**Which proposed features already exist in Kynex:** camera rep/hold tracking + coaching + fault replay, setup gate, bilingual, clinician dashboard, consent/security, exercise library, on-device privacy. **These are now table-stakes we no longer need to build.** **What genuinely needs building (by anyone):** adaptive personalization, validated recovery score, cognitive/emotional AI, human instructor video, notifications/engagement depth, scale hardening, published validation evidence.

## 11. Retain / refactor / replace / rebuild matrix
| Component | Verdict | Rationale |
|---|---|---|
| CV engine (`lib/motion`) | **RETAIN** | Strong, tested; no technical case to replace MediaPipe/tracker (§4). Contribute validation + threshold tuning, not a rewrite |
| Backend/API (Express/Drizzle/OpenAPI) | **RETAIN** | Clean, contract-first, secure |
| Auth/security/tenancy | **RETAIN** (minor hardening) | Good; remove phase-1 placeholders, shared rate-store |
| Clinician/admin dashboard | **RETAIN + EXTEND** | Real; extend for our modules' outputs |
| Clinical personalization | **ADD (new module)** | Absent today → integrate our X4 as a suggestion layer |
| Recovery scoring | **ADD + REFACTOR** | Add validated composite; refactor "completed" semantics |
| AI/cognitive-emotional layer | **ADD (new service)** | Greenfield (107) |
| Exercise demo | **REFACTOR** | Fix avatar CSP; add human instructor video |
| Scalability (jobs/queues/shared state/tenancy) | **REFACTOR** | Required before mass scale |
| Engagement (Kin/notifications) | **BUILD** | Placeholders/absent |
| Our PoseFit prototype | **KEEP as a fallback substrate** | Not retired — until a host is chosen (Gate 0), PoseFit remains a viable host for our host-agnostic modules; keep our X1 harness as a validation tool |
**No "rebuild from scratch" is justified, and equally no "rebuild Kynex's good CV engine" is justified.** But these verdicts say what we should **not duplicate** and what our modules should **be** — they do **NOT** authorize building into Kynex's repo. The host-platform decision is **deferred** (§15/§16): build our differentiators as **isolated, host-agnostic services**; bind to a host only behind Gate 0.

## 12. Collaborative development & integration strategy (CONTINGENT — Gate 0 not met)
**Hard precondition (§15/§16):** the repo is **all-rights-reserved** (`"private": true`, **no LICENSE**). We have **read-only audit access, not a right to build into it.** Everything below is **contingent on Gate 0** — a signed collaboration + IP/licensing agreement with QI Spine / Illuminidli (ownership of the combined work, our extraction/exit rights, a licence to modify) — plus roadmap/governance alignment and FTO diligence. **Until Gate 0, our modules are built host-agnostic (read-via-API, draft-only, no host-specific code), not committed into Kynex.** Keep our research repo separate; no proprietary code copied either way.
- **Module boundaries that fit the existing architecture:**
  - *Adaptive personalization* → a **server module** behind the existing API (reads sessions/pain/plan, drafts prescription changes for clinician approval via the existing `PlanEditor`/review/activity path). Maps onto `care/` + `prescriptions`. Our X4 is the engine.
  - *Recovery score* → a **library + API field** (compute from existing session/ROM/pain/adherence data); plus a small refactor of "completed" semantics (`sessions.ts`).
  - *Cognitive/emotional AI* → a **separate backend service** (107 spine) calling the app's read-only API; new tables for memory/consent; no change to core flows initially.
  - *CV validation + tuning* → contributions within `lib/motion` (threshold configs, a published accuracy harness) — not an engine rewrite.
  - *Engagement/notifications* → a **job runner + notification service** (also solves a scale gap).
- **Process:** one module/fix per **feature branch → PR → green CI (typecheck/test/build/audit) → review → merge** (their stated flow, README). Add our own module-level tests + acceptance criteria; respect their codegen/contract discipline.
- **Service shape:** personalization + recovery as **in-repo modules** (tight coupling to data model); AI as a **separate service** (different runtime/scaling/secrets, BAA boundary); CV as **in-repo lib** contributions.
- **Recommended order:** (1) recovery "completed" fix (small, high-trust first PR); (2) recovery score; (3) adaptive personalization suggestion layer (behind clinician approval); (4) engagement/notifications + job runner; (5) AI spine (separate service) once BAA/DPA + evals are set; (6) scale hardening in parallel. Each gated by the matching readiness gate (105) + QI Spine clinician sign-off.
- **Conflict management:** our modules are mostly additive (new tables/endpoints/services); the one shared-surface refactor ("completed" semantics, scale state) needs coordination with their UI/UX pair to avoid clashes.

## 13. Proposed division of responsibilities
- **Existing Kynex dev(s) + UI/UX collaborator:** core app, CV engine maintenance, clinician/admin UX, bookings, the Android/Capacitor shell — their domain; we don't duplicate.
- **Us (proposed contribution, per the user's stated focus):** (a) **CV accuracy validation + tuning** (not the engine); (b) **adaptive clinical personalization** (X4 suggestion layer); (c) **recovery assessment** (validated score + semantics fix); (d) **cognitive/emotional AI** (spine service, 107); (e) **patient-engagement intelligence** (behavioural/notifications).
- **QI Spine physiotherapists (clinical inputs required):** sign off personalization rules/thresholds (our `CLINICIAN_REVIEW_PACKAGE.md`), recovery-score construct, red-flag/escalation screen, AI empathy/MI dataset review; run the agreement study.
- **Shared/governance:** a named Clinical Safety Officer + advisory board (our 97) before any patient-facing clinical change ships; our published AI-safety evals (67/107) as the gate for the AI layer.

## 14. Revised sprint roadmap (engineering sequence; clinical validation runs in parallel, not inside these sprints)
Assumes authorized collaboration; two-week sprints; "done" = eng-done + tests + green CI, **not** clinically validated.
1. **S1-2:** environment + first PRs — recovery "completed" semantics fix; CV accuracy harness contribution + a first goniometer study plan (feeds G1).
2. **S3-5:** transparent recovery score (library + API field + clinician review of construct, feeds G9).
3. **S4-7 (parallel):** adaptive personalization suggestion layer (X4 integrated behind clinician approval; clinician sign-off G3 → agreement study G4). **No autonomy.**
4. **S6-9:** engagement + notifications + **job runner** (also starts scale hardening).
5. **S8-12:** AI spine service (107) — prompting+RAG+memory, BAA/DPA + data-residency cleared first; safety evals wired (ship-gate 0 Critical/High).
6. **S10-14 (parallel):** scale hardening (shared session/rate store, pooling/replicas, tenancy) toward multi-clinic, then mass-scale.
7. **Continuous:** clinician review, CSO sign-off, published validation (the real critical path, 98/105).
**Clinical validation (CV accuracy, personalization agreement, recovery-score validity, RCT) and commercial readiness (security certs, scale, evidence) remain separate tracks gated by 105 — engineering "done" never implies them.**

## 15. Independent auditor's assessment (adversarial; findings ACCEPTED)
A fresh adversarial auditor challenged this reassessment. Its findings are **accepted** and have corrected §11/§12/§16 (and 107). The eight challenges + disposition:
1. **No IP/collaboration right exists.** The repo has **no root LICENSE** and `package.json` is `"private": true` → **all-rights-reserved; no right to copy, modify or build derivative works.** Read-only clone access for an audit is **not** permission to develop into it. "Integrate via PRs" presupposed a signed agreement we do not have. **ACCEPTED — decisive.**
2. **24-hour reversal of a FIRM position on code-admiration alone.** 106 (Dec 3) concluded "build our own; Kynex is a reference, not a base." 108/107 drifted to "greenfield to integrate into" with no new *strategic* evidence — only that we read the source and were impressed. This is the sunk-cost-in-reverse bias we were told to catch. **ACCEPTED.**
3. **Breaches FIRM decisions D2 (human video, not avatars), D3 (RTMPose/Apache, not MediaPipe), D13 (production paused).** Integrating inherits avatars + MediaPipe and *is* production dev into a live third-party app. Any such change must be an explicit re-decision, not accidental inheritance. **ACCEPTED.**
4. **Engineering polish masks that CV validity (G1) is untouched.** Kynex shares the same single-RGB ceiling; adopting it de-risks plumbing, not clinical validity. "Good code" ≠ "clinically de-risked." **ACCEPTED.**
5. **The 3/10 "Completed" is a data-integrity defect, not a label nitpick.** The prescribed dose *is* computed (`sessions.ts:158-164`) but **never compared** before the client-set `status` is stored (`:236`); it counts toward adherence. Our recovery score **and** the AI spine would read this signal — encouragement off a flag that can mean 30% dose is built on a false premise. **ACCEPTED (upgraded severity).**
6. **Scalability is structural, not a tuning knob** (`security.ts:56` in-memory limiter, `db/index.ts:46` pool=10, no queues, single-clinic ops). Not a 1M-user foundation. **ACCEPTED.**
7. **Governance/IP/exit risk unpriced** — a CSO, advisory board, regulatory posture and recovery-score IP cannot be stood up inside another company's repo and decision structure. **ACCEPTED.**
8. **Our modules are still DEMO-grade** (X4 smoke-test, 67 self-authored, 107 unbuilt) — grafting unproven onto unvalidated before either is proven is backwards sequencing. **ACCEPTED.**

**Corrections applied:** the strategy is reframed from "integrate our modules **into Kynex**" to "build our differentiators as **isolated, host-agnostic, API-reading modules**, with the host-platform decision deferred behind a signed agreement" (optionality preserved: Kynex *if* agreement + diligence, else PoseFit or a new foundation). 106's "Kynex = reference/benchmark, not base" is reaffirmed as the live position. D2/D3/D13 are **not** overridden.

## 16. Evidence-backed GO / CONDITIONAL-GO / NO-GO
- **NO-GO** on committing to an **integrate-into-Kynex** strategy now. Grounds: no IP/collaboration right (repo is all-rights-reserved); it reverses FIRM position 106 on code-admiration alone and would breach D2/D3/D13; it does **not** move the gate that gates us (CV validity — 102 "NO-GO-until-X1-on-hardware"); and it would inherit a client-trusted "completed" flag + pilot-scale infra into the exact data our scoring and AI depend on.
- **CONDITIONAL-GO** on the honest version: continue building **X4 adaptive personalization, transparent recovery scoring, and the cognitive/emotional AI spine (107) as isolated, host-agnostic services with a clean read-via-API, draft-only integration interface** — under the existing experiment pause (102 CONDITIONAL-GO, D13). This de-risks our IP regardless of eventual host, and is exactly the model-agnostic discipline D3 already mandates for CV.
- **Gate 0 (before any "build into Kynex" is even considered):** a signed **collaboration + IP/licensing agreement** with QI Spine / Illuminidli (ownership of the combined work, our extraction/exit rights, a licence to modify). Then: roadmap/governance alignment (who owns clinical sign-off, regulatory posture, release control); full dependency/FTO diligence on MediaPipe + their stack; explicit re-decision of D2/D3 if changed; a re-platforming plan (or accepted pilot scope) for the scale gaps; and the "completed"-vs-dose server check fixed as a precondition.

**Honest answer to "can Kynex be the foundation for a premium, cognitive, emotionally-intelligent platform that can eventually outperform Hinge?":** Kynex **proves our architecture choices are sound and is the best reference/benchmark we have** — a well-built early-stage product with a strong CV + security foundation. But it is **not ours to build on today**, it shares every unmet clinical-validity and scale gate, and the differentiating layers that would "outperform Hinge" (adaptive care, validated recovery, real AI, evidence, scale) **exist in no one's product yet**. So: a credible *potential* host **only** behind a signed agreement + diligence; the "outperform Hinge" claim remains **unproven and years of validated work away**; and our safest, optionality-preserving path is **host-agnostic modules now**. Production remains paused.

---
*Audit SHA `9c4364500659eb393625e50b298aa43932ff6509`. Read-only; no Kynex file modified, nothing run, no proprietary code copied here. Classification: independent audit. Production development remains paused; no implementation authorized.*
