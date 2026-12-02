# 11 — Range-of-Motion (ROM) Specification (PROPOSED, independent)

Our own measurement design. **PROPOSED**; thresholds/normative ranges require clinician authorship + validation ([37], [23]). Not a diagnostic measure without validation.

## Definition
ROM = angular excursion of a joint during a movement, from MediaPipe landmarks. Per joint, angle = angle at vertex B between B→A and B→C (three landmarks), via `atan2(cross,dot)` (PoseFit `jointAngles`).

## Joint → landmark map (MediaPipe 33)
| Joint | Vertex / A / C |
|---|---|
| Knee | knee / hip / ankle |
| Hip (flexion) | hip / shoulder / knee |
| Elbow | elbow / shoulder / wrist |
| Shoulder (abduction/flexion) | shoulder / hip / elbow |
| Trunk lean | hip / shoulder / vertical |
| Ankle (dorsiflex) | ankle / knee / foot_index |

## Method
1. Per frame, compute target joint angle(s) for the active exercise.
2. Apply One-Euro smoothing + visibility gating (drop frames below `min_visibility`).
3. Track `min`/`max` over a rep → `ROM = max − min`; report peak flexion/extension.
4. Prefer **world-3D** landmarks for sagittal-plane joints (knee/hip/elbow) to reduce 2D foreshortening error; use 2D for coronal where stable [PROPOSED].
5. Body-orientation check selects the correct side/plane and prompts reposition if the view is wrong ([06](06_COMPUTER_VISION_RESEARCH.md) §5).

## Accuracy & calibration
- Single-camera monocular ROM has inherent error, esp. out-of-plane [I]. For MVP report ROM as **relative progress over time** (trend), not absolute clinical goniometry, with a clear disclaimer [PROPOSED].
- Validation: compare to goniometer / marker mocap on a sample; report mean absolute error in degrees; define acceptable error band with clinicians ([23],[25]).
- **Public benchmark reference [V-pub]:** Hinge's R&D "Tracking Progress" blog (16-Mar-2026) states their **Clinical Acceptance Thresholds** are built from **MDC (minimal detectable change) + MCID (minimal clinically important difference)** via a one-sided upper error interval, with example per-joint tolerances **~9° (squat/hip bend)** and **~3° (knee extension)**. They also note temporal smoothing adds tens-of-ms lag that *underestimates peak ROM*, and they evaluate against optical mocap on several hundred 3D-annotated videos. We adopt the **MDC/MCID methodology** (standard, not proprietary) to set our own clinician-ratified thresholds and should expect similar tolerances — our peak-ROM measurement must account for the smoothing-lag underestimate.

## Outputs
`{ joint, rep_index, rom_deg, peak_flexion_deg, peak_extension_deg, plane, confidence }` → progress charts + HingeScore-equivalent ([14]).

## Unknowns / limits
- Absolute accuracy vs clinical goniometry: **UNKNOWN until validated** [U].
- Seated/lying occlusion degrades hip/knee [I] → exercise-specific handling.
- Normative "healthy" ranges and clinically-meaningful change: **clinician-authored only**, never invented ([37]).
