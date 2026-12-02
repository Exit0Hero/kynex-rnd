# 72 — Foundation Decision (T4): Kynex vs PoseFit vs New Architecture

**2026-12-02 · Priority-4 deliverable.** Evidence-based comparison to choose the production base. Evidence: the verified Kynex smartphone camera test (video, 2026-12-02), the earlier Kynex live-app walkthrough, and the PoseFit codebase (U12-verified native CV path). **Guardrail honored: the 0-rep result is root-caused, not used to dismiss Kynex wholesale.**

**Evidence-access caveat:** Kynex was assessed from its **live deployed app + the camera-test video**, not its source repository. Code-level dimensions (backend internals, DB schema, security posture, code quality, offline logic) are therefore **behavioural inferences** and need an **authorized source-code audit** to finalize — flagged per dimension.

---

## 1. Root-cause analysis — the 0-of-10-reps camera test

**Observed (video, frame-by-frame):** across ~50 s of squats, the rep counter stayed **0/10** with a persistent **"Step into view / Get your whole body inside the box."** The camera framed only the user's **head + torso**; hips/knees/ankles were never in frame.

**Root cause = camera FRAMING / SETUP, not a broken CV engine.** Evidence the engine worked:
1. The pose engine **ran and analysed frames** — it detected the body was out-of-frame and said so.
2. It **correctly refused to count** incomplete/unseen reps (squat scoring needs hip+knee+ankle; those were never visible).
3. It **failed honestly** — no fabricated reps; the feedback chips even include "The camera couldn't see me."

**So the failure is a missing camera-setup coaching flow**, exactly what Hinge solves explicitly (user manual: device-positioning step, "step back 7–8 feet," volume/space setup before counting starts). This is a **UX/onboarding gap**, fixable, and it does **not** indict Kynex's pose detection.

**Secondary contributors (hypotheses, need source/device confirmation):** phone propped too close/low; no real-time "move back" distance guidance; possibly no explicit full-body-visibility gate before starting the timer.

**Correct conclusion:** Kynex's CV *detection* is plausibly sound; the counting pipeline is *honest but ungated by setup*. Do not rebuild the CV on the basis of this test; **add a setup-coaching + full-body-visibility gate** (specified in deliverable 70 §5).

---

## 2. The three layers the evidence actually implicates (don't conflate)

| Layer | Kynex | Implication |
|---|---|---|
| **A. CV detection engine** | WASM/MediaPipe-class pose in browser; ran correctly, detected out-of-frame | Likely **reusable as reference**; sound concept |
| **B. Runtime / platform** | **Web app (React + Three.js + WASM), Replit-hosted** | **Not native iOS/Android**; conflicts with the production-grade-native + 1M-user + on-device-performance requirements |
| **C. Setup/UX flow** | No enforced full-body framing gate → 0 reps | **The actual defect**; fixable in any base |

The decisive issue is **Layer B**, not the 0-rep test. A browser/WASM runtime on Replit cannot meet "production-grade native Android AND iOS apps scaling to 1M registered users with on-device CV." That is an architecture mismatch, independent of how good Kynex's domain logic is.

---

## 3. Dimension-by-dimension evaluation

