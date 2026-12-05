# 115 — Kynex CV: genuine technical improvement opportunities (vs TrueMotion)

**2026-12-05.** Beyond threshold tuning + validation (114): where could we meaningfully advance Kynex's camera intelligence? Grounded in the audited engine (clone `9c43645`) and Hinge's **publicly documented** TrueMotion capabilities. **Honest framing up front:** Kynex's CV fundamentals are already strong — so the real opportunities are fewer and more specific than one might assume, and **every one below is a HYPOTHESIS that must beat the current engine on comparative evidence before we claim it as an improvement.** No improvement is claimed here as proven.

## What Kynex already does well (do NOT duplicate)
Verified in source:
- **One-Euro adaptive smoothing** (`filters.ts` — Casiez 2012, per-coordinate, image + world). Already the SOTA jitter/lag trade-off filter.
- **3D world-landmark joint angles** (`helpers.ts:joint → angle3(wld…)`; `armElevation` is 3D using the clinical shoulder-elevation reference). ROM metrics are already 3D, not 2D.
- **Orientation gate** (side ≥35°/front ≤55°, debounced), **placement/box gate**, **visibility gate**, **per-person neutral-baseline calibration**, **peak-judged persistence-gated faults**, **secondary metrics** (incl. cm-calibrated sway via `imgToCm`), `calibration:"draft"` maturity flag.
So: upgrading the filter, "adding 3D", or re-adding gates would be **duplication/regression**.

## TrueMotion (documented) vs Kynex (observed) — the real gap
| Capability | TrueMotion (public claims) | Kynex (source) | Genuine gap? |
|---|---|---|---|
| On-device 2D+3D pose | yes (~4M-param model) | yes (MediaPipe Full, 2D+3D) | no |
| **Out-of-frame / occluded joints** | **PCP 45.4%→63.3% improvement on out-of-frame joints** (R&D blog) — i.e. it *infers* hidden joints | **pauses** when a required joint is hidden (`tracker.ts` visibility gate + hidden-grace) | **YES — the clearest gap** |
| Smoothing/stability | not detailed | One-Euro (strong) | no |
| Confidence | not detailed | MediaPipe `visibility` + fixed threshold | partial (crude confidence) |
| ROM accuracy vs reference | **not published** | 3D angles; **not validated** | both unproven (our G1 is the differentiator) |
| Personalized calibration | not detailed | neutral-pose baseline only | partial (no limb-length / ROM baseline) |
| Real-time correction | markets live ROM arcs + in-session cues | post-rep + some live faults (`coach.ts`) | partial (feedback timing/granularity) |

## Opportunities (each a hypothesis; prioritized for small reviewable PRs)
Legend complexity: S/M/L. Each: limitation → proposed algorithm → expected improvement → complexity → **exact Kynex integration point** → objective validation.

### OPP-1 — Short-horizon occlusion / out-of-frame joint handling ★ (maps to TrueMotion's one documented edge)
- **Limitation:** when a required joint drops below visibility or leaves frame, the tracker **pauses and drops frames** (`tracker.ts:401-427`, `HIDDEN_GRACE_MS 350`). In tight framing / partial occlusion this loses reps and coverage. TrueMotion documents *improved* out-of-frame joint estimation.
- **Proposed algorithm:** a **conservative temporal extrapolation** for briefly-hidden joints: reuse the One-Euro velocity estimate (already computed) to predict a hidden joint's position for a short, bounded window (e.g. ≤300 ms), tagged low-confidence; OR fall back to MediaPipe's **world** prediction (which still exists at low visibility) with a confidence penalty — instead of a hard pause. Hard-pause only past the horizon.
- **Expected improvement:** higher tracked-frame ratio + fewer dropped reps under partial visibility, **without degrading angle accuracy** (the whole point — must not introduce wrong angles).
- **Complexity:** M. **Integration point:** `lib/motion/src/tracker.ts` visibility/hidden-gate block (l.401-427) + a small `extrapolate` helper (new, in `filters.ts` or a new file). Additive; no interface change.
- **Validation:** recorded clips with deliberate partial occlusion → compare WITH vs WITHOUT on (a) tracked-frame %, (b) rep-count error vs manual, (c) **angle error vs goniometer during occlusion windows** (must be ≤ baseline). Ship only if coverage rises AND accuracy does not fall.

### OPP-2 — Confidence beyond MediaPipe `visibility` (2D/3D agreement + temporal residual) ★
- **Limitation:** metric gating uses `visibility` + a fixed floor (`tracker.ts:408`). A noisy-but-"visible" joint can still corrupt an angle; no use of temporal consistency or 2D↔3D agreement.
- **Proposed algorithm:** a per-joint **soft confidence** = f(visibility, One-Euro residual spike, disagreement between image-landmark and reprojected world-landmark). Use it to **down-weight or skip** a joint for the metric that frame (not hard-pause).
- **Expected improvement:** fewer spurious ROM spikes; lower metric jitter — at equal or better accuracy.
- **Complexity:** S–M. **Integration point:** new `confidence()` in `geometry.ts`; consumed in `tracker.ts` metric step (l.493-509). Additive.
- **Validation:** metric jitter SD + spurious-spike count on clips; angle error vs goniometer unchanged-or-better.

