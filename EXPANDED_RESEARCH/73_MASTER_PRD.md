# 73 — Master Product Requirements Document (MVP→v1, production)

**2026-12-02 · Priority-5 capstone.** Implementation-ready requirements for an independently owned, commercially sellable digital MSK rehabilitation platform with observable functional equivalence to Hinge Health. Synthesizes deliverables 62–72. **`[VP]`** = confirmed-Hinge-derived requirement; **`[P]`** = our independent design where Hinge's internals are proprietary. **We never claim exact parity on unobserved proprietary behaviour.**

## 0. Vision & non-negotiables
A complete **software-only** rehab lifecycle platform — assessment → personalization → treatment → guided exercise → measurement → adaptation → clinical support → long-term maintenance — on native iOS+Android, with **real human instructor videos (no 3D avatars)**, patient- and clinician-facing AI, clinician-governed personalization, enterprise membership, production-grade architecture to **1M registered users**, original IP + clinical validation. **Scope change 2026-12-02: NO Enso / wearable / hardware / medical-device development** — removed entirely (no device regulatory dependencies).

## 1. Personas & surfaces
- **Patient** (native app): onboarding → daily programme → camera-guided exercise → progress → care.
- **Clinician/PT, health coach, orthopedic specialist** (web portal): worklist, member review, messaging, video visits, plan overrides.
- **Enterprise admin** (employer/health-plan/PBM): eligibility, entitlements, reporting.

## 2. Module requirements (each cites evidence)

### M-ONB Enrolment & eligibility `[VP 68§1]`
Web questionnaire: account (email/SSO), about-you (≤3 body areas, VAS pain, duration, impact, PHQ-2/GAD-2, focus activities), eligibility (employer/plan gated, identity check). App rules: 30-day timeout, 2-week application expiry, midnight reset. **Our build:** OIDC auth + entitlement service; mock/local eligibility for dev (`RESEARCH/06`). `[P]` eligibility algorithm.

### M-ASSESS Baseline & movement assessment `[VP 68§1, 69§C]`
First-use ~10-min movement eval (3 stretches rated Easy/Moderate/Hard) → personalized plan. Instruments (evidenced only): **VAS 0–100, PHQ-9/2, GAD-7/2, RMDQ-11, KOOS-PS, HOOS-PS, SPADI, sf-NPAD**; schedule **baseline/3/6/12 wk**. ROM baseline via CV. **MCID anchors** (69§C) reused; composite recovery score `[P]`, independently validated. **Do NOT claim NPRS/ODI/PROMIS as Hinge's** (R4).

### M-PLAN Clinical personalization engine `[P, ref 70§3]`
Clinician-governed **versioned rules engine** (not a black box): inputs (baseline, ROM, difficulty feedback, adherence, pain trend) → next-session parameters, each change carrying a reason + rule id. Pain-gating, progression caps, contraindication guardrails (fracture/instability/infection/cancer/cauda-equina — `[VP]` exclusions). Audit trail + override. Hinge's actual progression algorithm is `[U]`.

### M-EX Exercise therapy player `[VP 68§1-2]`
Full state machine (68§2): prep → overview → **Motion Insights setup (privacy→volume→space→device-position)** → positioning → per-exercise intro(rep target, Auto-Start 15s) → reps (green landmarks, **ROM circle→green on rep**, counter, limb-switch at halfway) → real-time **audio** form feedback → pause menu (restart/skip/instructions/**exercise-without-camera**/end) → camera-off → video-guided exercises → completion → goal/badge/summary → **Too-easy/Too-hard (irreversible)** → bonus. **Real instructor video** for demo + modifications (replaces avatar). `[P]` rest/hold/haptic timing (not public).

### M-CV Computer-vision intelligence `[VP+P, 70§5]`
On-device native MediaPipe Pose (**33 landmarks**, our number — not a ">100" claim), VisionCamera+worklets (U12-verified). Pipeline: capture→inference→interpolation buffer→temporal smoothing (lag budget)→per-exercise state machine→ROM/rep/fault. **Camera-setup coaching + full-body-visibility gate before counting** (fixes the Kynex 0-rep defect, 72§1). Video stays on device. Patent-sensitive algorithms behind approval gates. Our own MDC/MCID-anchored thresholds, independently validated. TrueMotion weights/state-machines/correction-algorithms remain `[U]` — not copied.

### M-MEASURE Movement analysis & recovery score `[VP 68§6, P]`
Functional metrics: **ROM, Strength, Endurance, Balance** (`[VP]`; symmetry NOT a Hinge metric, R13). HingeScore formula is `[U]` → our own **transparent composite** (`[P]`), published methodology, clinically validated; never replicate theirs.

### M-ROBIN Patient-facing AI `[VP+P, 70§1]`
24/7 companion: RAG over our content + tools (log/book/message/history); **red-flag escalation**, flare-up→care-team alert; never diagnoses/prescribes. **Gated by deliverable 67 safety suite** (ship = 0 Critical/High).

### M-CTA Clinician-facing AI `[VP+P, 70§2]`
"Care Team Assistant"-equivalent: **draft-only** message generation, member-week summaries, profile pre-review, triage worklist. Human-in-the-loop; audit log; PHI isolation; no autonomous clinical action.

