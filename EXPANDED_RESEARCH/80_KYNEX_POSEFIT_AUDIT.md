# 80 — Kynex / PoseFit Retain-Refactor-Replace-Rebuild Audit

**2026-12-02 · Part-6.** Definitive component disposition, consolidating 72 (foundation) + 74 (capability). **Evidence: deployed Kynex app + camera-test video; PoseFit codebase. No Kynex source.** Two cautions are enforced throughout:

> **Caution A — accuracy.** A CV engine that **runs**, or that **rejects an incorrectly-framed patient**, is NOT thereby **accurate**. Rejecting out-of-frame input proves liveness + honesty, not measurement validity. Accuracy requires validation vs ground truth (goniometer/mocap) — unproven for both Kynex and PoseFit.
> **Caution B — personalization.** Clinicians **assigning patient-specific exercises** is **manual assignment**, NOT an **adaptive clinical-personalization engine**. Kynex shows manual assignment; no evidence of an adaptive engine.

## Disposition matrix

| Component | Source | Disposition | Rationale (with cautions) |
|---|---|---|---|
| **Native CV runtime** | PoseFit | **RETAIN** | U12-verified VisionCamera+MediaPipe+worklets on-device; the production substrate. Kynex's web/WASM runtime does **not** port (72-B). |
| **CV measurement accuracy** | both | **REBUILD + VALIDATE** | Caution A: neither is validated. Build our own MDC/MCID-anchored thresholds + accuracy study (77 CV/MA). Do not inherit accuracy claims. |
| **Camera-setup / framing gate** | neither | **BUILD (new)** | The 0-rep defect = missing setup gate (72§1). Highest-leverage new build (77 CV-003). |
| **Rep/ROM/fault logic** | Kynex (ref) | **REFACTOR** | Kynex's honest counting logic is a good **reference**; re-implement native under our validated thresholds. Honesty ≠ accuracy (Caution A). |
| **Exercise config + report schema** | Kynex (ref) | **REFACTOR/REUSE as design** | Per-exercise config + report schema (ROM/form/fault) are reusable **requirements/schema**, not code. |
| **Honest-failure UX, bilingual, voice** | Kynex (ref) | **RETAIN as design** | Genuinely good; port patterns to native. |
| **3D avatar** | Kynex | **REPLACE** | Real human instructor video (non-negotiable, 78). |
| **Adaptive personalization engine** | neither | **REBUILD (from scratch)** | Caution B: Kynex = manual assignment; no adaptive engine exists to reuse. Build clinician-governed rules engine + validate (77 CPE). |
| **Clinician-in-the-loop workflow** | Kynex (ref) | **REFACTOR** | Kynex proves the clinic-assigns model; extend to our CDB + CPE overrides. |
| **Design system** | PoseFit | **RETAIN/EVOLVE** | Light healthcare system; evolve to "exceed Hinge UX" (77 MOB-002). |
| **Local persistence/offline** | PoseFit | **RETAIN** | Local-first AsyncStorage + computed analytics; extend with sync (77 OFF). |
| **Backend / DB / API** | neither prod-ready | **REBUILD** | PoseFit has none; Kynex's is Replit-hosted (not 1M-scale). Build per 77 (DB/API/INF/SCA). *Kynex schema may inform — needs source.* |
| **Security/HIPAA** | neither | **REBUILD** | Kynex had a CSP bug (broke its own avatar textures); neither is HIPAA-grade. Build per 77 SEC. |
| **AI (patient + clinician)** | neither | **BUILD (new)** | Per 70 + 77 PAI/CAI; deliverable-67 safety suite already built. |

## What Kynex genuinely saves (honest)
**Moderate** savings on CV **UX/requirements/schema** and the **clinician-workflow model** (as reference). **~Zero** savings on the two expensive builds: **native CV accuracy** (must validate ourselves) and the **adaptive personalization engine** (nobody has it). Kynex is a strong **MVP proof + reference**, not a code shortcut.

## Exact source-access still required (to finalize)
To convert the Kynex rows from "reference (inferred)" to firm decisions, I need **read access to the Kynex repository** (URL + read grant, or a zip export). Specific paths:
- **CV:** pose/vision module (`**/pose*`, `**/vision*`, `**/mediapipe*`, worker + WASM glue), rep/hold/state-machine logic, ROM/angle math, fault rules, thresholds, smoothing, camera/permission/setup code.
- **Personalization:** any plan-generation/assignment/prescription/progression/pain-adaptation code (to confirm manual-only vs adaptive — Caution B), plus the full exercise catalogue + parameters.
- **Backend/data:** API routes/controllers, DB schema/migrations/models, auth/session/security middleware.
- **Manifests:** `package.json` + lockfile (deps/licenses), build/deploy config.
Without these, all Kynex rows remain **behavioural inferences** (several low-confidence) and must not be over-banked in the plan (reflected in 75/79 reuse bands).

## Net
Foundation = **new production architecture on PoseFit's verified native substrate** + **Kynex as validated domain/UX reference** + **rebuild** backend/security/AI/personalization + **build** the camera-setup gate + **replace** avatar with instructor video. Explicitly **not** Kynex's web runtime, and **not** an assumption that either CV is accurate or that Kynex has adaptive personalization.
