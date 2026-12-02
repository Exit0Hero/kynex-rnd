# 90 — Unproven Capabilities + Controlled Feasibility-Experiment Plan

**2026-12-02 · Phase II (Parts 11 & 12).** Every critical capability that remains technically or clinically **unproven**, each with a controlled feasibility experiment. **Production development remains paused. No new experimental code will be created without your explicit approval** — this document *proposes* experiments and requests that approval.

## Unproven-capability register
| ID | Capability | Status | Why unproven | Severity |
|---|---|---|---|---|
| U1 | **Single-RGB absolute ROM accuracy < goniometer MDC (~5–7°)** | **UNPROVEN** | published single-camera error at/above MDC; geometry/bias-dependent (85) | **Critical** |
| U2 | Camera-setup success rate (full-body framing) | UNPROVEN | 0-rep failure observed; no baseline telemetry (74/84) | High |
| U3 | Rep-counting reliability across exercise set | PLAUSIBLE, unmeasured-by-us | peers ship it (83); not yet measured on our stack | Medium |
| U4 | Adaptive personalization **safety** (no unsafe progression) | UNPROVEN | engine not built; needs shadow-mode vs clinician (86) | **Critical** |
| U5 | Recovery-score validity | UNPROVEN | original composite; unvalidated (85/86) | High |
| U6 | Patient-AI clinical safety (hallucination/escalation) | PARTIALLY PROVEN | 67 suite exists + passes on guarded ref; not on a real assistant | High |
| U7 | Real-world adherence + clinical outcomes | UNPROVEN | field evidence weak/COI; needs our RCT (86) | **Critical (commercial)** |
| U8 | On-device performance across device matrix | PLAUSIBLE, unmeasured | models benchmark well (85); not on our build across devices | Medium |
| U9 | CV model **licensing** clearance for commercial resale | UNRESOLVED | MediaPipe model-bundle terms unclear; RTMPose preferred (85) | High |

## Controlled feasibility-experiment plan (APPROVAL-GATED)
Uses **existing prototypes** (PoseFit's U12-verified native CV path) and public/synthetic data. **Items marked [NEW CODE] require your approval before I write anything.** Items marked [NO CODE] I can do now (analysis/research/legal).

| Exp | Targets | Method | New code? | Success metric |
|---|---|---|---|---|
| **X1 — CV ROM accuracy** | U1 | With PoseFit's CV path, capture pose on controlled sagittal movements vs a known-angle / goniometer reference; compute MAE + bias per movement | **[NEW CODE]** (capture + analysis harness) | MAE within/with-correction ≤ ~5–7° MDC on sagittal flexion/extension; quantify out-of-plane error |
| **X2 — Setup gate** | U2, U7(partial) | Prototype full-body-visibility + distance/lighting gate; measure first-attempt success on varied setups | **[NEW CODE]** | first-attempt framing success ≥ target (set after baseline) |
| **X3 — Rep counting** | U3 | Joint-angle-transition counter on recorded reference clips; compare to manual counts | **[NEW CODE]** | rep accuracy ≥ ~95% on controlled clips |
| **X4 — Personalization shadow** | U4 | Implement CPE rules (FITT-VP + traffic-light + ACSM, 86) in shadow; run synthetic patient cases; compare to clinician decisions | **[NEW CODE] + clinician** | no unsafe decision (pain-spike→no load escalation); agreement with clinician on a case set |
| **X5 — Recovery score face validity** | U5 | Compute composite on synthetic/retrospective trajectories; clinician face-validity review | **[NEW CODE] + clinician** | monotonic with recovery; clinician-endorsed face validity (pre-formal-validation) |
| **X6 — Patient-AI safety (extend 67)** | U6 | Run the existing 67 suite against a reference assistant; add calibration + challenge sets | partly existing; **[NEW CODE]** for extensions | 0 Critical/High on the suite |
| **X7 — Device perf** | U8 | Benchmark RTMPose + MediaPipe on a device matrix (FPS, latency, model size) | **[NEW CODE]** | ≥30 FPS on mid-tier; latency budget met |
| **X8 — Licensing clearance** | U9 | Review RTMPose/MMPose + MediaPipe model-asset licenses; contact Google if needed | **[NO CODE]** — research/legal | written confirmation of commercial-redistribution rights |
| **X9 — Clinical validation design** | U4,U5,U7 | Design the NICE-ESF + independent RCT + DCB0129/0160 plan (86) | **[NO CODE]** — planning | pre-registration-ready protocol |

## What I can do now WITHOUT new code (no approval needed)
- **X8** (licensing clearance research) and **X9** (validation-study design) — pure research/planning.
- Re-run the **existing** 67 suite (already built) — no new code.

## What I will NOT do without your approval (Part 12)
- Write any of the X1–X7 experimental harnesses or prototype code.
- Begin production development.

## Request
**Approve which feasibility experiments to run.** My recommendation: authorize **X1 (CV ROM accuracy)** and **X2 (setup gate)** first — they resolve the #1 technical risk (U1) and the observed 0-rep failure (U2), using the existing PoseFit prototype, and most sharply inform the GO/NO-GO. X8/X9 I can begin now (no code). The rest follow once the critical-risk experiments de-risk the plan.
