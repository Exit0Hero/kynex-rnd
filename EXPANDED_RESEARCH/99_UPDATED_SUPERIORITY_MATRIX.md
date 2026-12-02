# 99 — Updated Product Superiority Matrix (Final Deliverable 8)

**2026-12-02.** Supersedes 89, updated with Phase-II experiment results (X1/X4), the Sword profile (96), and the patent landscape (95). Every advantage classified per the directive: **[DEM]** demonstrated · **[TFU]** technically feasible but unproven · **[CU]** clinically unproven · **[UNS]** unsupported.

## Advantage classification
| # | Advantage | Class | Basis / change since 89 |
|---|---|---|---|
| S1 | Consent-first billing transparency | **[DEM]** feasible process | design-level certain; addresses Hinge's top complaints (84) |
| S2 | Opt-out-respecting comms | **[DEM]** feasible process | cheapest certain differentiator |
| S3 | Frictionless cancellation/data-deletion | **[DEM]** feasible process | — |
| S4 | Honest onboarding incentives | **[DEM]** feasible process | — |
| S5 | Published coach-response SLA | **[TFU]** ops | staffing-bound |
| S6 | **Adaptive, explained personalization** | **[CU]** clinically unproven | X4 engine rules **specified and exercised by self-authored unit/smoke tests (19/19 incl. missing-data/boundary/combinatorial cases, 94)** — this is internal consistency, NOT a demonstration on realistic/clinician-labeled input (auditor, 101). Clinical validation (clinician-agreement study + RCT) outstanding; regress/hold correctly valid |
| S7 | Reliable camera-setup gate | **[TFU]** | setup gate specified; real success-rate unmeasured (needs telemetry) |
| S8 | **Published phone-only CV accuracy** (absolute ROM) | **[UNS]/at-risk** (demoted from [TFU], auditor 101) | X1 verified only unrelated **arithmetic** on synthetic data (5/5) — says nothing about real accuracy; **device accuracy UNMEASURED**; literature says single-RGB absolute ROM may *not be feasible* against MDC (85/92). Feasibility is the open gate, not established. "Method verified" struck from this basis |
| S9 | Real human instructor video | **[TFU]** (content) | **differentiates vs Sword's avatar/voice (96)**; production-bound |
| S10 | **Published, auditable AI-safety benchmark** | **engineering demo** (not a moat; auditor 101) | deliverable-67 suite runs (naive 2/38 vs guarded 38/38) but scored against **self-authored probes** — being first to publish a benchmark is not a moat unless adopted/regulated. A real transparency *method*, but novelty-as-advantage is unsupported until independently exercised |
| S11 | Independent, pre-registered outcomes RCT | **[CU]** | neither Sword nor Hinge has it (96); multi-year |
| S12 | Transparent, validated recovery score | **[CU]** | both incumbents use proprietary unvalidated composites (96); ours needs validation |
| S13 | Premium, older-adult-first, accessible UX | **[TFU]** | design-feasible |
| S14 | True offline exercise sessions | **[TFU]** | local-first path exists (PoseFit) |

## P6 — competitive advantages beyond technology (classified)
| Area | Our play | Class |
|---|---|---|
| Patient experience | calm, trustworthy, consent-first | **[DEM]** feasible |
| Multilingual accessibility | EN/HI+ VO+captions, clinician-reviewed | **[TFU]** |
| Low-bandwidth functionality | on-device CV + offline sessions + cached content | **[TFU]** (strong — a real emerging-market edge neither incumbent emphasizes) |
| Human instructor content | real PTs, angle-matched | **[TFU]** |
| Clinician productivity | Care-Team-Assistant draft-only + worklist | **[TFU]** |
| Clinic integration | provider-enablement (cf. LainaHealth model) | **[TFU]** |
| Explainable personalization | every decision reasoned + traceable | unit-tested (94) / **[CU]** clinically |
| Transparent recovery measurement | published methodology | **[CU]** |
| Privacy | on-device CV, video never leaves device | **[TFU]** (Kemtai/LainaHealth corroborate feasibility) |
| Reliability | crash-free + camera-setup gate | **[TFU]** |
| Customer onboarding | frictionless, honest | **[DEM]** feasible |
| Configurable enterprise deployment | multi-tenant, per-tenant config | **[TFU]** |

## Strategic positioning (post-Sword)
- **Do NOT compete head-on on conversational AI** — Sword's Phoenix is ahead (96). Our AI edge = **published, auditable safety (S10) + human augmentation**, not "more AI."
- **The evidence/transparency "triad" is a CONTINGENT, NON-EXCLUSIVE roadmap, not a moat (auditor, 101):** published CV accuracy (S8, gated on an unrun X1 that may fail), independent RCT (S11), validated recovery score (S12). Three of four legs are **[CU]/[UNS]** and multi-year — and crucially **copyable by a better-funded incumbent**: a richer Hinge/Sword can commission an independent RCT and publish accuracy faster than we can. It is a "do the slow work" bet with no barrier to entry, and it is self-negating if our numbers are bad (transparency then means publishing that we are *not* clinical-grade).
- **Certain day-one edges are process/trust (S1–S4, DEM)** — necessary but copyable (auditor, 91).
- **Human-instructor video + privacy + low-bandwidth** are feasible content/architecture edges that fit our target. (Caveat: Sword's depth-sensor path, S8 row 96, may be an *accuracy advantage* over our unproven single-RGB bet, not merely a "crutch.")

**Honest headline:** our *demonstrated* advantages are process/trust (copyable) + an AI-safety *method* (a demo, not yet a moat); our *differentiating* advantages (adaptive personalization, CV accuracy, recovery score, outcomes) are **clinically unproven or unsupported** and are exactly what the gates (X1 on hardware, X4 clinician-agreement, RCT) must convert. None has been *demonstrated* on real-world input.
