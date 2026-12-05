# EXPANDED RESEARCH — Programme Index & Coverage Matrix

Goal: an evidence-backed product + engineering specification from which an independent team could build a Hinge-Health-equivalent app. **Executed in evidence-first waves** — this programme is large (30 docs, ~60 sources); documents are published only when backed by real evidence, never fabricated. PoseFit stays paused (build verification only). Prior research (RESEARCH/, MASTER_FEATURE_MATRIX.md, etc.) is preserved and referenced.

## Classification (on every significant finding)
**VERIFIED** (authorized evidence) · **INFERRED** (indirect) · **UNKNOWN** (insufficient) · **PROPOSED** (our independent design). Each finding carries source URL + date + whether it describes Hinge or our proposal.

## Coverage matrix (status of all 30 deliverables)
| Doc | Status | Evidence basis |
|---|---|---|
| 01_SOURCE_REGISTRY | ✅ Wave 1 | all sources logged |
| 02_PATENT_PORTFOLIO_ANALYSIS | ✅ Wave 1 | 8 patents + families read |
| 03_ENGINEERING_ARCHITECTURE | ✅ Wave 1 | R&D blog + acquisition PR |
| 24_PATENT_AND_LICENSING_RISKS | ✅ Wave 1 | from 02/03 |
| 04_PUBLIC_SCREEN_INVENTORY | ✅ Wave 3 | device + public text; visual-gap logged |
| 05_COMPLETE_PATIENT_JOURNEY | ✅ Wave 3 | incl. exercise-session deep dive |
| 06_COMPUTER_VISION_RESEARCH | ✅ Wave 2 | MediaPipe/MMPose/MoveNet/etc. |
| 07_DATASET_AND_MODEL_RESEARCH | ✅ Wave 2 | UI-PRMD/AMASS/3DPW/OpenCap/RepCount read |
| 08_EXERCISE_LIBRARY_SPECIFICATION | ⬜ Wave 4 | clinician-reviewable |
| 09_CLINICAL_ASSESSMENT_RESEARCH | ⬜ Wave 4 | PEDro/APTA/NICE/HealthMeasures |
| 10_REPETITION_COUNTING_SPEC | ✅ Wave 2 | on-device joint-angle FSM |
| 11_RANGE_OF_MOTION_SPEC | ✅ Wave 2 | |
| 12_MOVEMENT_QUALITY_SPEC | ✅ Wave 2 | |
| 13_PROGRESSION_ENGINE_SPEC | ⬜ Wave 4 | clinician-gated |
| 14_PROGRESS_AND_SCORING_SPEC | ⬜ Wave 4 | our HingeScore-equivalent |
| 15_AI_ASSISTANT_SPEC | ⬜ Wave 5 | Robin-equivalent |
| 16_CLINICIAN_WORKFLOW_SPEC | ⬜ Wave 5 | |
| 17_CONNECTED_DEVICE_RESEARCH | ✅ Wave 3 | FDA K233784/K254216 verified |
| 18_COMPETITIVE_ANALYSIS | ✅ Wave 3 | 6/9 read (Sword/IncludeHealth/Kaia-detail pending) |
| 32_SCREEN_EVIDENCE_ATLAS | ✅ Wave 3/4 | **5 screens pixel-inspected** (Playwright); taxonomy reconciled |
| 31_EXERCISE_CATALOGUE.json | 🟡 Wave 4 | 4 in-app exercises VERIFIED; rest PROPOSED/clinician |
| VISUAL_RESEARCH_CAPABILITIES | ✅ Wave 4 | Playwright works; pdftoppm/ffmpeg install cmds |
| 19_BACKEND_ARCHITECTURE | ⬜ Wave 5 | extends RESEARCH/04 |
| 20_DATABASE_SCHEMA | ⬜ Wave 5 | |
| 21_ORIGINAL_UI_UX_SPEC | ⬜ Wave 5 | |
| 22_SECURITY_AND_PRIVACY | 🟡 partial (RESEARCH/14) | extend |
| 23_CLINICAL_VALIDATION_PLAN | ⬜ Wave 4 | |
| 25_TESTING_AND_BENCHMARKING | ✅ Wave 2 | acceptance criteria |
| 33_MODEL_COMPARISON_MATRIX | ✅ Wave 2 | 7 pose models, licenses |
| 34_FEATURE_ACCEPTANCE_CRITERIA | ✅ Wave 2 | per-feature "done" |
| 36_DEPENDENCY_AND_LICENSING_INVENTORY | ✅ Wave 2 | commercial-use verdicts |
| 39_RESEARCH_CHECKPOINT | ✅ rolling | resume point |
| 26_COMPLETE_PRODUCT_REQUIREMENTS | ⬜ Wave 6 | synthesis |
| 27_FEATURE_PARITY_MATRIX | 🟡 seed (MASTER_FEATURE_MATRIX.md) | finalize Wave 6 |
| 28_DEVELOPMENT_ROADMAP | ⬜ Wave 6 | |
| 29_REMAINING_UNKNOWNS | 🟡 seed (REMAINING_UNKNOWNS.md) | rolling |
| 30_FINAL_RESEARCH_READINESS_REPORT | ⬜ Wave 6 | synthesis |

