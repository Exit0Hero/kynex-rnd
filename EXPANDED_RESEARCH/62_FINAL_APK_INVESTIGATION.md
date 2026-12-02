# 62 — Final APK Investigation (behavioural evidence)

New offline evidence from the authorized APK Hermes bundle, focused on **how** features behave (not just that they exist). No endpoints called; no access controls touched. Tags: V (string in bundle), I (inferred), U (unknown/server). This closes part of the "exists vs behaves" gap; what remains server-dependent is flagged.

## 1. Local vs server (precise split)
**Locally implemented (in the JS bundle / native) [V]:**
- **Rep counting + rest detection + movement math** — strings: `repCount*`, `keypointToLineDist`, `AngleBetween`, `belowThresholdX/Y`, `restSpeedThreshold`, `restDisplacementThreshold`, `smoothingFrames`. → the rep/quality logic runs **on-device** (consistent with TrueMotion on-device). **Algorithm shape inferred [I]:** keypoint→joint-angle + keypoint-to-reference-line distance + X/Y position thresholds; rest gating via speed+displacement thresholds; temporal smoothing over N frames. (This is the same *class* of method as our independently-designed spec [10]/[12] — convergent, not copied.)
- **Session state machine + timers** — `Countdown`, `getReady`, `hold`/`HOLD`, `restState`, pause/resume, sound/haptic cues.
- **Audio/haptic feedback** — `audioGuidance`, `MuteAudio`, `disableSoundEffect`, `exerciseSoundEffect`, `pauseSoundEffect`, `repCountAudio`, `vibrationPattern`, `vibrateByPattern`, `hapticswipe`. → audio guidance (mutable) + haptics + per-event sound effects.
- **Loading/error/completion states** — `LoadingIndicator`, `Loading.cannotLoadProgram.{changingVersion,newVersion}`, `No Internet Connection` modal + "Try again"/"Please try again later"/"Try again in a moment", `unable to use sensors for your entire session` (CV-sensor fallback), completion copy "Great work! You completed…", "Congratulations on taking a step", "Keep it up!".

**Server-dependent [V ops / U behavior]:**
- **Content** (exercise videos, images, articles) via **Contentful CMS** (`Contentful`, `images/videos/assets.ctfassets.net`). [V — new finding]
- Care plans, playlists, programme selection, personalization, scoring (HingeScore), eligibility, messaging/video, achievements/incentives fulfillment — via BFF ([47],[48],[56]). Behavior [U].

## 2. Questionnaire structures (actual item keys) [V]
- **Exercise difficulty rating:** `exerciseRatingCard.options.{tooEasy, tooHard}`.
- **Pelvic/bowel PRO:** `crad.items.{loseGas, loseStoolFormed, loseStoolLoose, notEmptyBowelMove, painStool, strongUrgencyBowel, bowelThroughRectum}` → appears to be the validated **CRAD (Colorectal-Anal Distress Inventory)**. [I instrument id]
- **Balance/falls:** `fallsReport.items.{fallen, fear}`.
- **Enso efficacy:** `ensoEfficacy.options.{noChange, muchImproved, veryMuchImproved}`; Enso education `basics.items.{whatIsEnso, howItWorks, waveform, tensDifference, safety, results, painTreatment}`.
- **Surgery likelihood:** `…Likelihood.items.surgeryChanceNextYear`.
- Onboarding: `acute.instantOnboarding.welcome`; `balanceAssessment.challenges.fiveStage`; `preparingForSurgery.title` (perisurgical journey).

## 3. Exercise metadata / starting positions (copy) [V]
Instructional starting-position cues reveal exercise setup: "resting flat on the floor", "resting on hips", "resting on the top of the chair", "resting on a table in front of body", "resting on the floor with left/right ankle bent", "resting flat on the floor and hands behind the head", "lying on your [back/side]", "resting on the floor and a resistance band". → supine, seated-chair, table-supported, ankle-bent, resistance-band exercises.

## 4. UI component / nav hierarchy (additional)
`cvGuidance{Summary,Modules,Video,PostPlaylist}Screen`, `achievements.achievement.{reps,activity,three}`, `inAppKitOrdering.kitOrderForm`, `ensoGelPadRequestForm.options`, `RecordingPermission.descriptions` (camera/audio permission copy).

## 5. What still cannot be resolved offline (→ server/authorized access)
- Exact questionnaire wording/scoring/branching; plan/progression/scoring logic; programme content; per-programme journeys; real rendered member screens; Contentful-served content. All **[U]** — require **authorized access** ([63]) or remain unknown.

## Bottom line
The **on-device behaviors** (rep/rest/angle logic, session timers, audio/haptic, error/loading/completion states) are now well-characterized from local evidence. The **server-driven content + decisions** remain [U]. This is the offline ceiling; further behavioral parity needs authorized access ([63],[64]).