### OPP-3 — Multi-person subject selection ★ (smallest clean PR)
- **Limitation:** `pose.ts` uses `numPoses:1`; MediaPipe picks one detection with no subject logic → in a 2-person room it can track the wrong person; no selection.
- **Proposed algorithm:** request `numPoses:2–3` and **select the subject** deterministically (largest bounding box, or the person whose box points fall inside the placement box). Fall back to current behaviour when one person.
- **Expected improvement:** fewer wrong-subject sessions; robustness in shared spaces (clinic/home).
- **Complexity:** S. **Integration point:** `web/src/lib/pose.ts` (`createFromOptions numPoses`, `detect()` selection) + optional hint from `tracker` placement box. Small, self-contained.
- **Validation:** 2-person recorded clips → correct subject selected ≥ target; no regression single-person (latency delta acceptable).

### OPP-4 — In-rep graded corrective feedback (earlier, not just post-rep)
- **Limitation:** cues are largely **post-rep** + binary fault/no-fault (`coach.ts`), persistence-gated. TrueMotion markets live ROM arcs + in-rep correction.
- **Proposed algorithm:** drive **live, graded** guidance from the existing `snapshot()` progress (e.g. "a little deeper" as progress nears but misses `full`; a live target/ROM indicator) — mostly feedback-timing logic, low algorithmic risk; UI arc is the other dev's surface.
- **Expected improvement:** better form/adherence (behavioural — hard to prove short-term; validate qualitatively + fault-correction rate).
- **Complexity:** S–M. **Integration point:** `lib/motion/src/coach.ts` + `tracker.ts snapshot()` (l.766-815) for a progress/target signal; web overlay coordinated with UI/UX. 
- **Validation:** fault-correction rate (did the cue lead to a corrected next rep?) on clips; qualitative clinician review.

### OPP-5 — Limb-length / personal-ROM calibration (beyond neutral pose)
- **Limitation:** calibration zeroes a neutral pose but doesn't normalize **body proportions** (affects `imgToCm` scale + some faults) or persist a **per-patient ROM baseline** for % -of-personal-best progress.
- **Proposed algorithm:** (a) limb-length normalization from world-landmark segment lengths (reduces inter-patient variance in cm metrics); (b) persist a first-session **personal ROM baseline** and express progress as % of it.
- **Expected improvement:** (a) more comparable cm metrics across patients; (b) clinically meaningful personal progress.
- **Complexity:** S (a) / M (b — touches the data layer). **Integration point:** (a) `geometry.ts:imgToCm`/metric; (b) a new field in the session/recovery model — ties to the recovery-score module (110 C), cross-module → **separate, larger PR**.
- **Validation:** (a) inter-patient variance on a fixed movement; (b) longitudinal % tracking vs raw degrees.

### OPP-6 — View/depth-robustness for out-of-plane ROM (hypothesis — may NOT win)
- **Limitation:** single-RGB 3D has depth ambiguity; for motions toward/away from camera (shoulder flexion depth, trunk rotation) ROM can vary with camera yaw. Kynex uses 3D angles but no explicit plane projection.
- **Proposed algorithm:** project onto an estimated anatomical plane (sagittal from hip/shoulder world coords) to reduce yaw contamination.
- **Expected improvement:** lower ROM variance across camera yaw — **uncertain; MediaPipe's own 3D may already handle this**, so strictly evidence-gated.
- **Complexity:** M–L. **Integration point:** `geometry.ts` + specific metric `compute`. **Validation:** ROM variance across controlled camera-yaw clips vs baseline; adopt **only** if a clear, repeatable reduction with no accuracy loss. Lowest priority.

## Prioritization for small, independently-reviewable PRs
1. **OPP-3 (multi-person selection)** — smallest, self-contained, clear validation. Good first technical PR.
2. **OPP-2 (soft confidence)** — small, additive, measurable jitter reduction.
3. **OPP-1 (occlusion handling)** — highest value (the one documented TrueMotion edge), medium risk → needs the strongest evidence; its own PR.
4. **OPP-4 (graded feedback)** — small logic + UI coordination.
5. **OPP-5a (limb-length norm)** small; **OPP-5b / OPP-6** larger/uncertain → later, separate PRs, only with evidence.

## What the bench is now for (narrowed, per directive)
Extend `experiments/` **only** to measure these specific opportunities — not general feature growth:
- an **occlusion test mode** (crop/mask a joint) to quantify OPP-1 coverage-vs-accuracy;
- **confidence-signal logging** (residual, 2D↔3D disagreement) for OPP-2;
- **2-person clips** for OPP-3;
- reuse the goniometer harness (`x1_cv`) for every "accuracy must not fall" check.
Each bench change must trace to an opportunity above; otherwise don't build it.

## Guardrails
- **No improvement claimed without comparative evidence** (A/B on identical clips: new vs current engine; accuracy vs goniometer must not regress).
- Each ships as a **small PR** in Kynex's own constructs (reuse `geometry.ts`/`helpers.ts`; no new deps; EN+Hindi for any text), passing `pnpm check`; **not created until Gate 0 (agreement) + evidence**.
- Retain Kynex's engine wherever it's superior (One-Euro, 3D angles, gates, calibration).
- Our highest-leverage CV contribution remains the **validation evidence (G1)** no one has published — several opportunities above are refinements, not fundamentals.

---
*Opportunity analysis only; all items are hypotheses pending comparative evidence. No Kynex change, no branch, no push. Lines cited from clone `9c43645`; confirm against live repo at implementation time.*