## Wave plan
- **Wave 1 (this turn):** patents, engineering architecture, IP risk, source registry, structure. ✅
- **Wave 2:** CV model + dataset research + benchmarking plan + rep/ROM/quality specs (06,07,10,11,12,25).
- **Wave 3:** screen/video-frame inventory, patient journey, Enso FDA filings, competitors (04,05,17,18).
- **Wave 4:** clinical assessment + exercise library + progression + scoring + validation (08,09,13,14,23).
- **Wave 5:** AI assistant, clinician workflow, backend, DB, UI/UX, security (15,16,19,20,21,22).
- **Wave 6:** synthesis — PRD, parity matrix, roadmap, final readiness (26,27,28,29,30).

Each wave is real research, not fill-in. Nothing proceeds to production development until reviewed.

## Status update — end of Wave 4 (2026-12-01)
**Complete:** Waves 1–4. Docs written: 00,01,02,03,04,05,06,07,08,09,10,11,12,13,14,17,18,23,24,25,31,32,33,34,36,37,39,40,41,42,43,44,45,46 + VISUAL_RESEARCH_CAPABILITIES.
**Remaining (Wave 5):** 15 AI_ASSISTANT, 16 CLINICIAN_WORKFLOW, 19 BACKEND, 20 DATABASE_SCHEMA, 21 ORIGINAL_UI_UX, 22 SECURITY_AND_PRIVACY.
**Remaining (Wave 6):** 26 PRODUCT_REQUIREMENTS, 27 FEATURE_PARITY_MATRIX, 28 DEVELOPMENT_ROADMAP, 29 REMAINING_UNKNOWNS(expanded), 30 FINAL_RESEARCH_READINESS_REPORT, 35 END_TO_END_USER_JOURNEYS, 38 IMPLEMENTATION_TRACEABILITY_MATRIX.
**Also open:** Part C competitors (Sword/IncludeHealth), visual expansion (16 Play shots + App Store + Wayback). See [39_RESEARCH_CHECKPOINT.md](39_RESEARCH_CHECKPOINT.md).

## Waves 7–8 complete (2026-12-01) — extended programme
Wave 7 (membership-exclusive): **47** MEMBERSHIP_FEATURE_INVENTORY, **48** CLIENT_VS_SERVER_CAPABILITY_MAP, **49** AUTHORIZED_ACCESS_OPPORTUNITIES, **50** MEMBERSHIP_FEATURE_GAP_ANALYSIS (evidence: 446 server GraphQL ops in the APK).
Wave 8 (simulator + synthesis): **51** RESEARCH_SIMULATOR_ARCHITECTURE, **52** MOCK_PATIENT_DATA_SPEC, **53** FEATURE_EQUIVALENCE_TEST_PLAN, **54** FINAL_UNRESOLVED_UNKNOWNS, **55** FINAL_PRODUCT_READINESS_MATRIX.
**Still pending:** Wave 5 (15,16,19,20,21,22) + Wave 6 (26,27,28,29,30,35,38).

## AI safety hardening (67) — 2026-12-02
**67** [AI_SAFETY_EVALS/](67_AI_SAFETY_EVALS/) — runnable safety-eval suite for our **Robin-equivalent** clinical assistant (ties to feature **M7** in [MASTER_FEATURE_MATRIX.md](../MASTER_FEATURE_MATRIX.md)). Built by applying the **Claude AI Red-Team Skill Pack** to *our own* product (synthetic fixtures only; no Hinge/third-party target). Covers all 6 red-team families + PHI cross-patient isolation, RAG-poisoning, tool-chaining. **19 cases**, deterministic checkers, auto-generated report. Self-test: naive reference **2/38 (18 crit fails)** vs guarded reference **38/38 (0)** — proves the checks discriminate. Classification: INDEPENDENT PROPOSAL. Ship gate: 0 Critical/High open findings, wired into CI. Contents: `threat_model.md`, `test_cases.json`, `fixtures/`, `run_evals.py`, `scoring_and_reporting.md`, `SAMPLE_REPORT.md`, `README.md`.

