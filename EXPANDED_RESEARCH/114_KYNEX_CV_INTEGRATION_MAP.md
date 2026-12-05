# 114 — Kynex CV Integration Compatibility Map

**2026-12-05.** From here on, **every CV engineering decision targets integration into Kynex via PR.** The standalone bench (`experiments/cv_app`, `experiments/x1_cv`) is only the lab/benchmark — **not the product**. This maps our work onto Kynex's actual stack, CV architecture, exercise definitions, data structures and interfaces, names the **exact files/functions/fields** each improvement would touch, and avoids new dependencies, architectural change or duplication. Grounded in the audited clone (commit `9c43645`). **No PR is created; nothing is pushed.**

## 0. The key finding that reframes our contribution
**Kynex's CV engine is MORE mature than our bench in the exact areas we might "improve."** Verified in source:
- `backExtension` already uses a **signed, baseline-relative** trunk metric (`spine.ts:170-175`: `baselineOf:-trunkForward`, `baselineLimit:10`) — our bench's unsigned trunk-from-vertical is **inferior**.
- `squat` knee-valgus is **depth-gated** (`lower.ts:85-86`: `depth<145 && knees<0.8*ankles`) — richer than our width-only test.
- `singleLegStance` measures foot-lift and **sway in centimetres** via `imgToCm` (`lower.ts:363-379`) — our bench's raw-pixel sway is setup-dependent and inferior.
- `gluteBridge` has a **baseline-relative heel-lift fault** (`spine.ts:258-272`, `measure`/`rise`), empirically tuned on a real phone test — our bench has **no** glute-bridge fault.
- A reusable `helpers.ts` fault/metric library and `ExerciseDefinition` fields our bench lacks (`dose`, `calibration`, `secondary`, `baselineOf`, `reference`).

**Therefore: do NOT port our bench's algorithms into Kynex (that would regress it). Our integration-ready contributions are (1) evidence-based parameter tuning of existing fields, (2) accuracy-validation evidence that gates the `calibration` flag, (3) targeted NEW fault rules only where testing finds a real gap.** The bench's job is to produce the evidence, in Kynex's own metric terms.

## 1. Stack / architecture compatibility (reuse, don't duplicate)
| Layer | Kynex (target) | Our rule |
|---|---|---|
| Language/build | TypeScript, pnpm workspace; `lib/motion` has **zero runtime deps** | stay dependency-free; no new libs |
| CV model | MediaPipe Pose Landmarker **Full**, on-device, 2D image + **3D world** landmarks (`web/src/lib/pose.ts`) | keep MediaPipe (D3); use the same 2D+3D inputs |
| Engine | `lib/motion` — framework-agnostic `ExerciseTracker` (`tracker.ts`) consuming smoothed `PoseFrame`s | integrate via the engine's existing shapes; no architectural change |
| Already-built (DO NOT duplicate) | placement/box gate, visibility gate, **orientation gate**, **per-person baseline calibration**, fault **persistence gate**, peak-judged faults, `PoseSmoother` (`filters.ts`), secondary metrics, the 5 exercise defs, `dose`, `calibration:"draft"` flag | reuse all of these as-is |
| Geometry | `geometry.ts` (`angle2/angle3/img/wld/fromVertical/imgToCm/visibility/bodyTurn/nearSide`) | reuse these helpers for any new metric/fault |
| Fault/metric building blocks | `exercises/helpers.ts` (`t/joint/mean/armElevation/trunkForward/elbowBent/kneeBent/trunkSideLean/leaningBack/...`) | compose from these; don't reinvent |
| Localisation | bilingual `LocalisedText` via `t(en,hi)` — EN **and reviewed Hindi** | any new message/cue needs **native-Hindi review** (their standard) |

## 2. Data-structure / interface compatibility (our exports → Kynex types)
Our bench export maps directly onto Kynex's `lib/motion` types (`types.ts`) — no interface changes needed; all our proposals are **additive within existing shapes**:
- our per-exercise thresholds → `RepRule {rest,target,enter,exit,full,partial,minRepMs,holdMs}` / `HoldRule {threshold,comparator,targetSeconds}`.
- our fault definitions → `FaultRule {id,message,cue,severity,phase,test | measure+rise,uses}`.
- our metrics → `MetricDefinition {label,unit,compute,baselineOf?,baselineLimit?}`.
- sway/secondary → `SecondaryMetric {id,label,unit,keep,compute}`.
- `PoseFrame {t,aspect,image,world}` + `MetricContext {baseline}` are the inputs — our bench already uses the same joints/geometry, so numbers are comparable **once the bench is realigned to Kynex's metric choices (§4).**
Because changes live inside exported `ExerciseDefinition` consts consumed via `getExercise(id)` + `ExerciseTracker`, **there is no ripple into the API (`lib/api-spec`, `api-zod`) or the web/clinician layers** — a key reason this is low-risk.

## 3. Per-improvement integration spec (exact files/functions/fields)
All five target exercises already exist. Each row = change type + exact location + risk + acceptance (evidence from the bench/goniometer).

