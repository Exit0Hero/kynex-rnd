# SCREEN_INVENTORY.md — Hinge Health Android

Navigation is **React Navigation** (`MainStack`, `LoginStack`, `BottomTab`, `*Navigator` literals). Tags: **[V-R]** reached/observed on device, **[V-S]** name present in bytecode (not reached), **[U]** gated/undetermined.

## Reached on device (pre-authentication only) **[V-R]**
Observed via logcat UI events (Datadog screen tracking, IME focus) during authorized use:
1. **Login screen** (`LoginStack`) — entry; Auth0-backed sign-in. Observed at 16:54.
2. **Registration form** — rendered inside an in-app WebView (`RNCWebView`), one window / 14 views; collects first name, last name, DOB, ZIP. Observed at 16:55.
3. **Phone verification modal** — `verifyMobileNumberModal` (OTP). Referenced in the sign-in path.

No member content was reached: registration returns "couldn't find a match" and sign-in requires a verifiable member phone number. Both are **server-side gates**, not navigated past. See [API_ARCHITECTURE.md](API_ARCHITECTURE.md).

## Referenced but NOT reached (behind member auth) **[V-S]**
Screen/route names present in the bundle — their existence is verified, their behavior is not:

| Area | Screens/modals (literals) |
|---|---|
| Home / shell | `HomeScreen`, `MainStack`, `BottomTab`, `MoreModal`, `MoreBottomSheet` |
| Exercise Therapy | `SummaryScreen`, `EtCheckinDifficultyScoreScreen`, `TreatmentSummaryErrorModal`, `PelvicTrainerExercise*` |
| Enso device | `EnsoHomeScreen`, `DisconnectChargerWarningBottomSheet`, `DeviceErrorBottomSheet`, `SessionNotReadyModal` |
| Scheduling | `HingeSchedulingCancellationModal`, `VideoScreen` |
| Orders / incentives | `OrderModal`, `InAppOrderKitResistanceBandModal`, `IncentiveInterstitialScreen`, `ReferralIncentiveBottomSheet`, `AchievementScreen` |
| Consent / account | `ConsentModal`, `ScreenLockModal` (biometric), `PreferenceModal`, `CancelModal` |
| Errors | `ErrorScreen`, `ErrorModal`, `NotAvailableModal`, `InPlayStoreModal` |

(Some raw matches such as `FAILEDebugScreen`/`IDebugScreen` are string-table concatenation artifacts, not real routes, and are excluded.)

## Deep links **[V]**
- Scheme `hingehealth://` and `https://open.hingehealth.com/*` route into `MainActivity` (verified app links). Examples in bundle: `open.hingehealth.com/my-care`, `/library/articles/*`.

## Note
Screen *names* prove a screen exists in the build; they do not prove reachability from your account or reveal content. Reaching gated screens would require a verified member login, which is out of scope and was not attempted. See [INVESTIGATION_LIMITATIONS.md](INVESTIGATION_LIMITATIONS.md).
