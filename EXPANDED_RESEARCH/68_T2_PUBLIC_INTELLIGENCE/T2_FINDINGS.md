# T2 — Hinge Health Public Product Intelligence

**Deliverable 68 · access date 2026-12-02 · authorized public resources only.** Extraction goal: engineering-usable functional requirements for an independent equivalent, not webpage summaries.

**Evidence tags:** `[VP]` Verified Public (directly in a public source) · `[VO]` Verified Observation (observed via permitted interaction) · `[I]` Inferred · `[U]` Unknown · `[P]` Independent Proposal. Quotes are ≤15 words, verbatim from the cited public source.

**Sources read this wave** (full list + per-claim quotes in `SOURCE_REGISTER.md`): US/ROW user manual (v1.0, 24-Mar-2025), GB user manual (identical v1.0), `rnd.hingehealth.com/blog` index + 4 full posts, clinical-studies listing (12 studies), `how-it-works/care`, `how-it-works/experience`, `for-organizations/hingeselect`, `hingeconnect`, `product/enso`, `for-you/migraine`, `product/pelvic-health`, `product/fall-prevention`, `ir.hingehealth.com` homepage.

---

## 0. Access boundary (blocker, logged)

The five `experience.hingehealth.com/*` interactive demos the brief prioritised are **gated behind a lead-capture form** (`/welcome`: first name, last name, email, business role). Deep links to `/virtual-physical-therapy` and `/migraines` both 302-redirect to `/welcome` `[VO]`. **I did not submit the form** — doing so requires transmitting real PII (barred) or fabricated lead data (barred) to an external system. The same five journeys are documented on public `www.hingehealth.com` pages, which this deliverable uses instead. Unlocking the curated demos is an **authorized-access decision for the user** (see §16).

---

## 1. Complete screen inventory (from the user manual) `[VP]`

The manual is the single richest public screen source. Screens, grouped by surface:

**Enrolment (web questionnaire, ~10 min):**
- S1 Create account — email+password (min 8 chars; 12–16 recommended) or Google/Apple SSO.
- S2 About you — name, DOB, pain location (**up to 3 body areas**), duration, severity, impact on daily life + mood, mobile number, focus activities (e.g. hiking, stairs).
- S3 Confirm eligibility — may request address to confirm identity + employer coverage. Applications **deleted 2 weeks** after start; resume via "Complete your application."

**App startup:** first-launch intro video + "Get started"; cookie consent (allow all / essential / manage; re-prompt every 6 months); sign-in (SMS 6-digit code / email+password / Google / Apple); **auto sign-out after 30 days**.

**First use (once, ~10 min):** 3 guided stretches, each = video + instructions + suggested reps, rated **Easy/Moderate/Hard** → "Tailored" confirmation → pick weekly goal (pre-selected recommendation) → Home. Progress resets at midnight if resumed later.

**Home tab:** daily playlist card (Start/Continue; becomes "Bonus Session" after completion); weekly goal card (e.g. 1/3 → picker 1–7); streak (lightning icon, consecutive weeks at goal); "Browse more exercises" carousel (by body area, varying duration/challenge/focus); gear → Settings.

**Progress tab:** Activity (weekly progress, total sessions, streak, calendar with Week/Month toggle); Achievements (badge categories, swipe, colour=unlocked/grey=locked, tap→unlock date or how-to-earn, "See all", **some secret**).

**Library tab:** Exercise = "Your sessions" (past playlists) + "Explore" (by body area) + **Motion Insights library card** (standalone per-exercise form check); Education = all articles (read ones stay listed).

**Settings tab:** Profile (name; Focus areas & activities → "Update my programme"; weekly goal); Preferences (Language → device settings); General (Contact support — phone/email/help centre/live chat; Legal/privacy/regulatory; Sign out).

**Playlist step screens (in order):** Exercise therapy (always first) → Activity check-in (occasional; rate each focus activity 0–10 or skip; swap activities) → Log your health (occasional; 24-hr pain per body area, None→"Worst imaginable") → Education (clinician article, 2–4 min, 1–5★ + comments) → Health questionnaires (occasional; multi-page; mood/work have "prefer not to answer").

**Exercise session overview:** duration, equipment, full exercise list; per-exercise 3-dot (video / modifications / Motion Insights info); **Motion Insights toggle** (green camera icon = camera-guided; grey = off); "View tutorial" / "Begin".

