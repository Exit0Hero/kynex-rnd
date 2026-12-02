# 103 — Human-Involvement Register (Priority 3)

**2026-12-03.** The consolidated list of activities that **cannot be completed by an AI agent alone** — they need a licensed professional, a physical device/subject, legal authority, or authorized third-party access. Each entry states exactly what is needed so the work can be commissioned. Nothing here is optional hand-waving: these are the gates that convert the experiments' CONDITIONAL verdict (102) into evidence. Financials are kept separate.

Legend — **Blocker?** = does the whole product thesis depend on it. Owner names a *role*, not a person (none are hired yet — standing them up is itself a gate, 97).

## HI-1 — Physical-device CV accuracy measurement (gates R1/S8 — the #1 risk)
- **Required professional:** a tester (you or a colleague) + ideally a physiotherapist to take goniometer readings. Consenting adult **volunteer, not a patient**.
- **Equipment/access:** flagship + mid + **low-end** Android phones; ≥1 recent + ≥1 older iPhone; a **universal goniometer** (reference); tripod, tape measure, variable lighting; a commercially-licensed pose model weight (RTMPose Apache-2.0 export preferred).
- **Exact procedure:** `experiments/x1_cv/PROTOCOL.md` → "Physical involvement required" + condition matrix (geometry × distance × height × lighting × partial-visibility). 10 controlled reps/movement; goniometer angle read aloud on camera at reps 1/5/10; clips named + logged; run `run_video.py` per clip.
- **Expected evidence:** per model × movement × geometry: MAE, bias, 95% LoA, RMSE, ICC(2,1), repeatability/MDC, dropout & failure rates, with 95% CIs; device-tier FPS/latency/battery.
- **Acceptance criteria:** a model "passes clinical-absolute ROM" for a movement only if its bias-corrected MAE 95% CI sits **under the MDC (~5–7° knee)**. Otherwise → relative-progress-only.
- **Dependencies:** licensed model weight obtained; ONNX `decode()` wired (or `pip install mediapipe`).
- **Decision enabled:** whether to claim **absolute CV measurement** (SaMD/Tier-B path) or pivot to **relative-progress tracking** (Tier-A). This is the single most important empirical decision.

## HI-2 — Low-end Android real-time viability
- **Professional:** mobile engineer/tester. **Equipment:** a genuinely low-end Android device.
- **Procedure:** run each candidate model live; record sustained FPS, per-frame p50/p95 latency, dropped-frame %, thermal throttling, battery %/10 min.
- **Evidence:** device-tier timing table (template §9/§10). **Acceptance:** sustained FPS sufficient for real-time cueing (target ≥ ~15–20 fps) without thermal collapse on the low-end device.
- **Dependencies:** HI-1 backend wired. **Decision:** minimum supported device spec; whether on-device real-time cueing is viable at the low end or needs a fallback.

## HI-3 — Clinical rules + scenario review (gates R2)
- **Professional:** ≥2 licensed physiotherapists (DPT, ≥3 yrs MSK) + 1 MSK physician.
- **Access/materials:** `experiments/x4_shadow_mode/CLINICIAN_REVIEW_PACK.md` + `scenarios.json` + `RESULTS.md`.
- **Procedure:** review each rule, priority order, threshold; adjudicate the 5 open clinical questions; flag any scenario's "acceptable outcome" we have wrong.
- **Evidence:** signed-off rule set + thresholds; written adjudication of the open questions. **Acceptance:** ≥2 clinicians concur on the rule set and no unsafe-progression pathway remains.
- **Dependencies:** none (ready now). **Decision:** whether the proposed rules are clinically sound enough to proceed to a shadow-mode agreement study.

