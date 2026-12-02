# 74 — Kynex Capability Investigation (CV + Clinical Personalization)

**2026-12-02 · Priority-1.** Determines what Kynex already has for our two most expensive components — computer vision and clinical personalization — and the realistic dev-time it could save. **Evidence basis: the deployed app walkthrough + the verified camera-test video only. NO source-code access.** Every row is a **behavioural inference** (confidence noted); source access is required to confirm (see §4).

**Headline:** Kynex most plausibly saves time on **CV *requirements/UX* and the report/domain schema**, and **little-to-nothing on an adaptive clinical-personalization engine** — because the evidence suggests Kynex uses **clinician/clinic-assigned plans (manual), not an automated adaptive engine** (same gap Hinge's public evidence shows, 69§E). Its **web/WASM runtime is not reusable for our native app** (72§2-B), so CV *code* reuse is low; CV *design* reuse is high.

---

## 1. Computer vision — observed capability

| Capability | Observed? | Evidence | Confidence | Reusable? |
|---|---|---|---|---|
| Pose model & architecture | Running, in-browser | live camera detection; "step into view" | WASM MediaPipe-class **inferred**, not confirmed | design only — not native |
| 2D landmark detection | Yes | box/visibility detection worked | med | reference |
| 3D landmarks | **Unknown** | not observable from UI | low | — |
| Rep-counting algorithm | Yes, **honest** | 0/10, refuses incomplete reps | med-high (behaviour) | logic as reference |
| Exercise-specific state machines | Yes | per-exercise cues ("sit back as if into a chair"), key-points, targets | med | **config schema reusable** |
| Joint-angle / ROM calc | Likely | reports show ROM° (prior walkthrough) | med | concept reusable |
| Form-fault detection | Likely | per-rep fault flags in reports | med | concept reusable |
| Hold detection | Likely | "single-leg balance 1×20s hold" in plan | low-med | reference |
| Movement thresholds | Implied | rep gating exists; values hidden | low | **need source** |
| Tracking confidence | Implied | "get your whole body inside the box" | med | reference |
| Temporal smoothing | **Unknown** | not observable | low | need source |
| Camera calibration | **Apparently ABSENT** | no setup/positioning flow; this caused the 0-rep failure (72§1) | med-high | gap to fix, not reuse |
| Movement-target personalization | Plan sets reps/holds; **per-patient adaptation unknown** | plan shows "1×10 reps" | low | need source |
| Supported exercises | ≥5 observed (shoulder flexion, standing back extension, glute bridge, squat, single-leg balance); **catalog size unknown** | session list | med | catalog as reference |
| On-device performance | Browser/WASM (not native on-device) | it's a web app | high | not reusable for native |
| Device compatibility | Browser-dependent, Replit-hosted | — | high | not reusable for native |

**CV verdict:** Kynex demonstrates a **working, honest CV execution UX** and a **per-exercise config + report schema** worth reusing *as design/requirements*. But the **production CV *code* we will ship is PoseFit's U12-verified native MediaPipe path** (72) — Kynex's browser/WASM engine does not port. **The 0-rep defect = missing camera calibration/setup gate**, which is a gap to build, not something to inherit. Est. CV time saved by Kynex: **low on code, moderate on requirements/UX/schema** (maybe ~1–3 engineer-weeks of design avoided), NOT the big-ticket native CV work.

---

## 2. Clinical personalization — observed capability

| Capability | Observed? | Evidence | Confidence |
|---|---|---|---|
| Initial clinical assessment | Likely **clinic-administered**, not automated | "QI Spine" clinic context; plan pre-assigned | med |
| Patient-specific treatment plans | Yes, but **assigned** | "Today's exercises" preset per patient | med |
| Exercise prescription logic | **Manual/clinician-driven** (inferred) | clinic-operated | med |
| Automatic exercise selection | **Not observed → likely absent** | no self-serve plan generation seen | low-med |
| Clinical decision rules | Not observed | — | low |
| Pain-based treatment adaptation | **Captures** pain ("how did it feel", pain chips) — **auto-adapts? unknown** | post-exercise feedback | med (capture) / low (adapt) |
| Automatic progression/regression | **Not observed → likely manual** | no auto-progression seen | low-med |
| Difficulty adjustment | Feedback captured; **auto-adjust unknown** | Easy/OK/Hard/Painful chips | low |
| Exercise replacement | Not observed | — | low |
| Contraindications | Not observed | — | low |
| Functional goal tracking | Partial | reports/progress exist | med |
| Clinical reassessment | Unknown | — | low |
| Clinician overrides | **Implicitly yes** (clinic sets plans) | clinician-operated model | med |
| Long-term recovery management | Partial | persistent reports over time | med |

**THE KEY DETERMINATION (your explicit question):**
> **Kynex appears to be a clinician/clinic-operated tool with *manually-assigned* personalized plans + CV-scored execution + data capture for clinician review — NOT an *automated adaptive clinical-personalization engine*.**

This matters: a manually-assigned plan is **not** the expensive component. The expensive, differentiating component — an **adaptive engine that selects/progresses/regresses/replaces exercises from assessment + pain + adherence under clinical rules** — **neither Kynex nor (per public evidence) Hinge has proven as an automated system** (Hinge's own studies show a *PT* adjusts the plan, 69§E). So **Kynex saves ~0 on the adaptive personalization engine; we must build and clinically validate it ourselves** (70§3). Kynex *does* give us a reference for plan structure, execution capture, and the clinician-in-the-loop model.

---

## 3. Net dev-time-savings estimate (pending source confirmation)

| Component | Build-from-scratch | With Kynex reuse | Savings | Why |
|---|---|---|---|---|
| Native CV engine | large | ~same (use PoseFit native path) | **low** | Kynex web runtime doesn't port; PoseFit already covers native CV |
| CV UX / exercise config / report schema | medium | reduced | **moderate** | reuse Kynex's design + schema as reference |
| Rep/ROM/fault logic | medium | slightly reduced | **low-moderate** | logic reusable as reference, re-implemented native |
| Adaptive personalization engine | large | ~same | **~none** | Kynex has manual assignment, not an adaptive engine |
| Clinician-in-the-loop model | medium | reduced | **moderate** | Kynex proves the workflow |
| Backend/DB | medium-large | depends on source | **unknown** | need to see Kynex's actual backend/schema |

**Bottom line:** Kynex is a **valuable requirements/UX/schema reference and MVP proof**, saving perhaps **low-to-moderate** time on CV *design* and clinician-workflow design, but **not** on the two genuinely expensive builds (native CV code — covered by PoseFit; adaptive personalization engine — nobody has it). Do not over-bank on Kynex code reuse.

---

## 4. Exact source-access request (to confirm the above)

To convert these inferences into firm reuse decisions and sharpen the timeline (P2), I need **read access to the Kynex repository**. Please provide the **repo URL + read access** (or a zipped export), and specifically these files/directories:

**Computer vision**
- The vision/pose module: e.g. `src/**/pose*`, `src/**/vision*`, `src/**/mediapipe*`, any Web Worker + WASM glue, model-loading code.
- Rep-counting + state-machine logic: per-exercise definitions/config (JSON/TS), rep/hold detection, ROM/joint-angle math, fault rules, thresholds, smoothing.
- Camera/permission/setup code (to confirm the missing calibration gate).

**Clinical personalization**
- Any plan-generation/assignment logic, prescription rules, progression/difficulty logic, pain-adaptation handlers (to confirm manual vs adaptive).
- The exercise catalogue (full list + parameters).

**Backend / data / platform**
- API routes/controllers, DB schema/migrations/models, auth/session/security middleware.
- `package.json` (+ lockfile) for dependencies + licenses; build/deploy config.

With those, I can finalize retain/refactor/replace/rebuild per component and tighten P2's reuse bands. **Per your instruction, I will NOT block planning on this** — P2 proceeds with best/worst-case reuse bands.

## 5. Caveats
All §1–§2 rows are behavioural inferences from a deployed app + one camera-test video; several are low-confidence and some may be wrong once source is seen (explicitly flagged). No Kynex production data was accessed; the camera test used the patient1 test account with test data only.
