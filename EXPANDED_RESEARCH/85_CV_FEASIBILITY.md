# 85 — Computer-Vision Model Evaluation & Movement-Intelligence Feasibility (W14)

**2026-12-02 · Phase II fresh research.** The single most consequential feasibility input to the GO/NO-GO. Public benchmarks + peer-reviewed validation; vendor numbers flagged. **This supersedes the CV model choice in 70§5 / 77 CV.**

## Three-part feasibility verdict
1. **Real-time mobile pose — SOLVED.** MoveNet, MediaPipe Lite/Full, RTMPose-s all run **30+ FPS on mid-range phones**. Not a risk.
2. **Rep counting — SOLVED.** Depends on cyclic landmark trajectories, not absolute angular accuracy; all candidates adequate (Physitrack ships this with ~33 points, 83).
3. **Clinically-useful ROM — CONDITIONAL; THE HARD RISK.** Single-RGB-camera angles carry **systematic bias (~−5° knee) and geometry/task-dependent error** (dynamic ICC up to 0.98 but LoA to ±30°; static RMSE ~15°) — **at or beyond the goniometer MDC/MCID (~5–7°)**. **A raw single-camera angle must NOT be reported as a clinical measurement.**

## Model comparison (for a *sellable, independent, cross-platform* engine)
| Model | 2D/3D · landmarks | Accuracy (source) | Mobile | License (commercial) |
|---|---|---|---|---|
| **MediaPipe/BlazePose GHUM** | 2D+3D · 33 | PCK ~90–96; 3D MPJPE 36–45 mm (Google) | 20–53 ms | code Apache-2.0 **but model-bundle terms UNRESOLVED for proprietary redistribution — must clear with Google** |
| MoveNet Lightning/Thunder | 2D · 17 | AP 63–69 (TFLite) | 30+ FPS | **Apache-2.0 (cleanest)** but 2D-only, 17 kpts |
| **RTMPose / MMPose** | 2D (3D via lifting) · 17/26/133 | **AP 72–76 (highest open)** | RTMPose-s 70+ FPS SD865 | **Apache-2.0 incl. weights — best fit**; more deploy engineering |
| YOLOv8-pose | 2D · 17 | AP ~68 | GPU-leaning | **AGPL-3.0 — off the table** (or paid license) |
| YOLO-NAS-Pose | 2D · 17 | AP 60–68 | GPU | **weights non-commercial — off the table** |
| Apple Vision 3D | 3D · 17 | no public benchmark; LiDAR-assisted | real-time (Neural Engine) | proprietary, **iOS-only** (platform lock-in) |
| Google ML Kit | 2D+reldepth · 33 | ~30–45 FPS | easy SDK | **proprietary ToS — not "independent"** |

## Clinical ROM evidence (the decisive detail)
- Knee (BlazePose Heavy, n≈15, JMIR Rehab 2026): dynamic **ICC 0.982** but **MAE 7.07°, systematic −5.12° bias**; task-stratified reliability collapses (sit-to-stand CI crosses zero; single-leg ICC 0.136); static **RMSE 15.49°**.
- Squat (2026): knee residual **−13.9 ± 15.1°, LoA [−43.5°,+15.5°]**; **lateral/sagittal view far better (−2.3 ± 6.4°) → geometry dominates error.**
- Single-camera toolchain (2026): MAE ~8.57°; *"absolute joint angles from a single camera should not be treated as clinical measurements."*
- **Goniometer bar to beat:** knee MDC ~**5–7°**.
- **Monocular 3D is ill-posed** (depth ambiguity); GHUM 3D error (36–45 mm) ≈ several degrees — on the order of the clinical MDC itself.

## What this means for our build (updates to 70/77)
- **Model choice:** prefer **RTMPose/MMPose (Apache-2.0 incl. weights)** as the cross-platform independent base — resolves the MediaPipe model-license ambiguity and gives the highest open 2D AP. Keep MediaPipe only if Google's model-bundle terms are cleared in writing. Optional **Apple Vision 3D + LiDAR** as a higher-accuracy iOS-only path.
- **ROM is 2D sagittal-first:** measure flexion/extension from a **controlled lateral camera geometry**, with **per-joint/per-task bias correction** and **confidence/occlusion gating**; reject low-confidence frames.
- **Framing:** position ROM as **relative progress tracking**, not absolute goniometry, **unless** a controlled-geometry + bias-corrected pipeline is **validated vs goniometry on our own patient population**. Regulatory posture (wellness vs SaMD) must match the claim.
- **Camera-setup gate (77 CV-003)** is doubly justified — it enforces the controlled geometry the accuracy depends on.
- **Rep counting + relative-change tracking are safe to claim; absolute clinical ROM is not, pre-validation.**

## Feasibility conclusion (for GO/NO-GO)
- **Technical feasibility of a competitive movement-intelligence engine: YES for real-time tracking, rep counting, form-cue feedback and *relative* ROM/progress.** This matches or exceeds shipping competitors (Physitrack ~33pt, MedBridge, Kemtai 111-113) using **commercially-licensable** models.
- **Clinical-grade absolute ROM measurement from a single RGB camera: NOT PROVEN and is the project's #1 technical-clinical risk.** Credible resolution exists (sagittal geometry + bias correction + confidence gating + own-population validation, or depth on iOS), but it is **unproven until we validate it** — a controlled feasibility experiment (see 90) and a clinical validation study are required before any absolute-measurement claim.
- **Licensing is a sharp, often-overlooked risk** — several popular models are commercially unusable; our base must be Apache-2.0-with-weights (RTMPose) or contractually cleared.

## Hard risks register (CV)
R-CV1 single-RGB absolute ROM accuracy < goniometer MDC → **mitigate:** 2D sagittal + bias correction + depth-on-iOS; validate; frame as relative. R-CV2 model licensing → **mitigate:** RTMPose. R-CV3 occlusion/self-occlusion/single-person → confidence gating. R-CV4 thin published validation (n=4–15) → our own powered study.
