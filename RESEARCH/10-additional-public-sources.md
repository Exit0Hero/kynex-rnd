# 10 — Additional Public Sources & Patient-Journey Reconstruction

**New evidence tag:** **[V-pub]** = stated by an authorized **public** source (Hinge help/marketing, app store, published study). It is weaker than **[V]** (my own device/APK evidence): it reflects what Hinge *says*, not what I observed in the UI. Company-sponsored study figures carry sponsorship bias.

## 10.1 Public sources catalogue
| Source | Type | Key content |
|---|---|---|
| help.hingehealth.com "How does the program work" | Help | Sign up → questions → care in app |
| hingehealth.com/how-it-works/experience, /care | Marketing | Daily playlists; My Care tab; care team; CV form feedback |
| hingehealth.com user-manual, "your HH roadmap" | Help | Journey/roadmap |
| Apple App Store / Google Play (id1429270372 / com.hingehealth.phoenix) | Listing | 4.9★ (~22k reviews Android); 4 screenshots (not readable via search) |
| JMIR 2018 knee RCT (n=162, ISRCTN13307390) | Study | Sensor-guided ET > education control |
| npj/Digital Medicine 2019 low-back RCT (n=177) | Study (press) | 62% VAS pain improvement (completers) vs 3% control |
| BMC Musculoskeletal Disorders 2022 (n>2500) | Study (observational, Hinge-funded) | ~51% pain reduction sustained 12 mo |
| 2021 Enso TENS RCT (n=36) | Study | 2× pain reduction vs sham |
| clinicaltrials.gov NCT07011537 | Registry | Ongoing Hinge + Enso TENS RCT (~196) |

## 10.2 Reconstructed patient journey (as far as evidence supports)
Each step tagged by strongest evidence.

1. **Registration** — sign up in app; name/DOB/ZIP → insurance eligibility match; access tied to employer/health-plan sponsor. **[V]** (device + bytecode) **[V-pub]** (help).
2. **Authentication** — Auth0 login; phone-number verification/OTP. **[V]**.
3. **Onboarding** — answer questions; **~10-min movement evaluation**; set a **weekly exercise goal**. **[V-pub]** (marketing) + **[V]** (`instantOnboarding`, `balanceAssessment`, surveys).
4. **Assessments** — baseline survey(s) + balance/movement assessment; resumable. **[V]** names + **[V-pub]** "short movement evaluation".
5. **Care-plan creation** — a tailored plan/pathway (acute vs chronic); **daily playlist appears starting the day after the first session**. **[V-pub]** + **[V]** (`CarePlan`, `UserPathway`).
6. **Exercise sessions** — daily **10–15 min playlist** = gentle ET routine + a short **educational article**; audio+visual instructions; recommended **≥3 sessions/week**. **[V-pub]** + **[V]** (`playlist`, `ExerciseTherapy`, `startTraining`).
7. **Movement guidance** — **real-time computer-vision form feedback** during sessions; intensity adapts to feedback. **[V-pub]** + **[V]** (`CvGuidance`, wrnch, `repCount`, "sensorful").
8. **Progress tracking** — app monitors progress + pain so the care team optimizes the plan. **[V-pub]** + **[V]** (`PainScoreSlider`, `mobility`, `symptoms`).
9. **Coaching** — PT **video visit** booked in the **My Care tab**; personalized exercises after the visit; **in-app messaging** (Stream); **AI assistant "Robin"** answers questions, flags pain flare-ups, recommends next steps. **[V-pub]** + **[V]** (`coach`, stream-chat, `scheduleVideoVisit`). *"Robin" AI assistant is [V-pub] only — no distinct bytecode confirmation yet.*
10. **Programme completion / maintenance** — "beyond recovery" maintenance phase; incentives/achievements sustain adherence. **[I]** + **[V]** (`beyondRecovery`, `achievement`, `incentive`).

## 10.3 What remains unseen even in public sources
- Actual in-app UI (app-store screenshot *images* were not machine-readable here) → screens classified OBSERVED vs DOCUMENTED vs INFERRED in [11-screen-specifications.md](11-screen-specifications.md).
- "Robin" implementation, exact assessment items, plan algorithm — still **[U]**.
