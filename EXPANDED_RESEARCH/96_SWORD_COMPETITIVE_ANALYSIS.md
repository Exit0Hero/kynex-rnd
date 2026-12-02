# 96 — Direct Sword Health Competitive Analysis (Final Deliverable 4)

**2026-12-02.** Primary-source (sword.com read directly via browser). Tags: VP vendor-published · 3P third-party/peer-reviewed · MKT marketing.

## Context (fresh)
Sword **rebranded to "Sword, Inc." (sword.com)**; **acquiring Headspace (~$300M, ~Q4 2026)** on top of **Kaia (~$285M, Jan 2026)** → MSK + pelvic (**Bloom**) + cardiometabolic (**Pulse**) + mental health (**Mind**) + surgery-risk (**Predict**). ~$4B valuation; raised $380–493M (sources conflict). Model, verbatim: **"AI Care = Human clinical specialist + AI Care Specialist."**

## Sword vs Hinge — 11 dimensions
| # | Dimension | Sword | Hinge | Ahead |
|---|---|---|---|---|
| 1 | Computer vision | "Vision AI" markerless (phone **or Thrive Pad**); **1 CV patent (Oct-2025, HDR+depth)**, rest IMU-legacy; **no public accuracy/landmark/on-device** | TrueMotion on-device 2D+3D, 40+88 patents; also no public accuracy | ~Even (both unvalidated); Hinge CV deeper/phone-only, Sword can fuse camera+sensor+depth |
| 2 | Clinical personalization | Clinician-led, AI-assisted; *"AI… never to make clinical decisions"*, all adjustments clinician-approved | Clinician-driven; PT adjusts; auto-engine proprietary/unproven | ~Even |
| 3 | **AI capabilities** | **"Phoenix" real-time VOICE AI Care Specialist** (2024): STT→LLM→TTS, guardrails, RAG, multi-agent, "Gondola" eval + LLM-as-Judge + online audits + emergency-keyword + medical-advice refusal | "Robin" + proposed clinician assistant (text) | **Sword clearly ahead** — its single strongest edge |
| 4 | Exercise therapy | AI-voice + **avatar/animation** + CV; "always-on" | **pre-recorded human-instructor video** + TrueMotion | Sword on interactivity; **Hinge (and us) on human-feel** |
| 5 | Human clinical support | PT owns plan/escalations; AI to "safely scale clinicians" | DPT + ortho physician + coach (broader team) | Hinge on human depth; Sword on scalable economics |
| 6 | Patient experience | iOS ~4.7★ (~37K); **Android recent ~3.1** (unresponsiveness); Trustpilot ~3.2 | iOS 4.9; Trustpilot 3.0 polarized | ~Even; Sword Android dip a vulnerability |
| 7 | Recovery assessment | Standard PROs across studies; not consolidated publicly; Vision AI per-session metrics | **Documented** VAS/PHQ/GAD/RMDQ-11/-PS set + MCIDs + HingeScore | **Hinge more transparent** |
| 8 | Patient engagement | **"Predict"** AI risk-detection + **calendar/wearable-timed** proactive engagement | points/streaks/coach nudges | **Sword ahead** (predictive vs gamified) |
| 9 | Enterprise | **outcome-based pricing** (*"50% only due when a positive outcome is achieved"*), 3.2:1 ROI (likely commissioned), 1,000+ clients, +Headspace 20K employers | 3,270 clients, ~25M lives, public ($235M Q3, +52%) | Hinge on scale; **Sword on commercial-model innovation** |
| 10 | Clinical evidence | 29 papers claimed; npj RCTs (n=140 **non-inferior to in-person PT**, n=177); **nearly all company-authored** (Milliman flagged confounding) | Knee/back RCTs + observational; same COI ceiling | Sword modestly ahead on volume; **both share single-arm/COI weakness** |
| 11 | Technical differentiation | 45 families (IMU-dominated + 3 Oct-2025 AI-care); broad multi-condition platform | 40+88 (CV-centric) + Enso 510(k) | Different moats: Hinge deeper CV IP; Sword broader platform + sensor-fusion |

## Sword's 3 strongest (the real bar)
1. **Phoenix voice AI** — shipped, documented, real-time in-session conversational agent with a mature eval/safety stack. **Ahead of Hinge and our current plan.**
2. **Predict + outcome-based pricing** — AI risk-detection + at-risk commercial model + independent-ish ROI; compelling to payers.
3. **Breadth + consolidation** — MSK→pelvic→cardiometabolic→mental, supercharged by Kaia + Headspace.

## Auditor corrections (101) — guard against convenient framing
- **"No published CV accuracy" is a field norm, not a Sword-specific weakness** — Hinge has none either. It is only *our* opening if **we** both publish AND post good numbers, which is gated on an unrun X1.
- **Kaia (acquired Jan 2026) brought its own phone-based markerless motion CV** — folding that in, the "thin CV" verdict is likely an **underestimate** of the combined entity.
- **"1 CV patent" rests on a public search that hit 429/403 walls** — absence of *found* patents ≠ absence of capability; applied as caution to Hinge, must be applied symmetrically to Sword.
- **The Thrive Pad depth path may be a STRENGTH, not a crutch** — our whole R1 problem is that single-RGB may not reach MDC; Sword's depth sensor may give them an already-*accurate* path while we bet on the harder, unproven phone-only one. (Credit stands: Phoenix voice AI is genuinely ahead; don't compete there.)

## Sword's 3 weakest (our openings)
1. **CV immaturity vs hype** — "Vision AI" = a single Oct-2025 patent on a legacy IMU portfolio, leaning on the **Thrive Pad (depth)**; **no published CV accuracy.** The phone-only markerless story is thin. *(But see auditor corrections above: Kaia CV + the depth path temper this — do not over-read it as our opening.)*
2. **Evidence quality** — overwhelmingly company-authored/observational; Milliman flagged residual confounding. Same credibility ceiling as Hinge.
3. **AI-replacing-humans risk + execution** — "scale clinicians" thesis risks the human-care relationship (the #1 praise theme); recent Android ~3.1 + responsiveness complaints.

## Market gaps NEITHER Sword nor Hinge addresses (our strategic space)
- **Rigorous, independent, pre-registered head-to-head RCT** (not company-authored).
- **Published patient-population CV accuracy** (real patients, loose clothing, seated/supine, vs motion-lab) — nobody publishes numbers.
- **Phone-only clinical-grade ROM without a depth device** — Sword leans on the Thrive Pad; a validated single-RGB solution is unclaimed (**gated by our X1**).
- **Transparent, validated composite recovery score** (both use proprietary unvalidated composites).
- **Published, auditable clinical-AI safety benchmark** — Sword publishes architecture but **not eval results**; our **deliverable-67 published safety suite is genuinely novel here.**

## Implications for our strategy (feeds 99/102)
- **Do NOT compete head-on on conversational AI** — Phoenix is ahead and well-funded. Our AI edge is **published, auditable safety** (67) + human-augmentation, not "more AI."
- **Human-instructor video** differentiates vs Sword's avatar/voice.
- **The defensible differentiation is the evidence/transparency triad neither offers:** published CV accuracy (if X1 passes), independent RCT, transparent recovery score, published AI-safety benchmark.
- **Competitive risk is real and rising** (consolidation, capital, Phoenix) — reinforces the auditor's "differentiate substantively or it's a feature" warning (91).

## Could not verify
Sword CV accuracy/landmarks/on-device; full US12456204B1 claims; Phoenix's LLM vendor; consolidated PRO list; exact member/revenue/funding (private; sources conflict); whether the 3.2:1 ROI is truly independent (likely commissioned).