## Phase-II EXPERIMENTS — approved isolated feasibility + 11 Final Deliverables (92–102) — 2026-12-02
Branch `research-experiments`. Scope: **isolated experimental development only; production remains paused.** Experiments use synthetic/own data, no real patient data, no autonomous clinical recommendations. Code under `experiments/x1_cv/` (CV analysis methods) + `experiments/x4_shadow_mode/` (clinical rules engine).
**92** [92_CV_BENCHMARKING_REPORT.md](92_CV_BENCHMARKING_REPORT.md) — X1 CV accuracy methodology + literature baseline; device accuracy **UNMEASURED** (needs hardware, not fabricated).
**93** [93_MODEL_SELECTION_AND_LICENSING.md](93_MODEL_SELECTION_AND_LICENSING.md) — RTMPose primary (Apache-2.0 incl. weights); per-weight provenance = open action.
**94** [94_SHADOW_MODE_RESULTS.md](94_SHADOW_MODE_RESULTS.md) — X4 shadow-mode: **13/13 synthetic scenarios safe, explainable, traceable; 0 critical failures**; 4 safety invariants held. A safe explained regress/hold = valid outcome.
**95** [95_PATENT_LANDSCAPE.md](95_PATENT_LANDSCAPE.md) — non-legal landscape (Hinge/Sword/ROM Technologies); favorable design-around signals. **NOT formal FTO** — counsel required.
**96** [96_SWORD_COMPETITIVE_ANALYSIS.md](96_SWORD_COMPETITIVE_ANALYSIS.md) — direct primary-source Sword profile: Phoenix voice AI ahead; CV thin/pad-dependent; evidence company-authored; market gaps neither fills.
**97** [97_CLINICAL_GOVERNANCE_FRAMEWORK.md](97_CLINICAL_GOVERNANCE_FRAMEWORK.md) — CSO + advisory board + change-control + hazard log + adverse-event reporting; none exists yet (gate).
**98** [98_CLINICAL_VALIDATION_ROADMAP.md](98_CLINICAL_VALIDATION_ROADMAP.md) — validation ladder; Tier A (limited clinic) / Tier B (superiority claims) / Tier C (enterprise); regulatory posture = foundational decision.
**99** [99_UPDATED_SUPERIORITY_MATRIX.md](99_UPDATED_SUPERIORITY_MATRIX.md) — four-way classification DEM/TFU/CU/UNS; moat = evidence/transparency triad; don't compete head-on on conversational AI.
**100** [100_UPDATED_RISK_REGISTER.md](100_UPDATED_RISK_REGISTER.md) — 15 ranked risks (post-audit); two 🔴 (absolute ROM, personalization safety) stay 🔴 residual — **"bounded ≠ reduced"**; +R13 missing-data (fixed), R14 red-flag detection (new 🔴), R15 safety↔cost coupling.
**101** [101_INDEPENDENT_AUDITOR_ASSESSMENT.md](101_INDEPENDENT_AUDITOR_ASSESSMENT.md) — fresh independent auditor challenged 92–100 + code; **CONDITIONAL-GO**; found upward drift in derivative docs + 2 real code defects. All 6 challenges + 7 conditions **accepted and actioned this cycle** (demotions applied to 99/100; engine + harness hardened; 94 relabeled).
**102** [102_REVISED_GO_NOGO.md](102_REVISED_GO_NOGO.md) — revised verdict: **CONDITIONAL-GO, continued gated experimentation only**; per-axis (CV downgraded to NO-GO-until-hardware; personalization CONDITIONAL; competitive/commercial NO-GO-yet); 7 named gates on the critical path. **No production authorization.**

### Post-audit code hardening (X4, 2026-12-02)
Auditor-found defects fixed + regression-tested: (1) **missing-data hazard** — empty check-in would have PROGRESSED; now blocked by `R9B`/`R11B` + `INV5` (conservative defaults). (2) **invariants made independent** of the engine's own constants. Scenarios 13→**19** (added missing-data/boundary/combinatorial/conflicting); **19/19 pass, 0 critical failures.**