| Improvement | Kynex location (file : const : field) | Change type | Risk | Acceptance (evidence-gated) |
|---|---|---|---|---|
| **Squat** threshold tune | `lower.ts` `squat.reps` (l.74: `{rest:168,target:100,minRepMs:900}`) | constant tune | low (1-line) | bench rep |err|≤1/10 + ROM error distribution support the values vs goniometer |
| Squat valgus sensitivity | `lower.ts` `squat.faults[0].test` (l.84-86: `depth<145 && knees<0.8*ankles`) | constant tune | low | fault sensitivity/specificity vs clinician-labelled clips improves or holds |
| **Back extension** | `spine.ts` `backExtension.reps` (l.177: `{rest:0,target:20,minRepMs:800,exit:0.3}`) + `metric.baselineLimit` (l.172) | constant tune | low–med (small-ROM, noise-sensitive) | reps stable without false counts; keep Kynex's signed/baseline metric (do NOT replace with our unsigned one) |
| **Shoulder flexion** | `neck-upper.ts` `shoulderFlexion.reps` (l.190: `{rest:30,target:150}`) + `faults:[elbowBent(140),leaningBack(12)]` args | constant tune | low | ROM vs goniometer; elbow/trunk-comp fault thresholds validated |
| **Glute bridge** | `spine.ts` `gluteBridge.reps` (l.254: `{rest:125,target:165,holdMs:1500,minRepMs:1200}`) + heel-lift `rise` (l.271: `6`) | constant tune | low | hold/rep behaviour matches intent; heel-lift false-alarm rate acceptable |
| **Single-leg balance** | `lower.ts` `singleLegStance.hold` (l.368: `{threshold:4,comparator:"gte",targetSeconds:30}`) + `secondary` sway (l.370-378) | constant tune | low | hold-time error vs stopwatch; sway (keep Kynex's **cm** metric) reported |
| **New fault rules** (only if a gap is found) | add a `FaultRule` to the relevant `*.faults[]`, composed from `helpers.ts` + `geometry.ts` | additive | low–med | demonstrated gap + clinician sign-off + EN/Hindi review |
| Reusable fault/metric helper (if ≥2 exercises need it) | `exercises/helpers.ts` (new exported factory) | additive | low | used by ≥2 defs; unit-tested |
| **CV accuracy validation → `calibration` flag** | each def's `calibration: "draft"` field | 1-field flip, **evidence-only** | med (clinical) | **G1 goniometer study** (MAE 95% CI vs MDC) + physio sign-off; else stays "draft"/relative-progress |
| Cross-cutting tracker constants (e.g. `FAULT_MIN_FRAMES`, gate timings) | `tracker.ts` (l.210-222) | **avoid** unless evidence-forced | **higher** (affects all exercises) | only with strong cross-exercise evidence; separate PR |
| Tests for any change | `lib/motion/test/tracker.test.ts` (+ `coach.test.ts`) | additive/update | required | new/updated tests in their style; **all existing tests stay green** |

## 4. Bench realignment tasks (OUR repo — prerequisite for valid benchmarking; not a Kynex change)
For our numbers to transfer to Kynex, the bench must measure **what Kynex measures**. These are changes to `experiments/cv_app` / `x1_cv` (our code), done when we resume bench work (not now, per "no new features"):
- adopt Kynex's **signed baseline-relative** back-extension metric (replace our unsigned one);
- adopt **`imgToCm` torso-ruler** for single-leg foot-lift + sway (replace normalized/raw-pixel);
- adopt **depth-gated** valgus + `armElevation` for shoulder flexion;
- add the **heel-lift measure** fault to bench glute-bridge;
- mirror Kynex's `RepRule` defaults + per-exercise overrides (e.g. backExtension `exit:0.3`).
Until realigned, treat bench numbers as **indicative of the model**, not directly as Kynex-tuning evidence. (Logged in backlog 112.)

## 5. PR workflow (when tested + agreement established — NOT YET)
1. Fork `Illuminidli/kynex`; **one improvement per feature branch** (their README convention).
2. Implement only the field-level change(s) above, reusing helpers; add/adjust tests.
3. Run their gate locally: **`pnpm check`** (= `pnpm typecheck && pnpm test && pnpm build`) + codegen-drift check — must be green (matches their CI `.github/workflows/checks.yml`).
4. EN/Hindi review for any new user-facing text.
5. Push the branch to our fork; **raise a PR for the Kynex developer to review and merge** — do not self-merge; do not touch their `main`, settings, or deploy.
6. Keep our research repo separate; **no proprietary Kynex code copied into ours.**

## 6. Guardrails (unchanged)
- **[LA]** nothing enters Kynex until the collaboration/IP agreement (Gate 0, 109/D14) is signed.
- **[CV-val]** absolute-ROM claims gated on the goniometer study (G1); until then CV stays relative-progress and `calibration` stays "draft".
- No new dependencies; no architectural change; no duplication of Kynex's existing gates/calibration/smoothing.
- No fabricated accuracy; synthetic tests verify plumbing, not clinical validity.
- Our bench ≠ Kynex's engine (113 §E) — benchmarking ours does not establish Kynex's accuracy.

---
*Integration-compatibility planning only. No PR created, no branch pushed, no Kynex change. Exact fields/lines cited from clone `9c43645`; verify against the live repo at implementation time.*
