# 03 — Feature Architecture (scope areas 3–12)

Symbol families are **[V]** (present in build); roles/behaviors are **[I]**; gated internals are **[U]**.

## 3. Onboarding & initial assessments
- **[V]** `instantOnboarding`, `acuteInstantOnboarding(ClinicalSupport|SelfStart|LevelSelection)`, `assessmentIntro`, `balanceAssessment`, `healthSurvey`, `baseline`, `incompleteSurvey`/`completedSurvey`.
- **[I]** A guided onboarding that branches by pathway (acute vs chronic) and self-start vs clinical-support; collects a baseline via surveys and a balance/movement assessment; supports a difficulty/level selection. Surveys have completion state (resume incomplete).
- **[U]** Exact questions, scoring, and branching rules.

## 4. Exercise therapy & rehabilitation
- **[V]** `ExerciseTherapy` (prevalent), `startTraining`, `playlist`/`playlists` (168), `BonusEtSession`, `WhyTheseExercises`, `EtCheckinDifficultyScoreScreen`, `TreatmentSummary*`, `PelvicTrainerExercise*`.
- **[I]** Sessions are ordered **playlists** of exercise videos (FFmpeg/expo-av, E5); post-session check-in captures a difficulty score; specialized programs exist (e.g. pelvic). Video content served from `cdn.hingehealth.com`.
- **[U]** Exercise catalog, per-exercise parameters, prescription logic.

## 5. Camera-based pose estimation & movement analysis
- **[V]** `CvGuidance` (prevalent), `isCvEligible`/`isCvGuidanceEligible`, `sensorful`/`sensorless`, `CIPhotoEffect`; native `react-native-wrnch` (wrnch pose), `libexpo-gl`, `libnative-filters`, `libimagepipeline`; `CAMERA`+`RECORD_AUDIO` perms.
- **[I]** On-device camera pose tracking ("sensorful"=CV-guided vs "sensorless" mode) using the **wrnch** engine; runs client-side (GL + image pipeline); eligibility-gated per user/exercise.
- **[U]** The pose model, thresholds, and form-scoring math. (wrnch is proprietary and now defunct — not reusable.)

## 6. Repetition counting & exercise feedback
- **[V]** `repCount`, `RangeOfMotionButton`, difficulty check-in, `WhyTheseExercises`.
- **[I]** Reps counted from the pose stream; range-of-motion captured; real-time/again post-set feedback.
- **[U]** Rep-detection algorithm, ROM thresholds, feedback copy.

## 7. Personalized recommendations & progression
- **[V]** `UserPathway*`, `CarePlan`/`CarePlansQuery`, `AcuteUserPathwayCarePlans`, level selection, `nextEligibleDate`.
- **[I]** A per-user **care plan / pathway** drives which exercises are recommended and how difficulty progresses over time; session cadence is gated (`nextEligibleDate`).
- **[U]** Recommendation/progression algorithm (server-side).

## 8. Pain, mobility & recovery tracking
- **[V]** `PainScoreSlider`, `mobility`, `symptoms`, `recovery`, `beyondRecovery`, `rangeOfMotion`.
- **[I]** Users log pain (slider), symptoms, and mobility over time; "beyond recovery" suggests a maintenance phase after a program.
- **[U]** Metric definitions, charts, clinical thresholds.

## 9. Coaching, communication & video consultations
- **[V]** `coach`, `message`/`messaging` (152), **`stream-chat-react-native`** (74), `appointment`, `scheduleAppointment`/`confirmAppointment`, `scheduleVideoVisit`, `CallEligibleProviders`, `my.hingehealth.com/bookings`.
- **[I]** In-app **coach chat powered by Stream (GetStream.io)**; appointment booking and **video visits** with coaches/clinicians; provider-eligibility checks.
- **[U]** Clinical messaging workflows, provider matching, video provider.

## 10. Educational content & engagement
- **[V]** `content` (196), `library` (74), `article` (51), `module`, `open.hingehealth.com/library/articles/*`; community via `linksv2…/moderation` + `discourse.hingehealth.com`.
- **[I]** A content **library** of articles/modules (CMS-backed, CDN-served) plus a moderated **Discourse community**.
- **[U]** Content taxonomy, personalization of content.

## 11. Bluetooth & connected hardware
- **[V]** `EnsoDevice`/`EnsoConnection`/`EnsoPermissions`, `GelPadEligibilityCard`, `DisconnectChargerWarningBottomSheet`, `DeviceErrorBottomSheet`, `nextEligibleDate`; `BLUETOOTH_CONNECT`/`BLUETOOTH_SCAN`, `FOREGROUND_SERVICE_CONNECTED_DEVICE`.
- **[I]** Pairs with Hinge Health's **Enso** wearable TENS device over BLE; manages sessions, charger/connection warnings, and gel-pad (electrode) reorders; session frequency gated by `nextEligibleDate`.
- **[U]** BLE GATT profile, session protocol. (Enso is proprietary hardware.)

## 12. Notifications, reminders, achievements, incentives
- **[V]** `notification` (166), `reminder`/`reminders`, `achievement` (72), `streak`/`weeklyGoalStreaks` (46), `incentive` (86), `YogaMatIncentive`, `IncentiveInterstitialScreen`, `ReferralIncentiveBottomSheet`; Iterable (push/in-app), Notifee (local), FCM.
- **[I]** Scheduled exercise reminders (local via Notifee + remote via Iterable/FCM), weekly-goal **streaks**, **achievements**, and **incentive** programs (e.g. yoga mat, gel pads, referrals) tied to adherence.
- **[U]** Incentive rules/eligibility, reward fulfillment.

Backend/data in [04-backend-data-storage.md](04-backend-data-storage.md); a11y/perf/UX in [05-accessibility-perf-ux.md](05-accessibility-perf-ux.md).
