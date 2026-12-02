# 39 — Research Checkpoint (persistent; resume from here)

Last updated: **2026-12-01, end of Wave 3.** This file lets any session resume without re-doing work. PoseFit paused (U12 build verification only).

## Progress
| Wave | Scope | Status |
|---|---|---|
| 1 | Patents, engineering arch, IP risk, source registry, structure | ✅ complete |
| 2 | CV depth, datasets, model matrix, licensing inventory, rep/ROM/quality specs, benchmarking, acceptance | ✅ complete |
| 3 | Screen inventory+atlas, patient journey+session, Enso FDA, competitors | ✅ complete |
| 4 | Clinical assessment, exercise library+catalogue, progression, scoring, validation, clinician-review; + visual expansion, nav map, session FSM, points, screen spec, interaction matrix, history | ✅ complete |
| 5 | AI assistant (15), clinician workflow (16), backend (19), DB (20), UI/UX (21), security (22) | ✅ complete |
| 6 | Synthesis: PRD (26), parity (27), roadmap (28), unknowns (29), readiness (30), journeys (35), traceability (38) | ✅ complete |
| +A–F | 56 GraphQL catalogue (281 ops), 57 programme matrix, 58 dynamic-config, 59 clinical data model, 60 completeness audit, 61 backlog | ✅ complete |

## Documents written so far
RESEARCH/ (00–14, prior) · MASTER_FEATURE_MATRIX.md · REMAINING_UNKNOWNS.md · RESEARCH_READINESS_REPORT.md · POSE_APP_PLAN.md (incl. U12).
EXPANDED_RESEARCH/: 00_INDEX, 01_SOURCE_REGISTRY, 02_PATENT_PORTFOLIO_ANALYSIS, 03_ENGINEERING_ARCHITECTURE, 06_COMPUTER_VISION_RESEARCH, 07_DATASET_AND_MODEL_RESEARCH, 10_REPETITION_COUNTING_SPEC, 11_RANGE_OF_MOTION_SPEC, 12_MOVEMENT_QUALITY_SPEC, 24_PATENT_AND_LICENSING_RISKS, 25_TESTING_AND_BENCHMARKING, 33_MODEL_COMPARISON_MATRIX, 34_FEATURE_ACCEPTANCE_CRITERIA, 36_DEPENDENCY_AND_LICENSING_INVENTORY, 39_RESEARCH_CHECKPOINT.

## Remaining deliverables
04_PUBLIC_SCREEN_INVENTORY, 05_COMPLETE_PATIENT_JOURNEY, 08_EXERCISE_LIBRARY_SPECIFICATION, 09_CLINICAL_ASSESSMENT_RESEARCH, 13_PROGRESSION_ENGINE_SPEC, 14_PROGRESS_AND_SCORING_SPEC, 15_AI_ASSISTANT_SPEC, 16_CLINICIAN_WORKFLOW_SPEC, 17_CONNECTED_DEVICE_RESEARCH, 18_COMPETITIVE_ANALYSIS, 19_BACKEND_ARCHITECTURE, 20_DATABASE_SCHEMA, 21_ORIGINAL_UI_UX_SPEC, 22_SECURITY_AND_PRIVACY, 23_CLINICAL_VALIDATION_PLAN, 26_COMPLETE_PRODUCT_REQUIREMENTS, 27_FEATURE_PARITY_MATRIX, 28_DEVELOPMENT_ROADMAP, 29_REMAINING_UNKNOWNS(expanded), 30_FINAL_RESEARCH_READINESS_REPORT, 31_EXERCISE_CATALOGUE.json, 32_SCREEN_EVIDENCE_ATLAS, 35_END_TO_END_USER_JOURNEYS, 37_CLINICIAN_REVIEW_REQUIREMENTS, 38_IMPLEMENTATION_TRACEABILITY_MATRIX.

## Key decisions locked (with evidence)
- **TrueMotion = acquired wrnch (2021); "87 points" = 2021 wrnch claim, current count UNKNOWN.** (03)
- **Pose engine: MediaPipe (Apache-2.0).** AVOID OpenPose + VideoPose3D (non-commercial). (33,36)
- **Datasets: AMASS/3DPW/Human3.6M non-commercial → cannot train commercial model.** UI-PRMD (public domain) usable; KIMORE/COCO to verify. Primary = our consented clinician-labeled capture. (07)
- **Rep counting: on-device joint-angle FSM** (not TransRAC). (10)
- **IP: rep-counting+form-feedback overlaps patent Family B → #1 FTO gate.** Clean-room ≠ patent-safe. (24)
- **react-native-vision-camera V4 unmaintained; V5 out** → migration debt (affects PoseFit/U12). (36)
- **India MVP scope recommendation: wellness/education, no clinical claims** (lowest CDSCO friction). (RESEARCH/14)

