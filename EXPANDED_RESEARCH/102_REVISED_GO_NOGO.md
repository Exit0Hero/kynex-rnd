# 102 — Revised GO / CONDITIONAL-GO / NO-GO Recommendation (Final Deliverable 11)

**2026-12-02.** Supersedes 91, incorporating the Phase-II experiment results (X1/X4), the independent auditor's challenge (101), and the corrected risk register (100). Scope of this recommendation: **what, if anything, to authorize next.** Production remains paused; this does not change that.

## Verdict: **CONDITIONAL-GO — for continued gated experimental work only**
Unchanged in letter from 91, but **better-founded and more sharply bounded**. The experiments did not unlock production; they converted two vague risks into *specific, measurable* ones and exposed (and fixed) real defects. The honest reading is that the hard evidence is still ahead of us, and the gates are the price of entry — not formalities.

**Explicitly NOT authorized:** production feature development, any patient contact, any external accuracy/safety/superiority claim, or treating any self-authored demo (X1 arithmetic, X4 scenarios, the deliverable-67 safety suite) as validated capability.

## Per-axis verdict (updated)
| Axis | 91 | Now | Why it moved (or didn't) |
|---|---|---|---|
| **Research** | CONDITIONAL | **CONDITIONAL — strengthened** | Experiments + audit executed; scorekeeping corrected to match evidence; uncertainties now specific and measurable. |
| **Technical (CV)** | CONDITIONAL | **NO-GO-until-X1-on-hardware** (downgraded in candor) | X1 verified only arithmetic; absolute single-RGB ROM is now **[UNS]/at-risk** with an *unfavorable* literature bound (R1). The flagship measurement claim is unproven and may be infeasible. |
| **Technical (personalization)** | CONDITIONAL | **CONDITIONAL** | Engine hardened (missing-data hazard fixed, independent invariants); but 19/19 is a smoke test. Clinical safety substantively unchanged pending the clinician-agreement study. Red-flag *detection* (R14) is a separate, unbuilt, high-severity gap. |
| **Competitive** | NO-GO-on-tech | **NO-GO-on-tech** | Sword's Phoenix voice AI is ahead; Kaia CV + depth path mean our CV edge may be *smaller* than hoped (96 corrections). The "evidence/transparency moat" is a contingent, copyable roadmap, not a moat (101). |
| **Clinical** | CONDITIONAL | **CONDITIONAL** | Governance + validation roadmap drafted (97/98); nothing validated; no CSO/board stood up yet. |
| **Commercial / regulatory** | NO-GO-yet | **NO-GO-yet** | Regulatory posture (SaMD vs relative-progress) still undecided — a foundational architecture decision (98). Tier-A entry is the realistic first step; Tier-B/C gated on RCT + certification. |

## The gates that convert CONDITIONAL → GO (the critical path)
Ordered by what unblocks the most, each with a clear pass/fail:
1. **X1 on real hardware** vs goniometer/mocap, per movement × camera geometry — report MAE/bias/LoA/ICC/MDC on real patients (loose clothing, seated/supine), handling non-normal/heteroscedastic error + dropout. **Pass = beat or honestly characterise vs MDC.** This decides whether we claim absolute ROM at all or ship relative-progress (R1/S8).
2. **X4 clinician-agreement study** — engine vs ≥2 blinded clinicians on a large, representative, clinician-labelled case bank; primary = % safe-concordant; safety = zero unsafe-progression events (R2).
3. **Red-flag/contraindication detection component** designed + validated separately (R14) — the engine's pre-labelled-flag assumption is not a safety story on its own.
4. **FTO by qualified counsel** (not the AI landscape, which is explicitly not clearance) — ROM Technologies' adaptive-prescription family is the highest-risk (R5).
5. **Regulatory posture decided** (SaMD vs relative-progress) before build — it is architectural, not a late label (R3/98).
6. **Governance stood up** — named CSO + advisory board before any patient-facing clinical behaviour (R10/97).
7. **Costed validation calendar** — the multi-year RCT is the true critical path and gates enterprise revenue (R6/98); kept in a separate financial model (R7/R15).

## What changed the confidence (honest ledger)
- **Up:** evidence discipline validated by an adversarial auditor; two real safety/design defects found and fixed before they could reach anyone; competitive and patent fears converted into specific maps.
- **Down / clarified:** the flagship CV claim is unproven with an unfavorable literature bound; the personalization "safety demo" is a smoke test; the moat is contingent and copyable; a fresh high-severity gap (red-flag detection, R14) was surfaced.
- **Net:** the programme is *healthier* (it tells the truth about itself) but the product is **no closer to proven** than before — it is closer to *knowing exactly what must be proven*.

## Recommendation to leadership (one paragraph)
Authorize **continued isolated experimental work** toward gates 1–2 and the gate-3 design, and the **no-code decisions** (regulatory posture, FTO engagement, governance stand-up, costed validation calendar). Do **not** authorize production, patient contact, or any external claim. Re-evaluate GO at each gate on **measured evidence**, not engineering demos. If X1-on-hardware shows single-RGB cannot beat MDC, pivot the product thesis to **relative-progress tracking (Tier A)** immediately rather than defending an absolute-measurement claim the evidence won't support.

---
*Classification: independent recommendation. Built on 91 (prior verdict), 92–100 (experiments + analysis), 101 (auditor). No production authorization is granted or implied by this document.*
