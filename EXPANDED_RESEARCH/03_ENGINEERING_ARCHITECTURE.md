# 03 — Engineering Architecture (TrueMotion & platform)

Sources: wrnch acquisition PR (S6, 17-Sep-2021), "Cutting latency" eng blog (S7, 4-Aug-2026), R&D/AI-lab pages (S5), blog index (S8), investor deck (S4). Separates **publicly confirmed (Hinge) [V]** from **our proposed equivalent [PROPOSED]**.

## 0. The "87 points" question — RESOLVED (with provenance)
**[V]** The 2021 wrnch acquisition PR states wrnch tracks **"87 unique points on the body"** (context: head, neck, hands) and describes wrnch's **3D motion-tracking** as the same class used in film/elite sport. **TrueMotion = the acquired wrnch pipeline.** So "87 points" is a **real, dated 2021 wrnch claim**, *not* a stated current-production TrueMotion resolution — no 2025/2026 source restates a point count. **Classification: VERIFIED as a 2021 wrnch acquisition statement; current production landmark count UNKNOWN.** (Corrects the earlier "unverified" note.)

## 1. TrueMotion CV pipeline (confirmed) [V — S7]
Runs **on-device** on the member's phone/tablet. Outputs each joint/body part in **both 2D and 3D**. Feeds: "smart skeleton" overlay, **Computer Vision Motion Assessments (CVMA)**, exercise tracking, corrective guidance.

**Multi-threaded, concurrent design [V]:**
1. **Capture thread** — grabs camera frames.
2. **Inference thread** — ML pipeline "digitizes and captures the human in view" (model names not disclosed).
3. **Interpolator thread** — stitches inference results, **estimates missing data**, and injects an **adaptive delay ("intentional micro-delays")** that updates in real time to smooth jittery inference arrival.

Scale/perf [V]: tuned across **~300 iOS+Android device variants / ~160 distinct phones & tablets**; latency gains **~5% avg, up to 15% on low-end**, via an AI-built testing "harness."

**3D pose for the edge (blog 10-Mar-2026) [V]:** removed the separate person detector; a **~4M-parameter lightweight model** with a **"Bounding Box Detector-Tracker 2.0"** (Expand-Fast/Shrink-Slow, out-of-frame box tracking, confidence-adaptive margins); **"Partial-view" augmentation** (black bars masking up to ~50%, reduced loss on unannotated keypoints — "permission to guess"); **out-of-frame PCP 45.4%→63.3%**, angular error −2.2°. No library/landmark-count named. Rolling out.

**ROM measurement (blog 16-Mar-2026) [V]:** Clinical Acceptance Thresholds from **MDC + MCID**; examples squat/hip ~9°, knee-ext ~3°; temporal smoothing adds tens-of-ms lag that underestimates peak ROM; evaluated vs optical mocap on several hundred 3D-annotated videos (see [11](11_RANGE_OF_MOTION_SPEC.md)).

## 2. Platform patterns (confirmed) [V]
- **Server-driven UI / "Configurable Layout"** — blog "scaling server-driven UI" (6-Oct-2026): screens configured from the server (enables rapid program/feature changes). [V title/topic; details queued]
- **Configurable clinical programs** — "migraine shipped in months not years" (3-Aug-2026): a platform to add programs quickly. [V topic]
- **GenAI care assistant (Robin)** — multi-agent, in production since 2023 (S4); escalation to human care team. [V]
- **AI evaluation** — "Evaluating the evaluators" (17-Nov-2026): how they judge AI scores. [V topic]
- **Data flywheel** — "2M+ members, 100M+ sessions" proprietary dataset (S4). [V]
- App client: React Native (New Arch/Fabric) + Hermes + Expo; Apollo GraphQL BFF; Auth0; Stream chat; Datadog/Sentry/Instabug; Split.io flags (from APK investigation, RESEARCH/04, DEPENDENCIES.md). [V]

## 3. What remains UNKNOWN
- Pose model architecture/name; exact landmark topology & count in current TrueMotion; 2D↔3D lifting method; interpolator math; CVMA scoring formulas; HingeScore formula; server-driven-UI schema. All **[U]** — no public disclosure.

## 4. Our independent equivalent [PROPOSED]
| Hinge (confirmed) | Our design |
|---|---|
| On-device 2D+3D CV, undisclosed model | **MediaPipe Pose Landmarker** (33 landmarks, 2D + world-3D) via `react-native-vision-camera` frame processors (PoseFit scaffold) |
| 3-thread capture/inference/interpolator | VisionCamera worklet (capture+inference) + our **temporal smoothing/interpolation** module (One-Euro filter + gap-fill) — *our own math, documented* |
| Out-of-frame robustness (synthetic data) | Public datasets (07) + our consented capture; visibility-gating; CPU fallback |
| CVMA / HingeScore | Our own ROM/strength/endurance/balance measures + our composite score, methodology published (14) |
| Server-driven UI | Our own config/remote-layout (optional); not required for MVP |
| Robin | Guardrailed scoped assistant (15) |

**IP caution:** the interpolator/concurrent-inference and template-matching+state-machine feedback are patent-adjacent (Families B, and likely unsampled filings). Our temporal-smoothing and feedback logic must be **independently derived and documented**, and cleared by FTO review ([24](24_PATENT_AND_LICENSING_RISKS.md)). Clean-room authorship reduces *copying* claims but does **not** by itself avoid patent infringement (patents cover independent reinvention too).
