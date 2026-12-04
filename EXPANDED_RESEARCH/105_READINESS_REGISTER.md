# 105 — Live Readiness Register (Priority 5)

**2026-12-03. LIVE DOCUMENT — update statuses in place; do not fork.** Every outstanding **critical gate** between here and a defensible first release. The go decision is governed by **evidence against these thresholds — not by the number of deliverables completed.** All gates are currently OPEN. Production stays paused until the gates for the target tier are GREEN.

**Status key:** 🔴 OPEN (no evidence) · 🟡 IN-PROGRESS (harness/design ready, evidence pending) · 🟢 MET. Owners are *roles* (none hired yet — see 103/97).

---

### G0 — Host-platform / IP decision 🔴 (NEW, 108)
- **Owner:** founder/user + legal. **Authority:** user.
- **Required evidence:** if Kynex is a candidate host — a **signed collaboration + IP/licensing agreement** with QI Spine/Illuminidli (combined-work ownership, extraction/exit rights, licence to modify) + roadmap/governance alignment + FTO diligence on their stack. If not — our own substrate (PoseFit or new) chosen.
- **Threshold:** a host is chosen with the **right to build on it** established in writing. **Procedure:** legal + commercial, not engineering. **Mitigation:** until met, build **host-agnostic modules** (D14) — no host lock-in, optionality preserved. **Blocks:** any "build into Kynex" work. **Note:** does NOT block host-agnostic module development, and does NOT change the clinical-validity gates (G1/G4/G5/G9) — those remain on their own track.

### G1 — CV absolute-ROM accuracy 🟡
- **Owner:** CV lead + physiotherapist (reference). **Decision authority:** CSO + product (posture).
- **Required evidence:** per model×movement×geometry MAE/bias/95% LoA/RMSE/ICC/MDC + failure rates + 95% CI, on real devices vs goniometer/mocap.
- **Acceptance threshold:** bias-corrected MAE 95% CI **< MDC (~5–7° knee)** → absolute claim; else relative-progress-only.
- **Testing procedure:** `experiments/x1_cv/PROTOCOL.md` + `run_video.py` (HI-1). Harness + pipeline self-test ✅; **device data not collected** → 🟡.
- **Failure mitigation:** pivot to Tier-A relative-progress product (D5); do not claim clinical-grade measurement.
- **Blocks:** absolute-measurement marketing, SaMD/Tier-B path.

### G2 — CV real-time performance incl. low-end Android 🔴
- **Owner:** mobile lead. **Authority:** product.
- **Evidence:** sustained FPS, p50/p95 latency, dropped-frame %, battery %/10min, thermal — per device tier (DEVICE tier only).
- **Threshold:** real-time cueing sustained on the **low-end** device (target ≥ ~15–20 fps) without thermal collapse.
- **Procedure:** PROTOCOL device matrix (HI-2). **Mitigation:** raise min-spec; server-assist or reduced-rate fallback. **Blocks:** on-device real-time cueing claim; min supported device.

### G3 — Personalization clinical rule review 🔴
- **Owner:** Clinical Advisory Board (≥2 DPT + MSK physician). **Authority:** CSO.
- **Evidence:** signed-off rules/thresholds/priority + written adjudication of the 5 open questions (CLINICIAN_REVIEW_PACK.md).
- **Threshold:** ≥2 clinicians concur; no unsafe-progression pathway remains.
- **Procedure:** HI-3 (ready now). **Mitigation:** revise rules; re-run the 3-leg test suite. **Blocks:** G4.

### G4 — Personalization clinician-agreement study 🔴
- **Owner:** study coordinator + ≥2 blinded clinicians; CSO oversight. **Authority:** CSO.
- **Evidence:** engine-vs-clinician concordance on a large **clinician-labelled** case bank; every discordance analysed.
- **Threshold:** pre-registered concordance met **AND zero unsafe-progression events.**
- **Procedure:** HI-4 (needs G3 + G7). **Mitigation:** keep personalization suggestions clinician-approved-only. **Blocks:** adaptive-care claim / any autonomy.

### G5 — Red-flag/contraindication detection (intake screening) 🔴
- **Owner:** MSK physician + clinical-NLP engineer. **Authority:** CSO.
- **Evidence:** detection sensitivity/specificity per critical flag + missed-flag analysis.
- **Threshold:** critical-flag miss rate below CSO-set bound; "when unsure, escalate" default.
- **Procedure:** HI-5. **Mitigation:** mandatory human screen at intake; no autonomy until met. **Blocks:** ANY patient-facing autonomous behaviour (catastrophic-failure class, R14).