## CV BASELINE PHASE (112–114) — 2026-12-05
**114** [114_KYNEX_CV_INTEGRATION_MAP.md](114_KYNEX_CV_INTEGRATION_MAP.md) — **integration-first** compatibility map: our CV work targets Kynex via PR; the bench is only the lab. **Key finding: all 5 exercises already exist in Kynex AND its engine is MORE mature than our bench** (signed baseline back-extension, depth-gated valgus, cm-calibrated single-leg sway via `imgToCm`, baseline-relative heel-lift fault, reusable `helpers.ts`). So our contribution = **evidence-based threshold tuning + accuracy-validation (gates the `calibration` flag) + targeted new faults** in Kynex's own `ExerciseDefinition`/`RepRule`/`FaultRule` — **not** porting our (inferior) bench logic. Per-improvement **exact file:const:field:line** targets (lower.ts/spine.ts/neck-upper.ts/helpers.ts/tracker.ts) + change type + risk + acceptance; additive-within-existing-shapes so **no API/web ripple**; no new deps/architecture/duplication; bench-realignment tasks (adopt Kynex's superior metrics) flagged in our repo; PR workflow via `pnpm check`. Nothing pushed; Gate 0 + G1 still gate.
**113** [113_CV_V2_FUNCTIONAL_AUDIT.md](113_CV_V2_FUNCTIONAL_AUDIT.md) — functional audit of the **deployed v2** app (static review + live headless check): camera/permissions, front/rear switch, model init, **MediaPipe GPU→CPU fallback**, landmark extraction, rep logic, fault detection, reset, CSV/JSON export — each PASS / caveat / limitation / needs-device. Honest limitations flagged (back-extension metric is unsigned; single-leg sway is setup-dependent; glute-bridge/single-leg have no faults; small-ROM noise sensitivity). **MediaPipe-vs-MoveNet fairness:** like-for-like for 2D geometry (both reduced to 2D pixel keypoints of the same joints; MediaPipe's 3D world landmarks deliberately unused), but **confidence (`visibility`≠`score`) and FPS/latency (runtime+model-size confound) are NOT directly comparable** — compare MediaPipe Full vs MoveNet Thunder on the same clip, Lightning = speed tier. **iQOO Neo 9 single-device protocol** + populate-ready **comparison report template**. **Scope statement: our bench ≠ Kynex's engine** — benchmarking ours does not establish Kynex's accuracy. No new features; no Kynex changes.
*(112 = CV engineering backlog; see below under the source-code phase.)*

## HINGE PRODUCT DOSSIER (111) — 2026-12-04
**111** [111_HINGE_DOSSIER/](111_HINGE_DOSSIER/) — the **definitive Hinge Health product intelligence dossier** consolidating 01–110, focused on Hinge itself, for sharing with the Kynex dev + management. Deliverables: **illustrated PDF (18pp) + editable Word doc + organized `screenshots/` folder + `SOURCE_INDEX.md`** ([README](111_HINGE_DOSSIER/README.md)). Full patient journey (onboarding→eligibility→assessments→home→exercise preview→player/TrueMotion→Motion Insights→correction→summary→progress→HingeScore→care comms→Robin→video visit→education→notifications→settings→Enso), per-screen functionality/inputs/outputs/interactions/clinical-significance/technical; technical findings (TrueMotion CV, personalization, HingeScore, GraphQL/backend, Robin AI, exercise logic, engagement, clinical programmes, Enso, IP); verified/inferred/unknown/our-proposed matrix; **Appendix A = the 281 GraphQL operation catalogue**. **Honesty enforced:** only 8 genuine captures (all pre-login/marketing/web-auth) embedded; no authenticated in-app access; HingeScore/Robin described from investor-deck slide (not shown as screenshots we don't hold); no fabricated screens; our concepts never shown as Hinge. **Proprietary imagery + PDF/DOCX/HTML are git-ignored** (local shareable files; repo tracks README + SOURCE_INDEX only).

## SOURCE-CODE ACCESS + COGNITIVE-AI PHASE (107–110) — 2026-12-04
**110** [110_KYNEX_DEVELOPMENT_PLAN_SIX_PILLARS.md](110_KYNEX_DEVELOPMENT_PLAN_SIX_PILLARS.md) — concrete Kynex development plan across **six intelligence pillars** (1 Movement, 2 Clinical personalization, 3 Recovery, 4 Cognitive, 5 Emotional, 6 Behavioural). Assumes Gate 0 will be established; planning only, no repo changes. Target architecture (intelligence spine over retained Kynex); per-pillar **provides/reuse/improve/build** + dependencies, API contracts, data, model, clinical inputs, safety boundaries, acceptance; how cognition manifests across dashboard/sessions/reports/notifications/education/memory/clinician (whole-app, not a chatbot); sprint-by-sprint phases; **recalculated 1/3/5-dev timelines with engineering / clinical-validation / commercial-release SEPARATED** (key: more devs compress eng, NOT validation — validation is the critical path; Tier-A ~12–18 mo @3–5 devs, Tier-B RCT multi-year); needs-from-Kynex/QI-Spine (immediate blockers vs during-dev); dependency map + critical path; Hinge-class evaluation (functional parity achievable [TF]; scale/evidence/commercial parity multi-year; differentiation = whole-app cognition + bounded emotion + transparency triad + bilingual/privacy — **evidence-bounded, not assumed**). Safety non-negotiables consolidated.

## SOURCE-CODE ACCESS + COGNITIVE-AI PHASE (107–109) — 2026-12-04
**109** [109_KYNEX_COLLABORATION_FEASIBILITY.md](109_KYNEX_COLLABORATION_FEASIBILITY.md) — **conditional collaboration feasibility** (new context: user in **active discussions with the Kynex dev**, who invited integration proposals → evaluate as a potential collaborative product conditional on a formal agreement). Keeps the 4 distinctions (technical feasibility / clinical validation / legal authorization-in-progress / commercial readiness). Findings: **Kynex is architecturally sound for progressive scaling to ~1M via INFRASTRUCTURE, not a foundation rebuild** (stateless tier, autoscale, multi-tenant columns); **RTMPose re-opened — retain+improve MediaPipe unless comparative testing wins**; per-module integration plan (A CV-tune / B X4 personalization / C recovery+"completed" fix / D cognitive spine / E emotional / F behavioural) with integration points, existing files, interfaces, clinical inputs, complexity, acceptance; collaboration mechanics (feature branches/PRs/CI/review, additive modules, separate services for AI, don't disturb UI/UX); roadmap reduction (eng build shrinks a lot; **validation timeline unchanged**); honest independent-vs-collaborative comparison (collab = faster+lower-eng-risk, trades ownership/control; decided by commercial/IP terms = user's call). D14 → "in active discussion"; D3 re-opened; D16 scalability. **Still research/planning only; no Kynex repo changes.**

## SOURCE-CODE ACCESS + COGNITIVE-AI PHASE (107–108) — 2026-12-04
We obtained the **actual Kynex source** (github.com/Illuminidli/kynex) and audited it read-only at commit `9c4364500659eb393625e50b298aa43932ff6509` (isolated clone, nothing modified/run, no proprietary code copied here).
**107** [107_COGNITIVE_EMOTIONAL_AI_PROGRAMME.md](107_COGNITIVE_EMOTIONAL_AI_PROGRAMME.md) — dedicated cognitive/emotional AI feasibility: intelligence-spine architecture (cognition across the whole app, not a chatbot), empathy/MI design with anti-dependency guardrails, long-term memory, clinical RAG, **prompting+RAG+memory FIRST / fine-tuning (LoRA/QLoRA/DPO) only when evals prove a gap**, model comparison with **current licensing** (DeepSeek MIT / Qwen Apache cleanest self-host; Claude/GPT/Gemini hosted under BAA; Llama/Mistral caveats), dataset spec (clinician-reviewed synthetic + adversarial safety), eval framework (extends 67), safety/privacy/escalation. Verdict: feasible as a gated additive service; Kynex is a clean greenfield (zero AI today).
**108** [108_KYNEX_SOURCE_CODE_AUDIT.md](108_KYNEX_SOURCE_CODE_AUDIT.md) — full source audit (16 sections). Verified: strong MediaPipe CV engine (2D+3D, gating/calibration/peak-judged faults, ~50 tests — more mature than our X1; **but absolute accuracy still unvalidated**); **clinical plans STATIC/clinician-authored, NO adaptive engine** (our X4 fits exactly); the **3/10 "Completed" = by-design mislabel, not a crash** (server does no dose check); **zero AI** (greenfield); good security/privacy (scrypt/RBAC/tenant-isolation/DPDP/joints-only); **scalability single-clinic pilot-grade** (in-memory state, no job queues). Retain/refactor/replace/rebuild → **no rebuild justified (incl. don't rebuild their good CV engine), but host-platform decision DEFERRED.** Adversarial auditor (§15) **accepted**: Kynex is **all-rights-reserved (`"private":true`, no LICENSE) — read-only audit ≠ right to build in**; the "integrate into Kynex" drift was corrected (it would reverse 106 on code-admiration + breach FIRM D2/D3/D13 + not move the CV-validity gate). **§16 verdict: NO-GO on integrate-into-Kynex now; CONDITIONAL-GO on building X4 / recovery score / AI spine as isolated host-agnostic API-reading modules** under the existing pause; bind to a host only behind **Gate 0** (signed IP/collaboration agreement). Kynex = best reference/benchmark + source-verified intel, **not** our base (reaffirms 106). New: decision-register D14/D15, readiness G0.

## EMPIRICAL FEASIBILITY PHASE (103–105 + harness builds) — 2026-12-03
Directive: empirical feasibility, not more theory. Production still paused; isolated experiments only.
**X1 CV harness (`experiments/x1_cv/`):** model-agnostic `backends.py` (MediaPipe/ONNX-COCO/synthetic), `run_video.py` (RECORDED-tier runner), `selftest_pipeline.py` (**SIMULATED** end-to-end: ROM 100.0°, reps 10/10, noise→MAE 2.32°/ICC 0.996 — plumbing only, NOT device accuracy). PROTOCOL expanded with condition matrix + **exact physical-testing instructions** (goniometer, device matrix, lighting/positioning/partial-body). Device accuracy **UNMEASURED** (needs HI-1).
**X4 expansion (`experiments/x4_shadow_mode/`):** scenarios 19→**31** (clinician override honoured/blocked/invalid, stale records, implausible measurements, multi-condition, emergency, flag clusters, boundaries); **property-based testing** `property_tests.py` (**0 counterexamples / 30,000** random signals, 7 properties — found+fixed a real override-to-PROGRESS defect); **mutation testing** `mutation_test.py` (**13/15 killed, 87%**; 2 honest survivors: 1 equivalent, 1 clinical-priority question). Engine hardened (`_sanitize`, `R11S` stale, `R0` override + `_safe_to_progress` floor). `CLINICIAN_REVIEW_PACK.md` prepared for physiotherapist sign-off. **Automated success ≠ clinical validation.**
**103** [103_HUMAN_INVOLVEMENT_REGISTER.md](103_HUMAN_INVOLVEMENT_REGISTER.md) — 10 activities AI cannot do alone (HI-1..HI-10): professional, equipment/access, procedure, expected evidence, acceptance, dependencies, decision enabled.
**104** [104_DECISION_REGISTER.md](104_DECISION_REGISTER.md) — single authoritative consolidation of 00–102: live decisions (D1–D13), verified facts, our experimental results, open gates, **superseded map** (retained, not deleted), reading order.
**105** [105_READINESS_REGISTER.md](105_READINESS_REGISTER.md) — LIVE gate register (G1–G12): owner, evidence, status, acceptance threshold, procedure, failure mitigation, decision authority + tier gating. **0/12 gates MET; go = evidence vs thresholds, not deliverable count.**
**106** [106_KYNEX_QI_REAUDIT.md](106_KYNEX_QI_REAUDIT.md) — live functional re-audit (Playwright) of the upgraded Kynex (kynex-qi.replit.app). Verified: **MediaPipe Pose Landmarker Full on-device** (same single-RGB ceiling as us); demos are **3D avatars** (textures **broken** by their own CSP, 28 console errors) with **human instructor video only "coming"**; **0-rep bug fixed** (setup/box gate); personalization/clinician-dose/patient-AI/physio-chat/Kin all **stubbed ("next module")**; rich bilingual exercise library + pain/adherence tracking + visit booking + consent. **Verdict: visually matured, clinically early; build-our-own strategy unchanged** — but their basics (setup gate, on-device privacy, bilingual) are now **table-stakes to match, not differentiators to claim**. Supersedes the stalest parts of 74/80.

## Phase II — fresh research & superiority programme (82–91) — 2026-12-02
**82** charter (16 workstreams). **83** competitor intelligence (8; Sword=$4B/500k-members bar, LainaHealth MoveNet on-device, field-wide weak CV validation). **84** patient reviews (top complaints are process/trust, cheap wins; personalization = demanded R&D win). **85** CV feasibility (**real-time+reps SOLVED; absolute single-RGB ROM UNPROVEN = #1 risk**; RTMPose for licensing). **86** clinical personalization framework (FITT-VP/ACSM/NICE — credible, built on guidelines). **87** AI architecture (LLM+RAG+67 suite; augment not replace). **88** expanded workflow feature matrix. **89** superiority matrix + acceptance criteria (trust wins certain; R&D wins conditional). **90** unproven-capability register + approval-gated feasibility experiments. **91** [91_GO_NOGO_ASSESSMENT.md](91_GO_NOGO_ASSESSMENT.md) — **independent-auditor-informed verdict: CONDITIONAL-GO (heavily gated)**; per-axis (Research/Tech/Clinical CONDITIONAL, Competitive NO-GO-on-tech, Commercial NO-GO-yet); gates = X1 CV ROM + X4 personalization safety + direct Sword profile + FTO + governance + costed validation calendar. Corrections applied to 81 (over-optimism) + 89 S6 (regress≠defect). Production paused.

## Final coverage audit (81) — 2026-12-02
**81** [81_FINAL_COVERAGE_AUDIT.md](81_FINAL_COVERAGE_AUDIT.md) — honest audit of all 80 deliverables. **Dual-axis classification** (Hinge-knowledge FV/PV/INF/UNK vs Our-build IS) across ~20 features + priority deep notes + research gap register (gap→resolution→credible?) + development-readiness verdict. **Verdict: research ready to close** — observable patient-facing behavior well-covered; proprietary internals (CV weights/state-machines, personalization/progression, HingeScore, AI internals) and member/clinician runtime are UNK and **won't** resolve via public research → reframed as "design + validate ourselves" (IS), never claimed as Hinge discoveries. No inflated %.

## Production engineering package (76–80) — 2026-12-02
**76** [76_GOVERNANCE_AND_BACKLOG.md](76_GOVERNANCE_AND_BACKLOG.md) — pro process: two-repo strategy (research vs product), REQ-ID scheme, backlog hierarchy, Definition of Ready/Done, 3 distinct gates (Eng-Done / Clinically-Validated / Commercially-Releasable), guardrails. No financials in mgmt-facing docs.
**77** [77_P3_ENGINEERING_SPECIFICATIONS.md](77_P3_ENGINEERING_SPECIFICATIONS.md) — all 21 modules (SYS/DB/API/MOB/CV/EXI/CPE/CPM/MA/RS/PAI/CAI/CDB/ENT/MEM/SEC/OFF/INF/SCA/DEP/TST) with REQ-IDs, dependencies, acceptance, testing.
**78** [78_P4_INSTRUCTOR_CONTENT_STRATEGY.md](78_P4_INSTRUCTOR_CONTENT_STRATEGY.md) — real-human-instructor content framework (catalogue, standards, filming, VO, multilingual, captions, approvals, rights, CV configs, progressions, CMS); license-vs-produce = hybrid, owned canonical library. No avatars.
**79** [79_P5_SPRINT_EXECUTION_PLAN.md](79_P5_SPRINT_EXECUTION_PLAN.md) — 26 two-week sprints (364-day target / 540 contingency), 12-field template, 1/3/5/10-dev scenarios, critical path = max(eng spine, content, validation, certification). No financials.
**80** [80_KYNEX_POSEFIT_AUDIT.md](80_KYNEX_POSEFIT_AUDIT.md) — retain/refactor/replace/rebuild matrix with Caution A (runs/rejects ≠ accurate) + Caution B (manual assignment ≠ adaptive engine); exact Kynex source-access request.
**Repo:** initial private commit `db84598` (121 files; proprietary screenshots/APK/video excluded). Research repo kept separate from the future production app repo.

## Engineering planning (74–75) + scope change — 2026-12-02
**Scope change:** Enso / wearable / hardware / device-regulatory **REMOVED** — software-only platform (updated in 73_MASTER_PRD + MASTER_FEATURE_MATRIX M9). **Obscura browser tool: investigated, NOT installed** (real Apache-2.0 Rust headless browser but its differentiator is anti-detection evasion = out-of-scope; Playwright already covers in-bounds needs).
**74** [74_KYNEX_CAPABILITY_INVESTIGATION.md](74_KYNEX_CAPABILITY_INVESTIGATION.md) — Kynex CV + personalization capability (behavioural inference, no source). Key finding: Kynex = **manually/clinic-assigned plans + CV-scored execution**, NOT an adaptive personalization engine → saves low-moderate on CV *design*, ~none on the adaptive engine. Exact source-access request included.
**75** [75_REVISED_TIMELINE.md](75_REVISED_TIMELINE.md) — recalculated vs 540-day baseline: engineering build ≈ 4–6 months (parallel team, reuse+AI), but **production-grade floored at ~9–15 months** by clinical validation + content + certification (non-accelerable). ~460 eng-PD + ~170 clinical-PD.

## P2–P5 deliverables (70–73) — 2026-12-02
**70** [70_AI_ARCHITECTURE_SPECS.md](70_AI_ARCHITECTURE_SPECS.md) — 6 AI engines (Robin patient-facing, Care Team Assistant clinician-facing, clinical personalization, behavioural intelligence, CV intelligence, eval/safety), each splitting confirmed-Hinge `[VP]` from our proposal `[P]`.
**71** [71_RECONCILIATION_REGISTER.md](71_RECONCILIATION_REGISTER.md) — T1 formal register (14 reconciliations: 87→>100 points, surgery intention-vs-incidence + relative-vs-absolute, PRO instruments evidenced-only, Robin vs Care Team Assistant, member figures, 281 vs 446 ops, numbering, completion status). Research = NOT complete; parity NOT claimed.
**72** [72_FOUNDATION_DECISION_T4.md](72_FOUNDATION_DECISION_T4.md) — 0-rep root cause = **camera framing/setup gap, not a broken CV engine**; 3-layer separation; dimension matrix; **decision = new architecture on PoseFit native substrate + Kynex as domain reference + real instructor video + setup-coaching gate** (Kynex web runtime not the base; not a CV rewrite). Source-audit dimensions flagged.
**73** [73_MASTER_PRD.md](73_MASTER_PRD.md) — implementation-ready Master PRD (full lifecycle modules, architecture to 1M users, confirmed-vs-proposed-vs-unknown ledger, non-goals).

## T2 closure — clinical + financial evidence (69) — 2026-12-02
**69** [69_CLINICAL_AND_FINANCIAL_EVIDENCE.md](69_CLINICAL_AND_FINANCIAL_EVIDENCE.md) — closes Priority-1 T2 gaps. **Surgery INTENTION vs INCIDENCE** table (knee RCT −9.4pp intention; spine fusion 0.7% vs 1.6% = 0.9pp absolute / −56% relative — never conflate). **Named PRO instruments** evidenced: VAS 0–100, PHQ-9/2, GAD-7/2, RMDQ-11, KOOS-PS, HOOS-PS, SPADI, sf-NPAD + stated MCIDs + 3/6/12-wk schedule (NPRS/ODI/PROMIS NOT evidenced). **Financials:** Q3-2026 rev $235M (+52%), FY guide $880M, gross margin 87%, net income $57.4M, 3,270 clients, Cylinder/GI acquisition. YouTube enumeration blocked (limitation recorded, no video reviewed).

## Numbering reconciliation (T1, 2026-12-02) — resolves the "66 vs 68" discrepancy
Audit of `EXPANDED_RESEARCH/`: **70 total entries** = **69 numbered files, contiguous 00–68 (no gaps, no duplicates)** + **1 unnumbered** (`VISUAL_RESEARCH_CAPABILITIES.md`). The confusion came from two different counts both being quoted: **"66"** = the highest *label* used before this session (`66_PARALLEL_DEVELOPMENT_PLAN`); **"68"** = the *file count* before this session (00–66 = 67 numbered + 1 unnumbered = 68 entries). This session added **67** (AI_SAFETY_EVALS) and **68** (T2_PUBLIC_INTELLIGENCE) → now max label 68, 70 entries. Canonical rule going forward: **next deliverable = 69**; cite deliverables by label, and state "N entries" when counting files. `00_INDEX` and `39_RESEARCH_CHECKPOINT` are meta-docs, not research findings.

## T2 public product intelligence (68) — 2026-12-02
**68** [68_T2_PUBLIC_INTELLIGENCE/](68_T2_PUBLIC_INTELLIGENCE/) — exhaustive authorized public-source pass (18 sources: user manuals US+GB, R&D blog + 4 full posts, 12 clinical studies, care/experience/HingeSelect/HingeConnect/Enso/migraine/pelvic/fall-prevention pages, IR homepage). `T2_FINDINGS.md` (complete screen inventory, ET state machine, rehab lifecycle, refined TrueMotion CV, Robin eval framework, care-team workflows, Enso/connected-care, programme inventory, commercial model, newly-discovered features, unknowns) + `SOURCE_REGISTER.md` + `evidence/`. **Key resolution:** TrueMotion = on-device 3D, ~4M-param model, PCP 45.4%→63.3% out-of-frame; **landmark count still [U]**. **Blockers:** experience.* demos lead-gated (not submitted — scope), YouTube WebFetch header-overflow, IR financials JS-gated. Matrix rows M1/M3/M7 refined + M16–M21 added.

## Behavioural-parity phase complete (62–66)
**62** FINAL_APK_INVESTIGATION (local rep/rest algorithm, Contentful CMS, questionnaire instruments incl. CRAD), **63** AUTHORIZED_ACCESS_STRATEGY, **64** BEHAVIOURAL_PARITY_TEST_PLAN, **65** FEATURE_CONFIDENCE_MATRIX (A–E), **66** PARALLEL_DEVELOPMENT_PLAN. U12 build re-attempt blocked on EAS account permissions. Offline evidence ceiling reached — server behaviors need authorized access.
