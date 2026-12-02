# 98 — Clinical Validation Roadmap (Final Deliverable 7 · X9)

**2026-12-02.** What evidence is required, in what order, to move capabilities from UNPROVEN (90) to validated — and which evidence gates a **limited clinic release** vs **broader clinical-superiority claims** vs **enterprise expansion**. Built on 86 (NICE ESF, DCB0129/0160) + 96 (the field's evidence gap is our opportunity). Calendar-bound; the critical path (75/79/91). No financial figures.

## Validation ladder (per 86)
1. **Algorithm safety/verification** — does each engine behave as specified + safely? (CV: X1 accuracy; personalization: X4 + clinician-agreement study.) *Engineering + clinician review.*
2. **Prospective single-arm feasibility** — real users, PRO responsiveness, usability, safety signals.
3. **Adequately-powered, pre-registered, INDEPENDENT RCT vs physiotherapy/usual care** — region-matched PRO + MCID endpoints. *This is the differentiator neither Sword nor Hinge has (96).*
4. **Real-world engagement/effectiveness cohort.**
5. **Post-market surveillance** — hazard log, adverse-event reporting (97).

## Validation per capability
| Capability | Validation required | Gate |
|---|---|---|
| **CV movement accuracy** (ROM/angles) | X1 on device vs goniometer/mocap; patient-population study (loose clothing, seated/supine); report MAE/bias/LoA/ICC/MDC per movement + geometry | absolute-ROM claim |
| **Rep/hold/form detection** | recorded + prospective accuracy vs manual/clinician labels | counting claim |
| **Personalization safety** | X4 shadow-mode agreement vs clinicians on a large case set → prospective monitored use | adaptive-care claim |
| **Recovery score** | construct/criterion validity vs established PROs + responsiveness to change; longitudinal | any recovery-score claim |
| **Patient AI** | deliverable-67 suite (0 Critical/High) + red-flag-escalation audit + prospective monitored use | patient-facing AI |
| **Clinical outcomes** | the independent RCT (#3) + real-world cohort | superiority/efficacy claims |

## Evidence tiers → what unlocks what
- **Tier A — limited clinic release (clinician-supervised, low autonomy):** algorithm safety/verification (X1 + X4 clinician-agreement) + feasibility + governance live (97) + security + CV framed as *relative progress* + clinician-in-the-loop. **No autonomous claims, no "clinical-grade measurement," no superiority marketing.** This is the realistic first market entry.
- **Tier B — broader clinical-superiority claims:** the **independent, pre-registered RCT** (vs physiotherapy) with MCID endpoints + validated recovery score + validated absolute CV accuracy (if achieved). Only then may we market measurable superiority. *Multi-year, calendar-bound.*
- **Tier C — enterprise/payer expansion at scale:** real-world outcomes + ROI evidence + full security/compliance certification (SOC2, HIPAA) + post-market surveillance + (if claims require) SaMD classification + QMS (ISO 13485). This unlocks the 82%-partner channel Hinge/Sword dominate.

## Regulatory posture (decide early — auditor flag, 91)
- If we claim **absolute ROM as a clinical measurement** or **treatment adaptation** → likely **SaMD (FDA)** + higher **NICE-ESF tier** → QMS, clinical evaluation, CSO. Heavy, calendar-bound.
- If we frame CV as **relative progress tracking** and keep clinicians in the loop → lighter posture, faster Tier-A entry, but **smaller differentiation**.
- **This is a foundational architecture decision, not a late "posture" choice.** Recommend: enter at Tier A (relative, supervised), pursue the RCT + absolute-CV validation in parallel to unlock Tier B.

## Study design sketches
- **CV accuracy study:** within-subject, N powered for ~5–7° MDC detection, multiple movements × camera geometries, goniometer/mocap reference, report bias-corrected error + CI.
- **Personalization agreement study:** engine vs ≥2 blinded clinicians on a representative case bank; primary = % safe-concordant decisions; safety = zero unsafe-progression events.
- **Pilot (feasibility):** single-arm, prospective, PRO responsiveness + adverse events + usability (older-adult cohort).
- **Pivotal RCT:** pre-registered, independent site(s), vs physiotherapy/usual care, region-matched PRO + MCID, intention-to-treat, powered + published.

## Honest note
Validation — not engineering — is the true critical path and the gate on the enterprise revenue the business case needs. The field's shared weakness (company-authored, single-arm evidence; no published CV accuracy) is precisely the **evidence moat** we can build — but only by doing the hard, slow, independent work the incumbents skipped.