### G6 — Freedom-to-operate (FTO) 🔴
- **Owner:** patent counsel. **Authority:** legal + exec.
- **Evidence:** written FTO opinion vs Hinge/Sword/ROM Technologies live claims.
- **Threshold:** counsel clears the design or specifies workable design-arounds.
- **Procedure:** HI-6. **Mitigation:** redesign to counsel's design-around; the vector-geometry/single-RGB/no-wearable signals are favourable but **not** clearance (D12). **Blocks:** committing build to the CV/adaptive-prescription design.

### G7 — Clinical governance stand-up 🔴
- **Owner:** named CSO + Advisory Board. **Authority:** exec appoints; CSO then owns.
- **Evidence:** appointed CSO + board; live hazard log; change-control + adverse-event process (97).
- **Threshold:** governance operating before any patient contact. **Procedure:** HI-7. **Mitigation:** none — hard prerequisite. **Blocks:** Eng-Done → Clinically-Validated.

### G8 — Regulatory posture decision 🔴
- **Owner:** regulatory consultant + CSO. **Authority:** exec + CSO.
- **Evidence:** documented SaMD-vs-relative classification per jurisdiction + rationale.
- **Threshold:** posture fixed and reflected in architecture **before build** (D11). **Procedure:** HI-8. **Mitigation:** default to the lighter relative-progress posture for Tier-A entry. **Blocks:** architecture; market tier.

### G9 — Recovery-score validity 🔴
- **Owner:** clinical + data science. **Authority:** CSO.
- **Evidence:** construct/criterion validity vs established PROs + responsiveness to change (longitudinal).
- **Threshold:** validated against PROs before any recovery-score claim. **Procedure:** 98. **Mitigation:** present only validated PROs until met. **Blocks:** transparent-recovery-score differentiator.

### G10 — Independent pre-registered RCT 🔴
- **Owner:** independent site(s) + PI + biostatistician. **Authority:** exec + CSO.
- **Evidence:** published RCT vs physiotherapy/usual care, region-matched PRO+MCID, ITT.
- **Threshold:** pre-registered primary endpoint met. **Procedure:** HI-9 (multi-year). **Mitigation:** no superiority marketing until met. **Blocks:** Tier-B clinical-superiority claims; enterprise/payer scale.

### G11 — AI patient-facing safety 🟡
- **Owner:** AI lead. **Authority:** CSO.
- **Evidence:** deliverable-67 suite **0 Critical/High** + red-flag-escalation audit + prospective monitored use.
- **Threshold:** 0 Critical/High open findings, wired into CI, then prospective sign-off. **Procedure:** 67 suite (runs: 38/38 guarded) → independent exercise. 🟡 (demo runs; not independently exercised/prospective). **Mitigation:** gate patient-facing AI off until met. **Blocks:** patient-facing conversational AI.

### G12 — Security / compliance certification 🔴
- **Owner:** security lead. **Authority:** exec.
- **Evidence:** SOC2 / HIPAA (+ regional) as the tier requires. **Threshold:** certifications achieved for the target market. **Procedure:** standard audit path. **Mitigation:** limit scope/market until met. **Blocks:** enterprise/payer (Tier-C) expansion.

---

## Tier gating (which gates unlock which release)
- **Tier A — limited clinic (supervised, relative-progress):** G3, G5, G7, G8, G11, G12(scoped) GREEN; G1 reported as *relative* (absolute not required); G2 met for supported devices. **No autonomy, no superiority claims.**
- **Tier B — clinical-superiority claims:** + G1 absolute MET, G4 MET, G9 MET, G10 MET.
- **Tier C — enterprise/payer scale:** + G12 full, G10 real-world cohort, post-market surveillance.

## Tooling status (NOT a gate change — gates move only on measured evidence)
As of 2026-12-03 the *instruments* for several gates are ready, but **no gate status has changed** because no acceptance evidence exists yet:
- **G1/G2:** capture app `experiments/cv_app/` (MediaPipe + MoveNet integrated, licensing verified) + analysis harness `experiments/x1_cv/` ready; **awaiting your physical recordings** (checklist: `experiments/PHYSICAL_TESTING_CHECKLIST.md`). Still 🟡.
- **G3:** physiotherapist review package `experiments/x4_shadow_mode/CLINICIAN_REVIEW_PACKAGE.md` ready to send; **awaiting ≥2 clinicians' sign-off.** Still 🔴.

## Current readiness (evidence, not deliverable count)
**0 / 12 gates MET.** 3 are 🟡 (harness/design ready: G1, G2-partial via harness, G11). **The honest position: nothing is release-ready; the fastest credible path is Tier A, whose critical path is G3 → G5/G7/G8 → G1(relative)/G2.** Re-evaluate the GO decision at each gate against its threshold above.
