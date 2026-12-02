# 01 — Screens & Navigation Architecture

Navigation library: **React Navigation** — `MainStack`, `LoginStack`, `BottomTab`, `*Navigator`, `*Stack` literals. **[V]** (names) / **[I]** (structure).

## Navigation structure [I from stack/tab names]
```
RootNavigator
├─ LoginStack            (pre-auth: login, phone verify, registration)
└─ MainStack (post-auth)
   └─ BottomTab
      ├─ Home            HomeScreen
      ├─ Exercise/ET     SummaryScreen, EtCheckin*, playlists
      ├─ Enso device     EnsoHomeScreen
      ├─ Coach/Messages  stream-chat screens
      └─ More            MoreModal / MoreBottomSheet
```

## Reached on device (pre-auth only) [V]
1. **Login** (Auth0) — observed via Datadog screen name + IME focus (logcat E7).
2. **Registration form** — rendered in an in-app `RNCWebView` (1 window / 14 views); collects first name, last name, DOB, ZIP.
3. **Phone verification modal** — `verifyMobileNumberModal` (OTP).

No post-auth screen was reached (membership gate). See [02-auth-eligibility.md](02-auth-eligibility.md).

## Screens referenced in the build but not reached [V name] / [U behavior]
Home/shell: `HomeScreen`, `MoreModal`, `MoreBottomSheet`.
ET: `SummaryScreen`, `EtCheckinDifficultyScoreScreen`, `TreatmentSummaryErrorModal`, `PelvicTrainerExercise*`.
Enso: `EnsoHomeScreen`, `DisconnectChargerWarningBottomSheet`, `DeviceErrorBottomSheet`, `SessionNotReadyModal`.
Assessment: `assessmentIntro`, `balanceAssessment`, `healthSurvey`.
Scheduling/coach: `scheduleAppointment`, `confirmAppointment`, `VideoScreen`, Stream chat screens.
Orders/incentives: `OrderModal`, `InAppOrderKitResistanceBandModal`, `IncentiveInterstitialScreen`, `ReferralIncentiveBottomSheet`, `AchievementScreen`.
Account/consent: `ConsentModal`, `ScreenLockModal` (biometric), `PreferenceModal`.
Errors: `ErrorScreen`, `ErrorModal`, `NotAvailableModal`, `InPlayStoreModal`.

## Deep links [V]
Scheme `hingehealth://` + verified app links `https://open.hingehealth.com/*` (e.g. `/my-care`, `/library/articles/*`) route into `MainActivity`.

## Classification summary
- **[V]** navigation library, pre-auth screens reached, screen *names* in build, deep-link scheme.
- **[I]** tab/stack hierarchy (from naming), which screen belongs to which tab.
- **[U]** actual layouts, content, transitions, and conditional routing of all post-auth screens (gated behind membership; not observed).