## HI-4 — Shadow-mode clinician-agreement study (gates R2 → adaptive-care claim)
- **Professional:** ≥2 blinded physiotherapists + a study coordinator; CSO oversight.
- **Access:** a large, representative, **clinician-labelled** case bank (not self-authored).
- **Procedure:** engine decisions vs blinded clinician decisions on the case bank; primary = % safe-concordant; safety = zero unsafe-progression events.
- **Evidence:** agreement statistics + every discordance analysed. **Acceptance:** pre-registered concordance threshold met AND zero unsafe-progression events. **Dependencies:** HI-3 sign-off; governance (HI-7). **Decision:** whether personalization may run in supervised, clinician-in-the-loop production (Tier A).

## HI-5 — Red-flag / contraindication intake-screening design + validation (gates R14 — catastrophic-failure class)
- **Professional:** MSK physician + physiotherapist + safety/clinical-NLP engineer.
- **Procedure:** design the upstream capture/screening that produces the structured flags the engine consumes; validate detection sensitivity on labelled cases.
- **Evidence:** screening sensitivity/specificity for each critical flag; missed-flag analysis. **Acceptance:** high sensitivity for critical flags (miss rate acceptably low per CSO) + "when unsure, escalate" default. **Decision:** whether any patient-facing autonomous behaviour is safe at all — this is the failure the engine cannot catch on its own.

## HI-6 — Freedom-to-operate (FTO) legal opinion (gates R5)
- **Professional:** qualified patent counsel. **Access:** full portfolios (Hinge 40+88; Sword incl. US12456204B1; ROM Technologies adaptive-prescription family).
- **Procedure:** formal FTO analysis of our vector-geometry/single-RGB/no-wearable design vs the live claims. **Evidence:** written FTO opinion. **Acceptance:** counsel clears the design or specifies design-arounds. **Note:** the AI landscape (95) is **not** FTO and must not be represented as clearance. **Decision:** whether the CV + adaptive-prescription design is legally safe to build.

## HI-7 — Clinical governance stand-up (gates everything patient-facing)
- **Professional:** named **Clinical Safety Officer** (qualified clinician) + Clinical Advisory Board (per 97).
- **Procedure:** stand up the hazard log, change-control, adverse-event reporting; CSO sign-off authority wired to releases. **Evidence:** appointed CSO + board; live hazard log. **Acceptance:** governance operating before any patient contact. **Decision:** authority to move anything from Eng-Done to Clinically-Validated.

## HI-8 — Regulatory posture decision (gates R3 — architectural)
- **Professional:** regulatory consultant (SaMD/NICE-ESF) + CSO.
- **Procedure:** decide SaMD vs relative-progress posture per jurisdiction *before* build. **Evidence:** documented classification + rationale. **Acceptance:** posture fixed and reflected in architecture. **Decision:** QMS/clinical-evaluation burden and which market tier we can enter first (98).

## HI-9 — Independent pre-registered RCT (gates Tier-B superiority claims)
- **Professional:** independent research site(s) + biostatistician + principal investigator.
- **Procedure:** pre-registered RCT vs physiotherapy/usual care, region-matched PRO + MCID endpoints, ITT (98). **Evidence:** published RCT. **Acceptance:** pre-registered primary endpoint met. **Decision:** whether we may market measurable clinical superiority (the differentiator neither incumbent has).

## HI-10 — Authorized competitor/partner access (bounded, optional)
- **Professional:** you (account holder) or a procurement contact. **Access:** legitimately licensed access to competitor products for lawful comparison **only** — no auth bypass, no ToS violation.
- **Procedure:** document only what authorized access reveals. **Evidence:** verified competitor behaviour. **Acceptance:** obtained within ToS. **Decision:** refine competitive positioning (96) with primary evidence rather than inference.

## Summary — ordered by what unblocks the most
1. **HI-3** (clinician rule review) — ready now, cheap, unblocks HI-4.
2. **HI-1** (device CV accuracy) — decides the whole CV thesis (absolute vs relative).
3. **HI-5 / HI-7 / HI-8** (red-flag screening, governance, regulatory posture) — architectural; needed before any patient contact.
4. **HI-6** (FTO) — before committing build to the CV/adaptive design.
5. **HI-4, HI-2, HI-9, HI-10** — downstream of the above.