## Wave 3 findings (new, verified)
- **Enso = Class II OTC TENS**, K233784 (2024), predicate CUR Model 1 (K160052), bench-only; Enso-for-Migraine K254216 (2026). Hardware=stimulation (regulated); app=BLE control+OTA. **We won't build stim hardware.** (17)
- **Hinge ROM clinical thresholds (public):** MDC+MCID method; ~9° squat/hip, ~3° knee-ext; smoothing lag underestimates peak ROM. Adopted MDC/MCID method for our thresholds. (11)
- **Hinge 3D pose (public):** ~4M-param model, Bounding-Box Detector-Tracker 2.0, partial-view augmentation, out-of-frame PCP 45→63%. (03)
- **VisionCamera V5.2.5 = breaking Nitro rewrite** (`useFrameProcessor`→`useFrameOutput`); **no MediaPipe V5 plugin; our V4 pose binding won't port trivially.** PoseFit stays V4. (36)
- **MediaPipe Pose model WEIGHTS = Apache-2.0** (commercially usable); training data noted. (36)
- **Competitors:** camera-CV rehab is a validated crowded space (Kemtai "111 pts" edge, MedBridge CV scoring, Physitrack motion-capture "coming soon", Kinotek/VALD markerless). "No video recorded" is table-stakes. (18)
- **Visual-inspection gap:** YouTube/Play/App Store JS-rendered, help.hingehealth.com DNS-fail → 0 screens pixel-inspected. Need authorized demo/browser walkthrough. (32)

## Wave 4 start — VISUAL BREAKTHROUGH (2026-12-01)
- **Playwright MCP works** → the "0 pixel-inspected" gap is closed for public app-store imagery. Captured + visually read **5 Hinge app screens** from Google Play (21 available): exercise session (3/6, "10 Points", pause), Home (0/3 weekly goal, "Anthony's daily playlist 12min", Enso card, **bottom nav Home/My Care/Progress/Library**), Exercise Therapy preview (Level 2, equipment chair/table), video visit (PiP + call controls), Enso (Lower Back, 45:01, 35% intensity ±, "Deep" waveform). (32)
- **4 individually-named in-app exercises** (Scapular squeeze, Head turns, Left elbow hang, Woodpecker). (31)
- **Play listing facts:** 68% pain reduction/12wk (Bailey JMIR 2020), 2M+ members, EU contraindications (fracture/instability/infection/cancer/cauda equina/recent surgery/under-18), "reload/swap exercises mid-session". (32)
- **Taxonomy reconciled (Part E):** OBSERVED-device (logcat telemetry, NOT pixels) vs OBSERVED-public (pixel-inspected screenshot). No contradiction.
- **Tooling:** pdftoppm/ffmpeg absent — install commands documented (VISUAL_RESEARCH_CAPABILITIES). pip install pymupdf was auto-denied; user can approve.
- **Caveat reinforced:** Hinge's published ROM thresholds (~9°/~3°) are NOT auto-transferable to our MediaPipe pipeline (different model/camera) — our thresholds need own validation. (11)

## Wave 4b — visual expansion + session/points (2026-12-01)
- **PyMuPDF installed**; investor deck rendered (77 slides). Inspected slides → **2 more screens pixel-inspected: HingeScore/Movement Analysis (ROM arc overlay, ROM°, pain slider, HingeScore chart w/ bands Limited/Moderate/Strong/Exceptional, "top 10%", "Discuss your score") and Robin (AI care assistant chat, escalate-to-PT, thumbs up/down).** Now 7 screens pixel-inspected total. (32)
- **Points/scoring are DISTINCT systems:** points (motivational) ≠ weekly goal ≠ Level ≠ pain (self-report 0–10) ≠ ROM (degrees) ≠ HingeScore (derived composite w/ bands). HingeScore formula UNKNOWN. (43)
- **~29 class-B publicly-recommended exercises** captured across lower-back/shoulder/neck/hand/prehab; 4 class-A in-app. (44, 31)
- Docs written: 40 (nav map), 41 (session state machine), 43 (points), 44 (public exercise evidence A/B/C), 46 (interaction matrix), VISUAL_RESEARCH_CAPABILITIES.
- Caution kept: control behavior NOT inferred from appearance; Hinge thresholds non-transferable.

## Wave 4 complete — docs written
Clinical: 08, 09, 13, 14, 23, 37. Visual/product: 40 (nav map), 41 (session FSM), 42 (screen-by-screen spec), 43 (points), 44 (public exercise evidence), 45 (history), 46 (interaction matrix), VISUAL_RESEARCH_CAPABILITIES. Updated 31 (class-B exercises), 32 (7 screens).
Clinical evidence (09): BBS/TUG/30s-STS public-domain-free; PROMIS free paper / digital needs licensing; ODI/KOOS/HOOS/DASH/NDI standard but licensing UNVERIFIED. All thresholds clinician-gated (37).

