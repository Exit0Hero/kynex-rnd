# 24 — Patent & Licensing Risk Register

**Not legal advice.** A risk-triage to steer a professional **freedom-to-operate (FTO)** review. Hinge discloses **40 issued + 88 pending patents** (deck, 12/31/25); we read 8. **Clean-room development does NOT by itself resolve patent risk** — a valid patent is infringed by independent reinvention too; clean-room only mitigates *copyright*/trade-secret/"derivation" claims. FTO (claim-by-claim, by qualified patent counsel) is required before building the flagged features.

## Risk register
| ID | Our feature | Overlapping Hinge family | Risk | Why | Mitigation |
|---|---|---|---|---|---|
| IPR1 | Real-time camera **rep counting + form feedback** (state machine / template compare) | **Family B** (P2/P5/P6) | **HIGH** | Directly on-point: pose→state-machine→template-distance→feedback→reps | FTO on B's granted claims; design around (e.g. different feedback trigger logic); consider license |
| IPR2 | **Exercise prescription/personalization** by pain region/ability | **Family A** (P1) | **MED-HIGH** | Our progression engine selects/orders exercises from user inputs | FTO on A; differentiate inputs/method; clinician-rule basis |
| IPR3 | **Movement-quality / scoring** (HingeScore-equivalent) | Likely unsampled filings + B/C | **MED** (UNKNOWN scope) | Scoring formulas not public; patents may claim CVMA/score methods | Pull full portfolio; design our own metric; FTO |
| IPR4 | **Temporal smoothing / interpolation / concurrent inference** | Likely unsampled filings (blog describes interpolator) | **MED** (UNKNOWN) | Interpolator w/ adaptive micro-delays may be claimed | Use published filters (One-Euro etc.); FTO; document independent derivation |
| IPR5 | **Posture assessment** | **Family C** (P3/P7) | **LOW-MED** | Only if we add desk-posture features | Avoid or FTO if added |
| IPR6 | **Synthetic training-data generation** | **Family D** (P4/P8) | **LOW** (if we don't replicate) | We can use public datasets + real capture instead | Avoid volumetric-render pipeline; use datasets (07) |
| IPR7 | **Server-driven UI / configurable programs** | Possibly filed (blog topic) | **LOW-MED** (UNKNOWN) | Generic pattern widely practiced; may still be claimed | Standard RN patterns; FTO if central |
| IPR8 | **TENS / Enso-like stimulation** | Device patents + FDA | **HIGH if hardware** | Regulated device + patents | Don't build hardware unless cleared |

## Gating actions before building flagged features
1. **Full portfolio pull:** assignee search "Hinge Health Inc" (+ "wrnch") on USPTO, Espacenet, WIPO Patentscope, Google Patents — enumerate **granted** claims (pending apps aren't yet enforceable, but will be).
2. **Claim-chart FTO** by patent counsel for IPR1–IPR4 (the MVP-critical set).
3. **Design-around memos** where claims are close.
4. **Document independent derivation** (dated notebooks, public-source citations) — defends against derivation/trade-secret claims, not infringement.
5. **Licensing option** assessment for Family B if design-around is impractical.

## Status classification
- Granted vs pending: the 8 read are **applications** (A1/A2) — not yet enforceable, but map the direction of the (larger) granted set we haven't enumerated. **Enforceability of specific claims: UNKNOWN pending register check.**
- Claim scope: **UNKNOWN** (claims truncated on Google Patents) — must be read from official registers.

## Bottom line
The **rep-counting + real-time form-feedback** feature (our MVP core, PoseFit's purpose) sits in Hinge's most on-point patent family and is the **#1 FTO priority**. Do not ship it without counsel sign-off. Everything in this register feeds [29_REMAINING_UNKNOWNS] and gates [28_DEVELOPMENT_ROADMAP].
