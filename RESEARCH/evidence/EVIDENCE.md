# Evidence references (reproducible)

All evidence is read-only. Bytecode string counts are indicative (Hermes concatenates adjacent literals), so counts show *prevalence*, not exact symbol counts.

## Primary artifacts
| ID | Artifact | How obtained |
|---|---|---|
| E1 | Device: vivo I2304, Android 16 (SDK 36) | `adb devices -l`, `getprop` |
| E2 | Package `com.hingehealth.phoenix` v1.165.0, minSdk28/target34 | `adb shell dumpsys package` |
| E3 | `base.apk` 73.9 MB, sha256 `943e848c1ddd36e9b614ea60267b6785dd2508f310ce9047f34871d812bde702` | `adb pull`; `rea inspect-artifact` |
| E4 | Hermes bytecode `assets/index.android.bundle` (v96, 18.7 MB) | `unzip`; string mining with `grep -aoE` |
| E5 | Native libs (73 `.so`, arm64-v8a) | `unzip -l base.apk 'lib/arm64-v8a/*'` |
| E6 | Expo config: SDK 51.0.0 | `assets/app.config` |
| E7 | Logcat (process-scoped, buffer not cleared) | `adb logcat --pid=<pid>` during authorized use |
| E8 | Public help/marketing pages | web search (hingehealth.com, help.hingehealth.com) |

## Confirmed hosts [V] (string literals in E4)
`phoenix-bff.hingehealth.com` (GraphQL BFF), `xmlogin.hingehealth.com` (Auth0), `open.hingehealth.com`, `my.hingehealth.com/bookings`, `linksv2.hingehealth.com/api/v2/moderation`, `discourse.hingehealth.com`, `cdn.hingehealth.com`; `.dev`/`.io` staging variants.

## Confirmed libraries [V] (E5 + E4 fingerprints)
React Native (Fabric), Hermes, Expo SDK 51, Apollo Client (GraphQL), OkHttp, Auth0, react-native-vision-camera path + **wrnch** pose (`react-native-wrnch`), FFmpeg (libav*), expo-av/gl, quick-sqlite, Facebook Conceal, **Stream Chat** (`stream-chat-react-native`), **Split.io** (feature flags), Datadog RUM, Sentry, Instabug, Iterable, Mixpanel, Amplitude, Segment, Firebase/FCM, CodePush.

## Key symbol families observed [V] (E4) — names only, not logic
- Auth/eligibility: `UserInsuranceEligibilityQuery(Started/Succeeded/Failed)`, `shouldRunInsuranceEligibilityCheck`, `getUserEligibleForInsuranceCoverage`, `UserPhoneVerificationEligibleQuery`, `postBffValidateOtp`, `verifyMobileNumberModal`, `registrationError`.
- Onboarding/assessment: `instantOnboarding`, `assessment`, `survey`, `baseline`, `balanceAssessment`, `assessmentIntro`, `acuteInstantOnboarding(ClinicalSupport/SelfStart/LevelSelection)`, `incompleteSurvey`, `completedSurvey`, `healthSurvey`.
- ET/CV: `ExerciseTherapy`, `startTraining`, `playlist`, `repCount`, `CvGuidance`, `isCvEligible`, `sensorful`/`sensorless`, `RangeOfMotionButton`, `PainScoreSlider`, `WhyTheseExercises`, `BonusEtSession`.
- Device: `EnsoDevice`, `EnsoConnection`, `EnsoPermissions`, `GelPadEligibilityCard`, `nextEligibleDate`, `DisconnectChargerWarning`, `DeviceErrorBottomSheet`.
- Coaching/comms: `coach`, `message`/`messaging`, `stream-chat`, `appointment`, `scheduleVideoVisit`, `CallEligibleProviders`.
- Tracking: `mobility`, `symptoms`, `recovery`, `beyondRecovery`, `painScore`, `rangeOfMotion`.
- Engagement: `notification`, `reminder`, `achievement`, `streak`, `weeklyGoalStreaks`, `incentive`, `YogaMatIncentive`.
- Storage/offline: `sqlite`, `async`(storage), `cache`, `queue`, `offline`, `persist`, `sync`.
- Accessibility: `accessibilityLabel/Role/Hint/State`, `a11y`, `ScreenReader`, `AllowFontScaling`.

## Reproduce
```
adb pull $(adb shell pm path com.hingehealth.phoenix | sed s/package://) base.apk
unzip -o base.apk assets/index.android.bundle -d extracted
grep -aoE '<pattern>' extracted/assets/index.android.bundle | sort | uniq -c | sort -rn
rea inspect-artifact /abs/path/base.apk --json
```