| Dimension | Kynex (observed) | PoseFit (verified) | New build need |
|---|---|---|---|
| Camera init & permissions | Browser getUserMedia; worked | **Native VisionCamera, U12-verified compile + device install** | reuse PoseFit |
| Model init | WASM pose, in-browser | **MediaPipe `pose_landmarker_lite.task` bundled, native, verified** | reuse PoseFit |
| Landmark detection | ran, detected out-of-frame | MediaPipe 33-landmark native path verified | reuse PoseFit |
| Frame processing | browser main/worker thread | native worklets (`react-native-worklets-core`) verified | reuse PoseFit |
| Exercise state machines | present (per-exercise, 3D-avatar demo) | minimal (SessionPlayer timers; reps gated) | **build properly** (ref: Kynex domain logic) |
| Rep-counting logic | present, **honest** (refuses incomplete), but **ungated by setup** | gated/null (placeholder) | **build** + setup gate |
| Device compatibility | browser-dependent; Replit | native, EAS cloud build across devices | native base |
| Measurement accuracy | reports ROM°/form-scores (not independently validated) | not yet implemented | **build + validate** (MDC/MCID, deliverable 69) |
| Backend / DB | **real backend + persistent reports** (per prior walkthrough) — *needs source audit* | AsyncStorage local + memory fallback | **build scalable backend** (ref: Kynex schema) |
| Code quality / maintainability | *needs source audit* | TS + Jest 26/26, typed repo/data layer | PoseFit base is cleaner-known |
| Security | *needs source audit*; earlier **CSP bug** broke its own avatar textures | typed, local-first; no backend yet | **build** (HIPAA-grade) |
| Offline | browser/online-oriented | **local-first** (AsyncStorage, computed analytics) | PoseFit stronger |
| Native capabilities | **none (web)** | **native (camera, worklets, SVG, dev-client)** | PoseFit base |
| Scalability to 1M users | Replit web — **not suitable** | native client + needs cloud backend | **build backend**; client native-ready |

---

## 4. Retain / refactor / replace / rebuild

- **RETAIN (from PoseFit):** the **U12-verified native CV path** (VisionCamera 4.7.3 + MediaPipe + worklets, device-proven), the **light healthcare design system** (theme/ui), **local-first persistence + computed analytics**, the **approval-gating of patent-sensitive algorithms**, TS+Jest harness.
- **RETAIN AS REFERENCE (from Kynex):** the **domain model that's already proven to work** — exercise programme structure, **persistent report schema (ROM°, per-rep form-scores, fault flags)**, **honest-failure UX** (refuse-to-fabricate + "camera couldn't see me" feedback), **bilingual (EN/HI)**, voice guidance. These validate *what to build*, ported to native.
- **REFACTOR:** PoseFit's exercise state machine + rep logic into a real per-exercise engine (reps/holds/rest/fault/limb-switch), informed by Kynex's working logic.
- **REPLACE:** **3D avatar → real human instructor video** (non-negotiable goal); Kynex's Three.js avatar is explicitly not the target.
- **REBUILD:** scalable **cloud backend + DB** (neither base has a 1M-user backend — Kynex's is Replit-hosted; PoseFit has none); **HIPAA-grade security**; **clinician portal**; **AI engines** (deliverable 70).
- **ADD (fixes the 0-rep defect):** **camera-setup coaching + full-body-visibility gate before counting** (deliverable 70 §5) — the single highest-leverage fix, applicable to the native base.

---

## 5. Decision

**Recommended foundation: a NEW production architecture built on PoseFit's verified native client, with Kynex retained as the validated domain reference — not Kynex's web runtime as the base, and not a from-scratch rewrite of the CV path.**

Rationale (evidence-backed):
1. **Native is mandatory** (production-grade iOS+Android, on-device CV, 1M users). PoseFit is native and **U12-proven on a device**; Kynex is a Replit **web app** — a Layer-B mismatch no amount of domain quality overcomes.
2. **Kynex is NOT unusable** — its CV detection worked, its domain logic and honest-failure UX are genuinely good, and the 0-rep test was a **setup-flow gap**, not an engine failure. It is the best **reference** for *what the product does*.
3. **PoseFit is not yet a product** — it was rightly rejected as prototype-quality earlier; it is a **foundation**, not a finished app. We build the real product on its verified native substrate.
4. The **real-instructor-video** goal rules out Kynex's avatar as-is regardless.

**Net:** New architecture = PoseFit native substrate (retain) + Kynex domain logic (port as reference) + real backend/security/AI/clinician portal (rebuild) + instructor video (replace avatar) + setup-coaching gate (add).

---

## 6. Blockers / to finalize
- **Authorized Kynex source-code audit** needed to finalize Layer-A reuse value, backend/DB schema, security posture, code quality, and offline logic (currently behavioural inferences). If the repo is available, that closes dimensions marked "*needs source audit*."
- **Measurement-accuracy validation** for any retained/!built CV (MDC/MCID per deliverable 69) is outstanding for both.
- Confirm whether to port Kynex's report schema directly or redesign it for the clinician-governed personalization engine (deliverable 70 §3).