## Waves 7 & 8 complete (2026-12-01)
- **Wave 7 (membership features):** re-analyzed APK bundle → **446 GraphQL ops**; mapped member programs (MSK/pelvic/pregnancy/perisurgical/wellness/acute/chronic), server feature-flags+config, client-vs-server split. Docs: 47 (inventory), 48 (client/server map), 49 (authorized access), 50 (gap analysis). Finding: ~all member features are server-gated; APK = thin client + on-device CV.
- **Wave 8 (simulator + synthesis):** 51 (simulator architecture — local, fictional, no Hinge backend), 52 (mock patient data), 53 (feature equivalence test plan — Hinge-verified vs our proposed), 54 (final unresolved unknowns), 55 (final readiness matrix — 4 axes; NO 100%-understanding claim).

## Behavioural-parity phase — 62–66 complete (2026-12-01)
- **62 FINAL_APK_INVESTIGATION** (new offline behavioral evidence): rep/rest/ROM logic is **local JS** (`keypointToLineDist`, `AngleBetween`, `restSpeed/DisplacementThreshold`, `belowThresholdX/Y`, `smoothingFrames`) — convergent with our spec; **content via Contentful CMS** (ctfassets.net); **questionnaire item keys** incl. validated instruments (**CRAD** pelvic, falls-report, Enso-efficacy, surgery-likelihood, exercise too-easy/too-hard); local audio/haptic + error/loading/completion copy. Server-dependent: content, plans, scoring, programmes [U].
- **63 AUTHORIZED_ACCESS_STRATEGY** (official channels + transparent DRAFT request — NOT sent), **64 BEHAVIOURAL_PARITY_TEST_PLAN** (per-feature/programme observation framework for authorized access), **65 FEATURE_CONFIDENCE_MATRIX** (A/B/C/D/E), **66 PARALLEL_DEVELOPMENT_PLAN** (class-E/A work that can start independently).
- **U12 re-attempt: BLOCKED** — EAS permission mismatch (logged-in user ≠ `action_kamen` project owner). Not worked around. Needs `eas login` as owner, or approval to re-create under current account, or local build. PoseFit unchanged.
- **Offline ceiling reached:** server-driven content/decisions remain [U]; further behavioral parity needs **authorized access** ([63]/[64]).

## PROGRAMME COMPLETE — all deliverables 01–66 written (Waves 1–8 + A–F + behavioural-parity)
63 files in EXPANDED_RESEARCH/ (01–61 + 00_INDEX, 39_CHECKPOINT, VISUAL_RESEARCH_CAPABILITIES). JSON catalogues (31, 56) valid.
**Awaiting user review of the consolidated product spec before any production development** (per instruction).

## Open research threads (non-blocking; optional continuation)
- Capture remaining 16 Play screenshots + App Store + Wayback historical (Playwright) — [32],[45].
- Retry Sword Health / IncludeHealth via Crunchbase/LinkedIn/Wayback — [18].
- Verify ODI/KOOS/HOOS/DASH/NDI + PROMIS digital licensing — [09].
- Phase-0 gates before build: clinical scope, patent FTO, U12 native build, clinician sign-off, licensing — [28],[61].
- Re-score readiness [55] after gates.

## Coverage counts (end Wave 3)
Screens: OBSERVED-device 3 · DOCUMENTED ~10 · INFERRED ~25 · pixel-inspected 0. Exercises individually identified: ~0 named (only categories/body-areas) — exercise catalogue (31) must be built from our own clinician-authored set, not Hinge's. Patient workflows documented: ~14 session steps + 7 journey stages. Sources reviewed this programme: ~45 (8 patents, ~12 Hinge pages/blogs/deck, 7 pose models, ~8 datasets, 6 competitors, 2 FDA, misc). **No "% of app understood" claimed — denominator unknown.**

## Queued sources for Wave 3+ (not yet read)
- Enso FDA 510(k): accessdata.fda.gov K233784, K254216; fda.innolitics.com/device/K233784.
- Competitors: Sword, Kaia, Kemtai, IncludeHealth, Physitrack, VALD, Kinotek, MedBridge, PhysiApp.
- UX visual: youtube @hingehealth + watch?v=4kZbAoUI7jU, Play Store listing, web.archive.org snapshots, user-manual/v1, gb/en user-manual.
- Eng blogs unopened: "Seeing What Isn't There: 3D Pose Estimation for the Edge" (10-Mar-2026), "Tracking Progress: Measuring Movement from a Phone" (16-Mar-2026), "scaling server-driven UI" (6-Oct-2026), "Evaluating the evaluators" (17-Nov-2026).
- Clinical: hingehealth clinical-studies page, PubMed "Hinge Health", PEDro, APTA, NICE, SRAlab Rehab Measures, HealthMeasures, Physiopedia; KIMORE license.
- Verify: MoveNet/ML Kit weight licenses, RTMPose specs, ONNX Runtime (page was 404), COCO/Human3.6M terms, PDDL commercial terms, react-native-mediapipe-posedetection license.

## Resume instruction
Start Wave 3: fetch the queued Wave-3 sources (Enso FDA, competitors, UX video/screenshots, the 2 pose eng-blogs), then write 04,05,17,18,32. Update this checkpoint + 00_INDEX after each wave.
