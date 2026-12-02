# 05 — Complete Patient Journey (with exercise-session deep dive)

Extends RESEARCH/10. Evidence tags: V device/APK, V-pub public source, I inferred, U unknown. Session-flow is the high-priority focus (per Wave 3 brief).

## End-to-end journey (evidence per step)
1. **Registration** — name/DOB/ZIP → insurance eligibility match [V/V-pub]. Sign-in: phone/SMS, email, Google, Apple [V-pub S1].
2. **Onboarding** — questions + **~10-min movement evaluation** + set **weekly goal** [V-pub S1/S2]; branches acute/chronic, self-start/clinical (`instantOnboarding`, `balanceAssessment`) [V].
3. **Care-plan creation** — tailored pathway; **daily playlist appears the day after first session** [V-pub].
4. **Daily exercise session** — see deep dive below.
5. **Progress tracking** — pain trendlines, streaks, HingeScore over time [V-pub S3].
6. **Coaching** — PT video visit + messaging in My Care; Robin assistant [V-pub].
7. **Programme completion / maintenance** — "beyond recovery" maintenance; incentives/achievements [V/I].

## Exercise-session flow (open playlist → finish)
| Step | Documented behavior | Tag |
|---|---|---|
| Open daily playlist | Home shows daily playlist card → **Start** | V-pub S1 |
| Preview / instructions | "Let's get started"; each exercise has audio+visual instructions | V-pub |
| Motion Insights / camera toggle | Toggle at session start to enable CV; TrueMotion on-device | V-pub |
| Camera readiness / body detection | CV detects body; "smart skeleton" overlay | V-pub (blog)/I |
| Rep counting | reps tracked (`repCount`); ROM shown as a **visual circle** during reps | V/V-pub |
| Hold timers | isometric holds (I — implied by exercise types) | I |
| Movement feedback | **real-time form feedback**; intensity adapts | V-pub |
| Rest periods | between exercises (I — standard) | I |
| Per-exercise feedback | rate **Easy/Moderate/Hard** or **Too easy/Too hard**; skip/restart/switch-limb; easier/harder video variants | V-pub (summary) |
| Pain reporting | health log / pain capture in session; PainScoreSlider | V/V-pub |
| Exercise substitutions | switch-limb / variant swap | V-pub (summary) |
| Difficulty adjustment | plan "adjusts in type and intensity over time as you provide feedback" | V-pub |
| Bonus session | `BonusEtSession` optional extra | V |
| Session summary | "Finish"; SummaryScreen; feeds progress | V-pub/I |

## What is documented vs unknown
- **Documented [V/V-pub]:** the sequence above, the feedback-rating controls, Motion Insights toggle, ROM circle, daily-playlist cadence, ≥3 sessions/week.
- **Unknown [U]:** exact countdown/rest timings, precise body-detection UX, the real-time feedback copy, how substitutions are chosen, session-summary contents, error/loading states. (No pixel-level UI was inspectable — [32].)

## Our independent equivalent [PROPOSED]
Session flow in [21_ORIGINAL_UI_UX_SPEC] (Wave 5); session player already scaffolded in PoseFit (`CameraScreen`); rep/ROM/quality from specs 10–12; difficulty/substitution from progression engine ([13], clinician-gated).
