# 83 — Competitor Intelligence (W5–W12)

**2026-12-02 · Phase II fresh research.** 8 competitors. Tags: VP vendor-published · MKT vendor-marketing · 3P third-party/peer-reviewed. All outcome/accuracy claims are vendor self-reported unless a 3P study is named.

## Coverage
Well-covered: Kaia, Kemtai, Physitrack, MedBridge, VALD HumanTrak, Kinotek. **Blocked this pass:** Sword Health (HTTP 429; only second-hand via Kaia's release), IncludeHealth (TLS error). Retry dispatched.

## Per-competitor summary

### Sword Health (partial — primary site blocked)
AI-first MSK→women's/mental health. Via Kaia release [MKT/3P-party]: "700,000+ members… 10 million AI sessions", "43 clinical studies and over 45 patents", $500M+ raised, 1,000+ enterprise clients. **Acquired Kaia (Jan 28 2026, confirmed VP).** Sword = the scaled **AI-first** challenger to Hinge. CV/clinical internals: **UNK** (site blocked). → the most important competitor still to profile directly.

### Kaia Health (now Sword)
MSK + pulmonary; B2B (2,500+ employers/plans) + consumer (startkaia). PT-developed programs + coaches + clinicians; biopsychosocial. **Motion analysis** claimed "as accurately as a human PT" (JMIR 2021 validation exists, not yet read) — **no landmark/method public**. 11 trials; Rise-uP RCT 1,200+; HITRUST/SOC/CE/**ISO 13485**/HIPAA. No public CV spec.

### Kemtai — **strong CV competitor**
Markerless CV, **111–113 body points** (vendor pages conflict), **on-device edge, "video never transmitted"**, real-time corrective feedback, **advanced occlusion handling**, seated/supine/wheelchair, 2,000+ exercises, **FDA-listed + CE** (listing ≠ clearance). B2B + **embeddable API**. Accuracy "validated vs a 10-camera motion lab" (ALYN, **gated report, no numbers**). Adherence 72%, satisfaction 95% ("data on file"). **Rep counting not evidenced.** Clinician-prescribed.

### Physitrack — **validates our CV approach**
Shipped product = HEP video-prescription + PROMs + telehealth (18k exercises, 110k clinicians, public pricing ~$24/mo HEP). **CV "coming soon" (not shipped):** *"An open-source AI model tracks ~33 joint points"*, **browser WASM on-device**, **"reps detected from joint-angle transitions like a mechanical counter"**, pre-recorded voice cues, *"measurement and reporting tool, not a decision-making tool."* **This is near-identical to our MediaPipe-33 + joint-angle-rep plan → de-risks our technical approach.** Independent evidence mixed (BMJ Open 2020 RCT: adherence *no better than paper*).

### MedBridge
Education (2,500+ CE courses) + Care (HEP 8,000+ exercises, Pathways, RTM, PROMIS) incl. **Motion Capture CV** (phone-only, real-time scoring: quantitative reps/sets, qualitative per-rep vs ideal model, pain-adjusted score). **No published CV accuracy; on-device/cloud not disclosed.** $329/seat/yr + per-episode Pathways/RTM. Breadth + education heritage. Trustpilot 4.6 (complaints = UI/navigation, not CV).

### VALD HumanTrak — **adjacent (assessment, not therapy)**
Markerless **3D via single Azure Kinect depth camera**; clinician-operated **assessment** (5-min setup, L/R detection, video biofeedback; no gait). **Only peer-reviewed validation in this set:** Collings 2024 (J Biomech) — n=18 **healthy** adults, vs 12-camera Vicon, **ICC 0.80–0.93, MAE ~4.8°**, between-day; *not* patient-population validated, raw Azure Kinect not HumanTrak build. Patient-facing piece = free **MoveHealth** app (the Hinge-adjacent layer). Subscription hardware.

### Kinotek — **adjacent (fitness/clinic assessment)**
Single-camera, 5-movement assessment, "AI-driven hyper-personalized programming." **No validation/accuracy published** ("Proven Results" = gym revenue). Fitness-market focus. Not a therapy/lifecycle product.

## Cross-competitor synthesis

| Dimension | Field state | Implication for us |
|---|---|---|
| **Markerless on-device CV** | Proven commercially (Kemtai 111-113 edge; Physitrack ~33 WASM; MedBridge phone) | **Technical approach de-risked** — our MediaPipe-33 on-device plan is mainstream, not novel-risky |
| **Rep counting** | Physitrack = joint-angle transitions; others vague | Our joint-angle-state-machine rep approach is validated by peers |
| **Published CV accuracy** | **Almost none** — only VALD (n=18 healthy, depth camera). Kemtai/MedBridge/Kinotek/Hinge: none public | **Biggest differentiation opening: rigorous RGB-camera accuracy validation on real patients** |
| **Clinical outcome evidence** | Weak/internal/mixed (Physitrack RCT: no better than paper) | Opening for genuinely well-powered outcomes |
| **Full patient lifecycle + real instructor video** | Most are clinician-tools or assessment-only; few full-lifecycle | Our lifecycle + human-instructor + validation = differentiated position |
| **Market structure** | Consolidating (Sword+Kaia); Hinge = scaled leader; Sword = AI-first challenger | Must differentiate substantively, not "another digital MSK app" |
| **Hardware** | VALD depth-camera; others phone-only | We are phone-only (no wearable) — aligns with the scalable majority |

## Key risks surfaced
- **Single-RGB-camera 3D accuracy** is the crux: VALD needed a *depth* camera (Azure Kinect) for its ~4.8° MAE; single-RGB 3D depth error is harder. This is the #1 technical-feasibility question → the CV-model workstream (86) must resolve whether MediaPipe-class RGB can hit clinical ROM thresholds, or whether we constrain to 2D-reliable movements / multi-angle.
- **Sword** (AI-first, scaled, 43 studies/45 patents) is the serious competitor; its internals remain UNK (site blocked) — profile directly before final GO.

## Sword Health — RESOLVED (via third-party sources)
Core MSK **Thrive** + pelvic **Bloom** + wearable **Move** + mental-health **Mind** (2025). Founded Portugal 2015. Target: self-insured employers/payers/national health systems. **CV: both historical multi-sensor wearables AND now markerless camera "Vision AI/Vision AI+"** (markerless patent **US 12,456,204 B1**, 2025); "Digital Therapist = first FDA-listed." **Clinical model: clinician-led** (licensed clinician decides; PTs ~3×/wk) **+ "Phoenix" AI Care Specialist** (real-time in-session dialogue, 2024). **Scale: $40M round at $4B valuation (2025), >$300M raised; 500,000+ members, 6.5M AI sessions, 1,000+ enterprise clients, ~$1B costs avoided; ~$240M revenue (est).** Validation: npj RCT (n=140) + BMC/JPR/JMIR cohorts, but **mostly company-authored/single-arm**; Sword-commissioned **Milliman** review flagged *"residual confounding… may materially affect savings."* **→ the serious competitor; its evidence has the same COI/single-arm weakness as Hinge's.**

## IncludeHealth → **LainaHealth** (rebranded) — RESOLVED
**MSK-OS**: web/cloud MSK operating system for virtual PT + RTM; **B2B2C to health systems** (Yale New Haven, Christ Hospital, Cincinnati Children's, ProMedica) + **military (USAF TACFI $1.5M, AFWERX SBIR; no VA found)**. **CV: markerless, sensorless, ANY forward-facing camera, ON-DEVICE in-browser inference, PoseNet→MoveNet lineage fine-tuned for MSK, "near-device accuracy" by late-2023**; measures balance/strength/ROM. **No published numeric validation**; own admission the web model *"did not reach the fidelity of models built for dedicated hardware."* Funding ~$11M+ (small; far below Sword/Hinge). Differentiator: provider-enablement + on-device web CV. **→ independent corroboration of the single-RGB accuracy ceiling (85); MoveNet-on-device is the field path.**

## Gaps / next
- Kaia JMIR 2021 motion-analysis validation (jmir.org/2021/7/e26658) — method detail (optional).
- Sword patent US 12,456,204 B1 full text (USPTO page 404'd).
- These feed the superiority matrix (89) + GO/NO-GO (91).