**Motion Insights (camera) screens:** tutorial (privacy + 3 swipe videos, first use only) → setup (privacy → volume test → space & equipment → device positioning "I'm ready") → exercise screen (top: instruction video; bottom: live camera with **green dots** on tracked points; back/?/CC/pause controls; bottom-left rep counter e.g. 0/5; **ROM circle fills white→green on rep complete, triangle = target**; real-time audio form feedback) → pause menu (Restart / Skip / Video instructions / **Exercise without camera** / End / Resume).

**Video-guided (no-camera) screens:** intro (how-to, progress, rep target, **Auto-Start toggle = begins after 15s**, drawer for instruction/modification videos, Start) → exercise (bottom-left target rep e.g. 1/8, can go over/under; gear → Audio instructions / Sound effects toggles) → pause menu (Restart / Skip / Video instructions / End / Resume — **no camera option**).

**End of session (sequence):** goal progress + sessions + streak → badge (if any) → session summary (body areas, # exercises, # reps) → **playlist only: "Too easy / Too hard" per exercise (irreversible)** → confirmation → Bonus Session offer.

→ Full engineering spec of each screen belongs in `21_ORIGINAL_UI_UX_SPEC`; this inventory supersedes the earlier `04_PUBLIC_SCREEN_INVENTORY` for camera/playlist detail.

---

## 2. Exercise-therapy workflow & state machine `[VP]`

```
PREP (user: ≥2×2 m space, lighting, Wi-Fi, prop device, equipment, clothing)
 → OVERVIEW → [optional TUTORIAL] → BEGIN
 → MOTION-INSIGHTS SETUP (privacy → volume test → space → device position "I'm ready")
 → POSITIONING (audio+video guide user into frame; NO numeric countdown)
 → [per camera exercise] INTRO VIDEO (name + rep target)
        → REPS (green dots track; counter advances when ROM circle turns green; return-to-start between reps)
        → REAL-TIME AUDIO FORM FEEDBACK
        → one-sided exercise ⇒ LIMB-SWITCH PROMPT at halfway
        → PAUSE ⇒ {Restart | Skip(saves reps) | Instructions | Exercise-without-camera | End | Resume}
 → after last camera exercise: "camera off" confirmation
 → [per video exercise] INTRO (Auto-Start 15s) → REPS at own pace (no camera)
 → COMPLETION (auto-advance after all reps)
 → GOAL/BADGE/SUMMARY → [playlist] DIFFICULTY FEEDBACK (Too easy/Too hard, irreversible) → BONUS offer
```

**Explicitly NOT described publicly (→ `[U]`):** rest-period timing, hold timing, haptic/vibration cues, numeric countdown, a voice-cue toggle separate from "Audio instructions." Our build must specify these ourselves `[P]`.

**Difficulty signals (two distinct):** first-use = Easy/Moderate/Hard per stretch; post-session playlist = Too easy/Too hard per exercise, feeds "your next sessions" `[VP]`.

---

## 3. Patient rehabilitation lifecycle (not just exercise) `[VP]/[I]`

1. **Eligibility & enrolment** — employer/health-plan gated; web questionnaire; address/identity check `[VP]`.
2. **Baseline** — DOB, pain (≤3 areas), severity, impact, mood, focus activities `[VP]`.
3. **First-use movement eval** — 3 stretches rated → personalised plan `[VP]`.
4. **Daily playlist** — ET + occasional activity check-in, pain log, education, questionnaires; ≥3×/week; 10–15 min `[VP]`.
5. **Movement feedback** — Motion Insights real-time audio form feedback + rep/ROM `[VP]`.
6. **Symptom monitoring** — 24-hr pain logging per area; activity-ability 0–10; mood/work surveys `[VP]`.
7. **Progression/regression** — plan "evolves with new exercises and tools" as symptoms improve; difficulty feedback adjusts next session `[VP]`; exact algorithm `[U]`.
8. **Clinical intervention** — PT guidance, secure messaging, video visits; Robin flags flare-ups → care team `[VP]`.
9. **Specialist/in-person** — orthopedic virtual eval → diagnosis/plan → refer to surgeon; in-person PT/imaging/injections booked in ~48 h, no referral `[VP]`.
10. **Surgery pathway** — "Coming soon … Available in 2026"; pre-op decision support + coordinated peri-op care `[VP]`.
11. **Maintenance/prevention** — streaks, goals, badges, bonus sessions, fall-prevention/balance programmes `[VP]`.
12. **Flare-up management** — Robin support + Enso device for acute flares `[VP]`.

---

## 4. TrueMotion computer-vision research (major update) `[VP]`

From the R&D blog (two CV posts + latency post). **This refines our single biggest unknown.**

- **Architecture:** on-device/edge, **3D pose estimation**, "runs directly on a member's phone or tablet." Primary 3D model is **~4M parameters** (only size figure public). Model family/name **not disclosed `[U]`**.
- **Landmark/reference-point count: RESOLVED `[VP]`.** The FY2025 10-K (Item 1, "Our Technology", confirmed verbatim) states: **"Computer vision captures movement across the member's body through over 100 reference points"**, used to "track smaller areas such as the head, wrist or hand." This supersedes both the stale 2021 wrnch "87 points" figure and the blog posts' silence. Current production = **>100 reference points** (exact number not disclosed; "over 100"). Model family/name still `[U]`. Patents: **40 issued + 88 pending for TrueMotion** (as of 31-Dec-2025, verbatim).
- **Out-of-frame redesign:** removed the separate person-detector; pose model self-initialises via "multi-hypothesis approach"; "Bounding Box Detector-Tracker 2.0" (expand-fast/shrink-slow, boxes may exceed image bounds, confidence-adaptive margins). Model predicts **"3D key-point locations … beyond the screen."**
- **Accuracy (self-reported):** out-of-frame **PCP 45.4% → 63.3%** (exact; "Percentage of Correct Poses"); **angular-error −2.2°** on partially occluded images.
- **Training/eval:** partial-view augmentation (random black bars up to **50% of bbox**); synthetic out-of-frame video cropping; "Gold Standard" datasets with ground-truth 3D; **several hundred real-world videos**, professional 3D annotation, **tens of thousands of images re-annotated**; ground truth vs **optical motion-capture**. Synthetic data dropped after finding neck pseudolabel bias.
- **ROM clinical thresholds (acceptance):** anchored in **MDC/MCID**, one-sided upper error interval; squat hip-flexion ~**9°**, knee-extension ~**3°**. Known failure: neck ROM underestimated; side-bend fixed by aligning skeleton to the ankle vector.
- **Pipeline (latency post):** frame capture → ML inference ("digitizes the person") → **interpolator** (adaptive delay buffer, "most likely worst case", constant-rate output; deliberately adds micro-delays). Temporal smoothing adds **tens of ms lag** (slightly underestimates peak ROM on fast moves).
- **Scale:** tuned across **~300 device variants / ~160 distinct phones+tablets**; **5% avg latency gain, up to 15%** on low-end; LLM-driven on-device tuning harness; "next-generation pose model" being deployed.

**Our equivalent `[P]`:** MediaPipe Pose (33 landmarks incl. world-3D) behind a `PoseProvider`; adopt their *public methodology* (MDC/MCID-anchored per-movement angle thresholds, mocap ground-truth, partial-view augmentation, interpolation buffer, temporal smoothing with lag budget) without their model. Build our own PCP/angle-error harness. **Do not claim their accuracy numbers as ours.**

---

## 5. Robin AI + AI evaluation methodology `[VP]`

- **Robin = 24/7 virtual care assistant** (consumer-facing name), "not a clinician," answers questions, **alerts care team during a pain flare-up** `[VP]`. Models/prompts/tools `[U]`.
- **"Care Team Assistant" (SEC naming) `[VP]`:** the 10-K describes a distinct **clinician-facing GenAI** — "a generative AI tool that automates repetitive" tasks (message generation, data aggregation, profile reviews). So there are **two AI surfaces**: patient-facing Robin + clinician-facing Care Team Assistant. "Robin" and "Movement Analysis" do not appear in the 10-K portions read (marketing vs SEC naming divergence).
- **Evaluation framework (new, valuable):** Movement-Analysis + Robin graders evaluated via missed-defect rate, false-alarm rate, alert precision, grader coverage, confidence intervals; **probability calibration curves** on held-out sets; challenge sets (e.g. obstructed camera), regression/invariance/directional tests; **keep one person's sessions on one side of a split**; no-action control; shadow + prospective eval; **spoken feedback evaluated on the audio actually played + its timing**, not just text `[VP]`.

**Our equivalent `[P]`:** this maps directly onto deliverable 67's eval suite — extend it with calibration curves + challenge/regression/invariance sets + a no-action control + shadow eval once the assistant exists.

---

## 6. Movement Analysis & HingeScore `[VP]/[U]`

- **Movement Analysis** = the member-facing CV product ("measures movement and helps track progress"); functional metrics seen elsewhere: Range of Motion, Strength (new), Endurance (new), Balance `[VP]`. In-app surface = **Motion Insights** (real-time) + the Library form-check.
- **HingeScore** — named in prior research; **not described on any page read this wave.** Formula/inputs/scale remain **`[U]`**. Build our own transparent composite `[P]`.

---

## 7. Care team & clinician workflows `[VP]`

Roles to model: **dedicated PT** (guides exercises, evaluates movement, personalises plan), **orthopedic doctor** (virtual eval→diagnosis→care plan→refer to surgeon; assess med/surgery need), **board-certified health coach**, **Robin** (AI assistant). Channels: **in-app secure messaging (anytime)**, **video visits with PT + orthopedic doctor**, guided exercise w/ form feedback. In-person: network booking, **no referral**, ~48 h, categories PT/ortho/imaging/injections. "One team, one plan." Clinician dashboard **not inspected `[U]`**.

---

## 8. Enso & connected care `[VP]`

- **Enso** — FDA-cleared wireless wearable TENS; **patented waveforms**; app selects pain area + intensity; "pain relief in minutes"; **Enso 3** next-gen announced. Claims: 2.8× more likely to reduce pain vs ET alone; +70% ET completion. **No public BLE/pairing/session-history/electrical specs `[U]`**.
- **Enso for Migraine** — separate device, gel pads, head-sensitivity waveform, **60-min auto shutoff** (standard Enso not for head); "64% relief" (internal feasibility, 130 participants, unverified `[I]`); migraine exercises (posture/neck) + trigger/episode tracking.
- **HingeConnect** — ingests **EMR (750k providers / 145k sites) + claims + pre-auth**; flags surgery referrals/opioid orders → offers digital care/Enso; shares outcomes to external providers. (Data layer, no member UI.)
- **HingeSelect** — provider network; bundled pricing **30–50% below commercial**; specialist in ~48 h; "zero dead ends."

---

## 9. Clinical programme inventory `[VP]`

10 MSK body areas (knee, hip, back, neck, shoulder, hand, wrist, foot, ankle, elbow) + **acute & chronic MSK**, **fall prevention/balance** (older adults; 38% fewer falls / 9 wks), **women's pelvic health** (pregnancy/postpartum, bladder/bowel, prolapse, pelvic pain, diastasis recti, menopause), **migraine** (Enso), **surgery pathway (2026)**. Contraindications (manual): fracture/instability/infection/cancer/**cauda equina** signs; surgery/trauma to area <3 months; under-18. CE-marked medical device.

---

## 10. Commercial / membership model `[VP]`

- **Scale (IR homepage + FY2025 10-K):** **~25M contracted lives** (10-K: ~22M self-insured + ~3M other), **3,250+ clients**, **~60 partners** (health plans, PBMs, TPAs); **>1.5M members** treated inception→2025 `[VP]`.
- **Financials — Q3 2026 8-K/10-Q `[VP]`:** revenue **$234.97M (+52% YoY)**; 9M-2026 **$630.09M (+51%)**; **FY2026 guidance $879–881M (+50%)**. **LTM calculated billings $960.3M (+54%)** (the company's ARR-proxy; no stated ARR). Deferred revenue **$459.2M** (noncancellable within 12 mo). **GAAP gross margin 87%** (82% PY); operating margin 21%; **net income $57.4M** (EPS $0.66); **FCF $113M (48% margin)**; cash+securities $358.5M. **No NRR disclosed `[U]`.**
- **Revenue model `[VP]`:** sold via **partners** — partner channel = **86% of Q3-2026 revenue** (82% FY2025 per 10-K). Concentration (10-K FY2025): HCSC ~17.5%, Elevance ~13.7%, Aetna ~10.5%; Q3-2026 no single client >10%. Avg contract term **3 years** (1-yr renewals; revenue ratable over 12-mo member subscription); plus an **"engagement-based pricing model."** "Retained 100% of partners we choose to work with."
- **Clients + segment growth `[VP]`:** **3,270 clients (+28% YoY)** at 30-Sep-2026; MSK client base +~30%, **GI +~40%, Migraine nearly doubled** QoQ. **Cylinder Health acquired Aug-2026 ($97.4M)** — the **GI/menopause expansion** (track separately from the core rehab app per brief).
- **Access:** employer/health-plan sponsored; virtual PT + specialist "no cost" to members; in-person "low or no cost" (HDHP may cost-share pre-deductible). Entry = "Check eligibility."
- **International (10-K `[VP]`):** Canada, France, Germany, Ireland, Netherlands; expanding 2026.
- **Competitors named in 10-K `[VP]`:** **Kaia Health (acquired by Sword Health, Jan 2026)**, Omada Health, Vori Health.
- **Regulatory (10-K `[VP]`):** Enso has **FDA 510(k) clearance** (no PMA); "subject to extensive government regulation." AI risk factors: hallucination, third-party-AI reliance, device malfunction, HIPAA/CCPA/GDPR.

---

## 11. Clinical evidence base `[VP]`

**22 studies** total (2020–2026). Strongest = peer-reviewed RCTs/matched-cohort with **verified effect sizes `[VP]`:**
- **Knee RCT** (JMIR 2018): **63% reduction in surgery** vs 17% control.
- **Low-back RCT** (npj Digital Medicine 2018): **52% decrease in surgery** vs 53% increase in control.
- **Joint replacement** (AJMC 2024, >100M-lives claims, propensity-matched): **73% fewer TKA, 50% fewer THA** at 12 mo (TKA 3.79% vs 14.21%; THA 16.31% vs 32.62%); 739 knee + 141 hip matched pairs; *Hinge-funded, authors Hinge-employed (disclosed)*.
- **Large-scale** (JMIR 2020, 10,000+): "2 of 3 surgeries avoided." **Acute** (JMIR Rehab 2022): 73% pain reduction. **Long-term** (BMC 2022): 1-yr sustained pain/anxiety/depression/function gains.
- **Spine fusion** (observational, 6,848): −56% at 12 mo. **Falls** (687, 65+): −37% / 12 wks. **Enso RCT** (325): meaningful pain relief at 4 wks. **Medicare** (OptumInsight): $3,289 PMPY, 3.3× ROI.
- **Named PRO scales still `[U]`** — not in any listing/PDF readable text; the peer-reviewed papers (PubMed/JMIR/Nature/BMC/Frontiers — URLs in `SOURCE_REGISTER.md`) would carry NPRS/ODI/KOOS etc. and are the next fetch. All vendor effect sizes are self-reported; weight the independent-journal ones higher.

---

## 12. Newly discovered features (vs prior research)

Not prominent in earlier deliverables: **Motion Insights Library** (standalone per-exercise form check); **mid-session camera fallback** ("Exercise without camera"); **Auto-Start 15-s countdown**; **ROM circle with target triangle**; **Activity check-in 0–10 with in-playlist swap**; **playlist-level 24-hr pain logging**; **in-playlist health questionnaires** with "prefer not to answer"; **1–5★ education rating→clinical team**; **Bonus Sessions**; **secret/holiday badges**; **irreversible difficulty feedback**; **surgery pathway (2026)**; **Enso 3 / Enso-for-Migraine specifics**; **edge detector-tracker 2.0 + out-of-frame 3D prediction**; **LLM-driven device-fleet latency tuning**; **AI grader-evaluation framework**.

---

## 13. Remaining unknowns & authorized-access requirements

`[U]` still open (landmark count now **RESOLVED** at >100 reference points): TrueMotion **model family/name**; HingeScore formula; progression/prescription algorithm; rest/hold/haptic timing; Enso BLE/session protocol; clinician dashboard UI; **total revenue/ARR/NRR** (in 10-K MD&A + 8-K earnings exhibits — feasible next); clinical **PRO instruments** per study (in the peer-reviewed papers — feasible next); the curated experience demos; exercise catalogue params; Robin/Care Team Assistant model + guardrails.

**Authorized-access paths (user decision):** curated demos (user submits own business lead info); member app (genuine eligible account — blocked by India/no-US-insurance); IR financials (YouTube Data API / SEC EDGAR direct / user-provided); study PDFs (fetch linked `go.hingehealth.com` + ctfassets PDFs — feasible next).

---

## 14. Blockers this wave

1. `experience.hingehealth.com` demos — lead-gate; not submitted (scope).
2. YouTube `@hingehealth/videos` — WebFetch "Header overflow" (known limitation); **video catalogue pending** (needs YouTube Data API or user-pasted list).
3. IR financial docs — JS-loaded, empty in static HTML; homepage key-figures captured.
4. Clinical-studies page 2 + study PDFs — not yet fetched (feasible).

---

## 15. Next within T2 (feasible, in-scope)
- Fetch the 12 study landing PDFs for PRO instruments + effect sizes.
- SEC EDGAR 10-K/10-Q for HNGE (public filings) to resolve financials + risk-factor product detail.
- `how-it-works/exercise-therapy` + `for-you/balance` + `for-you/pelvic-health` pages for programme structure.
- Update `MASTER_FEATURE_MATRIX.md` rows M1/M3/M7 with the TrueMotion/Robin/Movement-Analysis specifics above.
