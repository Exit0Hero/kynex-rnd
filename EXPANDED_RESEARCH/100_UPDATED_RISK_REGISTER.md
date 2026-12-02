# 100 — Updated Risk Register (Final Deliverable 9)

**2026-12-02.** Consolidates the risks surfaced across Phase-II experiments (X1/X4) and deliverables 92–99, with the auditor's gates (91). Severity = impact × likelihood **if unmitigated**. Status reflects what the experiments actually changed. No financial figures (kept separate per directive).

**Legend — Severity:** 🔴 Critical (can sink the product/clinically unsafe) · 🟠 High · 🟡 Medium · 🟢 Low-residual.
**Evidence class:** [DEM] demonstrated · [TFU] technically feasible, unproven · [CU] clinically unproven · [UNS] unsupported.

## Top risks (ranked)

| # | Risk | Sev | Evidence now | What moved it (Phase II) | Residual gate / mitigation |
|---|---|---|---|---|---|
| R1 | **Single-RGB absolute ROM may not beat goniometer MDC (~5–7°)** — the headline "clinical-grade phone measurement" claim may be unachievable | 🔴 | X1 method verified on synthetic (5/5); **device accuracy UNMEASURED**; literature MAE ~7°, bias −5°, static RMSE ~15° at/above MDC (92/85) | Confirmed the method is sound and the *risk is specific and bounded*, not resolved | **X1 on real hardware vs goniometer/mocap** per movement×geometry (98). Fallback: ship CV as **relative progress**, not absolute measurement (Tier-A posture) |
| R2 | **Personalization makes an unsafe clinical decision** (progress under pain, missed red-flag) | 🔴 | X4 shadow-mode **13/13 synthetic safe, explainable, traceable (94)**; 4 safety invariants held | De-risked at the *engineering* level; **clinical validity still [CU]** | Clinician-agreement study vs ≥2 blinded clinicians + CSO sign-off (97/98). **Hard rule: no autonomous recommendations, clinician-in-the-loop** |
| R3 | **Regulatory misclassification** — if we claim absolute measurement or treatment adaptation we are likely **SaMD/higher NICE-ESF tier** (QMS, clinical eval, CSO) | 🟠 | Posture undecided (auditor flag, 91/98) | Clarified as a **foundational architecture decision, not a late choice** | Decide posture **before** build: enter Tier A (relative, supervised); pursue absolute-CV + RCT to unlock Tier B (98) |
| R4 | **Competitive displacement by Sword** — Phoenix voice AI ahead; consolidation (Kaia + Headspace), capital, outcome-based pricing | 🟠 | Direct profile (96): formidable, but CV thin/pad-dependent, evidence company-authored | Converted a vague fear into a **specific map of where they lead and where they don't** | **Do NOT compete head-on on conversational AI.** Moat = evidence/transparency triad neither offers (96/99) |
| R5 | **Patent / FTO exposure** — Hinge (40+88, IK-lineage), Sword (US12456204B1 depth+HDR), ROM Technologies (adaptive-prescription, 2019 priority = highest-risk) | 🟠 | Non-legal landscape (95) | Identified **favorable design-around signals** (vector-geometry not IK; single-RGB; no wearables) | **Formal FTO by qualified counsel** — the AI assessment is **not** clearance (directive). Counsel review before build |
| R6 | **Validation is the true critical path** and gates enterprise revenue — multi-year, independent RCT | 🟠 | Roadmap costed in time (98); neither incumbent has an independent RCT | Reframed validation (not engineering) as the real bottleneck | Pre-registered independent RCT; Tier-A entry funds the wait (98) |
| R7 | **Operating-cost / unit-economics** of human-in-the-loop clinicians at scale (licensure per jurisdiction, coach SLA staffing) | 🟡 | Flagged (97/91); kept out of mgmt reports per directive | Made explicit as a standing constraint | Separate financial model; staffing plan tied to SLA (S5 [TFU]) |
| R8 | **Recovery score is an unvalidated composite** (same weakness as both incumbents) | 🟡 | [CU] (99) | Positioned transparency as the differentiator | Construct/criterion validity vs established PROs + responsiveness (98) |
| R9 | **Patient-facing AI hallucination / unsafe advice** | 🟡 | Deliverable-67 suite runs (naive 2/38 vs guarded 38/38) [DEM as method] | Our **published safety benchmark is genuinely novel** vs Sword (96) | 0 Critical/High on eval + red-flag-escalation audit + prospective monitored use before patient-facing AI (98) |
| R10 | **Over-automation displacing clinician judgment** (erodes the #1 patient-praise theme; also Sword's risk) | 🟡 | Governance drafted (97) | Named as a standing hazard in the hazard log | Clinician-in-the-loop by design; Care-Team-Assistant **draft-only** |
| R11 | **Camera-setup / real-world failure rate** (loose clothing, seated/supine, lighting) unmeasured | 🟡 | S7 [TFU] — gate specified, success-rate unmeasured (99) | Isolated as a telemetry gap | Instrument setup-gate success rate in pilot; report failure rates (directive) |
| R12 | **Process/trust edges (S1–S4) are copyable** — necessary but not a moat | 🟢 | [DEM] feasible (99) | Auditor's "feature not a company" warning (91) | Treat as table-stakes; defensibility rests on R6/R1/R8 evidence |

## What Phase II genuinely changed
- **Narrowed, not closed, the #1 risk (R1):** the method is verified; the open question is now a *specific, measurable* device-accuracy number — exactly the uncertainty the directive asked to eliminate with evidence.
- **De-risked R2 at the engineering layer** (13/13) while being explicit that clinical validity is still unproven.
- **Converted competitive and patent fear into specific maps** (R4/R5) with named mitigations.

## Honest headline
No 🔴 was *eliminated* — both were **bounded and made measurable**. The product's viability still rests on converting [CU]/[TFU] to validated via the gates (X1 device accuracy, X4 clinical-agreement, RCT, FTO, regulatory posture). Production remains paused; these gates are the price of entry.
