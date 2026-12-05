# 113 — CV Test Bench v2: functional audit, MediaPipe-vs-MoveNet fairness, iQOO Neo 9 protocol

**2026-12-05.** Audit of the **deployed v2** app (https://msk-cv-bench.vercel.app) before physical testing. No new exercises/models added (per directive). Method: **static code review** of `experiments/cv_app/index.html` + **live dynamic check** of the deployed page via headless browser. Priority is a reliable baseline for the existing **5 exercises**.

## A. Functional audit (status + evidence)
Legend: ✅ PASS · ⚠️ PASS-WITH-CAVEAT · 🐞 BUG/LIMITATION · 🔬 NOT-TESTABLE-HEADLESS (needs camera+body — your device test).

| Area | Status | Evidence / notes |
|---|---|---|
| Page load / title / libs | ✅ | Live page title "MSK CV Test Bench v2"; `tf` + `poseDetection` globals loaded; MediaPipe module imported; only console error = harmless `favicon.ico` 404. |
| Exercise selector + config wiring | ✅ | 5 options populate; switching recomputes per-exercise view/thresholds correctly (squat 146→100 front; single-leg hold/"idx"; back-ext 7→20; glute-bridge 136→165; shoulder-flex 69→160). `applyExercise()` fires on change. |
| Camera permissions | ⚠️ / 🔬 | `getUserMedia({facingMode})` with graceful error: on deny/no-camera it shows "camera denied/unavailable … (needs HTTPS)" and stops cleanly (code path verified; real prompt is device-only). HTTPS is satisfied by Vercel. |
| Front/rear switching | ⚠️ | `facing` select drives `facingMode` ('user'/'environment'); applied at `startCamera()`. **Caveat: switching takes effect on the next Load/start, not live mid-session** (you must Load again after changing camera). Mirroring is not applied, which is fine for angle metrics (reflection-invariant) but the overlay is not mirrored for the front camera. 🔬 real switch needs the device. |
| Model initialization | ✅ | MediaPipe: `FilesetResolver` + `PoseLandmarker.createFromOptions` with `pose_landmarker_full.task`; MoveNet: tfjs WebGL + `createDetector`. Model pill + status update on success/failure. |
| GPU→CPU fallback | ✅ (MediaPipe) / n/a (MoveNet) | MediaPipe wrapped: `try make("GPU") catch make("CPU")` — verified in source. MoveNet uses tfjs WebGL only (no explicit CPU fallback; tfjs auto-selects a backend, but we force `webgl`). ⚠️ If WebGL is unavailable MoveNet will fail without a CPU fallback — acceptable for modern phones, noted. |
| Landmark tracking / extraction | ✅ (logic) / 🔬 (live) | `extract()` maps BlazePose-33 (MediaPipe) and COCO-17 (MoveNet) to the same canonical joints; MediaPipe normalized coords ×(w,h)→pixels, MoveNet already pixels → both pixel-space for identical downstream math. Per-joint confidence captured. Live accuracy = device test. |
| Repetition logic | ✅ (logic) / 🔬 (live) | Hysteresis on normalized progress (enter 35%, exit 15%, full ≥85%, partial ≥50%, `minSep` frames); full only if no fault in the rep. Same formula as the Python `analysis.py` verified by `test_analysis.py` (5/5). ⚠️ small-ROM exercises (back-ext full=20°) are noise-sensitive — tune `flexEnter`/`minSep`. |
| Movement fault detection | ⚠️ | Implemented + persistence-gated (5 frames) for **squat (knee-valgus)**, **shoulder-flexion (trunk lean)**, **back-extension (knee bend)**. **🐞 glute-bridge and single-leg-balance have NO fault rules** (empty) — by design for now; don't expect fault flags there. |
| Session reset | ✅ | `resetMetrics()` clears series/logs/rep state/faults/sway/hold and the tiles; also auto-runs on Start-recording so each recording is clean. Verified reset path in source + UI gating (rec/export disabled appropriately). |
| CSV export | ✅ (logic) / 🔬 (with data) | Per-frame CSV: `i,t_ms,value,min_conf,tracked,lat_ms,faults` + one `conf_<joint>` column per required joint. Enabled only after a recording has frames. Blob download (works on normal HTTPS host). |
| JSON export | ✅ (logic) / 🔬 (with data) | Summary JSON: meta (exercise/model/device/thresholds/refs), frames, detection/interruption rate, ROM, reps (full/partial), hold-best, FPS/latency means, per-rep list, and `accuracy_vs_reference` (ROM/rep/hold error vs the references you enter). |

### Known limitations to be aware of BEFORE testing (honest)
1. **Standing back extension metric is UNSIGNED.** It uses |trunk angle from vertical|, so it cannot distinguish *backward* extension from *forward* lean, and small sway can register. Treat back-extension ROM/reps as **provisional** this round; it's the weakest of the 5 and a candidate for a signed-metric fix later (not now).
2. **Single-leg balance** uses a heuristic ("foot lifted" when ankle-height difference ≥ 0.25 of hip-width) and **sway = raw pixel SD** of hip-centre — which depends on distance/resolution, so **sway is not comparable across different setups/devices** (use it only within one fixed setup). Hold-time is the primary metric there.
3. **glute-bridge / single-leg have no fault detection** (empty rule sets).
4. **Battery/thermal are not readable in-app** — FPS and inference latency ARE measured in-app (valid); battery %/10 min and thermal must be read from the phone's own OS indicators.
5. **Camera change needs a re-Load** (not live mid-session).

## B. Are MediaPipe and MoveNet compared fairly?
**Yes for the core geometry; NO for confidence and raw speed — control for these.**

**Fair (like-for-like):**
- Both are reduced to **2D pixel coordinates of the same joints** (shoulder/elbow/hip/knee/ankle), then run through **identical** angle/ROM/rep math. Crucially, we deliberately use MediaPipe's **2D image landmarks, not its 3D world landmarks**, so neither model gets a 3D advantage — the comparison is 2D-vs-2D.
- Joint **coverage is equal** for these 5 exercises (BlazePose-33 and COCO-17 both include all required joints; MediaPipe's extra foot/hand points are unused).
- **Mirroring/coordinate handling** doesn't bias angles (reflection preserves angles; valgus/sway use relative widths/SD).

**NOT directly comparable (must be controlled or reported, not compared blindly):**
1. **Confidence.** MediaPipe reports `visibility` (is the joint visible/in-frame); MoveNet reports `score` (keypoint detection confidence). **Different quantities — do NOT compare `min_conf` across models.** Only use it within one model, or as a "tracked/not-tracked" gate.
2. **FPS / latency.** Confounded by **runtime** (MediaPipe = WASM + GPU/CPU delegate; MoveNet = tfjs-WebGL) **and model size**. MediaPipe **Full** is a heavy accuracy model; **MoveNet Lightning** is the *speed* model and **Thunder** the *accuracy* model. So a raw FPS win by Lightning is a model-size effect, not "MoveNet is faster than MediaPipe" in general. Attribute speed differences to model+runtime, not the vendor.
3. **Fair-comparison recipe:**
   - **Accuracy:** compare **MediaPipe Full vs MoveNet Thunder** (closest in intent) on the **same uploaded clip** (deterministic, repeatable) with thresholds held constant; Lightning is the speed-tier reference, not the accuracy comparator.
   - **Speed:** report all three on **live camera on the same device**, and label each with its model tier + runtime; don't declare a "winner" without noting the confound.
   - Keep `flexEnter`/`fullAngle`/`minSep`/`confFloor` **identical across models** for a given exercise.

## C. iQOO Neo 9 — simple testing protocol (single-device baseline)
*(The iQOO Neo 9 is one mid-high Android device. This establishes a baseline on YOUR device; it is not the full flagship/mid/low-end matrix — that comes later.)*

**Setup (once):** Chrome on the iQOO → open https://msk-cv-bench.vercel.app → allow Camera when prompted → ⋮ → Add to Home Screen. Prop the phone on a stand; tape-measure 2–3 m; have a **goniometer** and a helper.

**Per exercise (all 5), do BOTH paths:**
- **Accuracy path (uploaded video):** film yourself with the phone's normal camera app, with the **goniometer reading visible at end-range** (reps 1/5/10). In the bench: pick the exercise, **Source = Uploaded video**, Model = MediaPipe → run → enter goniometer ROM + manual rep count (10) + stopwatch hold → **export CSV + JSON**. Repeat the **same clip** with Model = MoveNet Thunder, then MoveNet Lightning. (Same clip = fair accuracy comparison.)
- **Performance path (live camera):** Source = Live camera, perform ~30 s; note FPS + latency tiles; repeat for all 3 models. Also note Android battery % before/after a 10-min continuous run and whether the phone gets hot (thermal).

**Dose:** 10 slow reps (shoulder flexion, back extension, squat, glute bridge) with ~2 s hold at end-range; one **30 s** single-leg hold per leg.
**Conditions to start (keep it simple):** one geometry per exercise (as the help line says), good lighting, fitted clothing, full body in frame. Vary lighting/clothing/distance **after** the clean baseline.
**Naming:** let the app name the files; keep each clip's goniometer/rep/hold notes in a small log.

**Then:** put all exported `*.summary.json` (+ optional `*.raw.csv` and a `<clip>.truth.txt` of per-frame goniometer angles) into `experiments/x1_cv/results/device/` and run `python ingest_bench.py results/device`.

## D. Comparison report — template (populate after testing)
Fill once you share the exports; `ingest_bench.py` produces most of this automatically. One table per exercise.

**Per exercise (e.g. Squat) — iQOO Neo 9**
| Model (tier) | n clips | ROM abs err° (vs gonio) | Rep-count err (/10) | Hold err s | Detection % | min-conf (within-model) | FPS (live) | Latency ms (p50/p95) |
|---|---|---|---|---|---|---|---|---|
| MediaPipe Full (accuracy) |  |  |  | — |  |  |  |  |
| MoveNet Thunder (accuracy) |  |  |  | — |  |  |  |  |
| MoveNet Lightning (speed) |  |  |  | — |  |  |  |  |

**Device performance summary (iQOO Neo 9)**
| Model | sustained FPS | latency p50/p95 ms | battery %/10min | thermal (ok/warm/throttled) |
|---|---|---|---|---|

**Interpretation rules (baked in):** compare ROM/rep accuracy **MediaPipe Full vs MoveNet Thunder** (same clips); treat Lightning as the speed option; **do not** compare min-conf across models; attribute FPS gaps to model-tier + runtime. Absolute-ROM "passes" only if bias-corrected MAE 95% CI < MDC (~5–7°); otherwise relative-progress-only.

## E. Scope: our test bench ≠ Kynex's CV engine (read this before interpreting results)
This bench is **our own independent implementation** (2D vector-geometry, our thresholds, our hysteresis rep logic, our fault rules). It happens to use the **same model family** (MediaPipe) that Kynex uses, which makes it a useful **model baseline** — but:
- **Benchmarking this bench measures OUR implementation's behaviour and the model's raw output; it does NOT measure Kynex's tracker.** Kynex's engine (108 §4) is different code: it uses **3D world landmarks**, a placement/box gate, an **orientation gate**, **per-person baseline calibration**, and **peak-judged persistence-gated** faults. Those will give different numbers from ours.
- So a good (or bad) result here does **not** automatically establish Kynex's accuracy. To benchmark **Kynex's actual engine**, you must run **Kynex itself** against the same goniometer references and capture its outputs — a separate exercise, and only with the collaboration agreement.
- Keep the two clearly labelled in all reporting: **"cv_bench v2 (ours)"** vs **"Kynex engine"**. Our bench's value is (a) a repeatable model/geometry baseline and (b) a harness we fully control for iterating algorithm improvements.

---
*Audit of deployed v2 (same-URL redeploy verified: all 5 exercise configs + MediaPipe-Full + faults present in live source). No new features added. No Kynex repo changes, no production integration. Measurable performance prioritized; no fabricated accuracy — device numbers come only from your runs.*