### M-COACH Behavioural intelligence `[VP+P, 70§4]`
Weekly goal (1–7, Mon–Sun), streaks, badges (incl. secret/holiday), bonus sessions, activity check-ins, adaptive reminders, adherence-risk detection → coach outreach. No dark patterns; never pressure through pain.

### M-CARE Care team & connected care `[VP 68§7-8]`
Roles: dedicated PT, orthopedic doctor (virtual eval→refer→surgeon), health coach, Robin. Channels: **in-app secure messaging, video visits**, guided exercise. In-person: network booking (no referral, ~48h, PT/ortho/imaging/injections). **Surgery pathway** (Hinge: 2026) `[P]`. Connected-care data layer (HingeConnect-equivalent: EMR/claims ingest) `[P]`. Clinician dashboard `[U]`→our spec.

### M-ENSO — REMOVED FROM SCOPE (2026-12-02)
Wearable/hardware integration (Enso TENS, Enso-for-Migraine device, BLE, device regulatory) is **removed entirely**. No hardware, no device clearance path, no BLE layer. This is a **software-only** platform. Hinge's Enso remains documented in 68/69 as competitor context only.

### M-PROG Clinical programmes `[VP 68§9]`
10 MSK body areas + acute/chronic, fall-prevention/balance, women's pelvic health, **migraine (software-only: exercise therapy + trigger/episode tracking, NO Enso device)**; surgery pre/post. GI/menopause = adjacent (Hinge via Cylinder acquisition) — out of core scope. Per-programme eligibility/objectives/assessments/safety.

### M-ENT Enterprise & commercial `[VP 69§G, P]`
Access via employers/health-plans/PBMs; entitlements, member verification, programme assignment, reporting. Pricing models `[P]`: PMPM/engagement-based + direct-to-clinic/hospital/individual. Multi-tenant.

## 3. Architecture (production, 1M users) `[P]`
- **Clients:** React Native / Expo (native iOS+Android), on-device CV; local-first (offline exercise + sync).
- **Backend:** GraphQL BFF + services (auth/OIDC, profile, programme, sessions, measurement, messaging, scheduling, content, AI orchestration, entitlements, reporting). Server-driven UI (Hinge pattern `[VP]`).
- **Data:** per-member record, sessions, measurements, PROs, audit; CMS for instructor video + education; event stream for analytics.
- **AI:** managed LLM services (Robin, Care Team Assistant), on-device CV, eval/CI (67 + 70§6).
- **Scale targets (define explicitly):** 1M registered; assume ~X% MAU/DAU/concurrent (set with product), CDN for video, horizontal services, multi-region, backup/DR.
- **Security/compliance:** HIPAA-grade (and GDPR/India DPDP), encryption at rest/transit, PHI isolation, audit, pen-test, SOC2 path.
- **Accessibility:** WCAG 2.1 AA, older-adult-first, multilingual (EN/HI+).

## 4. Foundation & build plan (from 72)
New architecture on **PoseFit's verified native substrate** (retain CV path, design system, persistence) + **Kynex domain logic as reference** (programme model, report schema, honest-failure UX, bilingual) + **rebuild** backend/security/clinician portal/AI + **replace** avatar with **real instructor video** + **add** camera-setup gate. Not Kynex's web runtime; not a from-scratch CV rewrite.

## 5. Clinical validation `[P, ref 69]`
Prospective validation of: CV measurement accuracy (vs mocap/goniometer, MDC/MCID), our recovery composite, personalization safety, outcome studies (pain VAS, function -PS/RMDQ-11, adherence). Clinician governance board. **Original instruments or properly licensed** (NPRS/ODI/KOOS/PROMIS licensing if chosen — not assumed from Hinge).

## 6. What is confirmed vs proposed vs unknown
- **Confirmed `[VP]`:** screen/flow inventory, ET state machine, instruments+MCIDs, metrics (ROM/Strength/Endurance/Balance), care model, Enso 510(k), >100 CV reference points, financials/commercial model, two AI surfaces, programme set.
- **Proposed `[P]`:** personalization rules engine, recovery score, our CV thresholds, AI prompts/guardrails, backend, pricing, instructor-video library, wearable path.
- **Unknown `[U]` (not claimed):** TrueMotion weights/model-name/CV state-machines/correction-algorithms, HingeScore formula, progression algorithm, Robin/CTA internals, NRR/segment financials, member-only runtime behaviours (need authorized access).

## 7. Non-goals / explicit boundaries
**No wearable/hardware/Enso/medical-device development (removed 2026-12-02) — software-only.** No avatar demos; no copying proprietary models/prompts/weights; no bypassing eligibility/auth; no using anti-detection tooling to evade access controls; GI/menopause out of core scope v1.

## 8. Next (post-PRD)
Staffing/time/cost estimates, DB schema + API contracts finalization, instructor-video content plan + physiotherapist approval, security/scalability test plans, regulatory strategy (medical-device classification for our market), commercial launch. (Detailed roadmap: extend `66_PARALLEL_DEVELOPMENT_PLAN` + `28_DEVELOPMENT_ROADMAP`.)
