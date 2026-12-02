# FEATURE_ANALYSIS.md — Hinge Health Android

Feature subsystems identified from Hermes bytecode strings and native libraries. Tags: **[V]** literals/libs present, **[I]** inferred role, **[U]** undetermined (behind auth, not observable statically).

## Exercise Therapy (ET)
- Literals: `ExerciseTherapy` (×30), `startTraining` (×10), `startTreatmentOptions`, `WhyTheseExercises`, `BonusEtSession`, `EtHeaderTitle`. **[V]**
- **[I]** Guided exercise/physical-therapy sessions with playlists of movement videos. FFmpeg libs (`libavcodec/avformat/avfilter.so`) + `libexpo-av.so` decode and play exercise video content.

## Computer-vision movement guidance (camera)
- Literals: `CvGuidance` (×22), `repCount` (×3), `isCvEligible`, `isCvGuidanceEligible`, `CIPhotoEffect`, `getIsSensorfulEligible`, `isSensorfulEligible`. **[V]**
- Native: `libexpo-gl.so`, `libnative-filters.so`, `libimagepipeline.so`; `CAMERA` + `RECORD_AUDIO` permissions declared. **[V]**
- **[I]** On-device, camera-based motion/pose tracking that counts repetitions and gives form feedback ("sensorful" = sensor/CV-guided mode vs a "sensorless" mode seen in strings). Pose/CV runs client-side (GL + image pipeline); no cloud-vision host observed. **[U]** exact model/algorithm — not recoverable from bytecode strings.

## Enso wearable device (Bluetooth TENS)
- Literals: `EnsoDevice` (×21), `EnsoConnection`, `EnsoPermissions`, `nextEligibleDate`, `GelPadEligibilityCard`, `EnsoEndSessionSummary`, `EnsoClaimButton`. **[V]**
- Permissions: `BLUETOOTH_CONNECT`, `BLUETOOTH_SCAN`, `FOREGROUND_SERVICE_CONNECTED_DEVICE`. **[V]**
- **[I]** Pairs with Hinge Health's "Enso" electrical-nerve-stimulation device over BLE; tracks sessions and gel-pad (electrode) reorders. `nextEligibleDate` gates session frequency.

## Coaching & telehealth
- Literals: `videoVisit` (×33), `scheduleVideoVisit`, `scheduleVideoCall`, `bookVisit`, `coach_schedule`, `clinicalSupport`, `CallEligibleProviders`. **[V]**
- **[I]** In-app booking and video visits with coaches/clinicians, backed by `my.hingehealth.com/bookings`. Video uses the same AV/FFmpeg stack.

## Care plans & progress
- Literals: `CarePlan` (×15), `CarePlansQuery`, `AcuteUserPathwayCarePlans`, `UserPathwaySensor…`, `progress`-related UI strings, `UserIncentiveInputType`, `YogaMatIncentive`. **[V]**
- **[I]** Personalized care pathways (acute vs chronic), progress tracking, and incentive programs (yoga mat, gel pad) tied to adherence.

## Community
- `linksv2.hingehealth.com/api/v2/moderation/*`, `discourse.hingehealth.com`. **[V]** — a moderated community/forum (Discourse-backed). **[I]**

## Account / onboarding
- `instantOnboarding`, `FirstConnectionComplete`, `registration`, `verifyMobileNumber`, insurance-eligibility flow. **[V]** See [API_ARCHITECTURE.md](API_ARCHITECTURE.md) for the eligibility/phone gates.

## Local data models **[I]**
- `libreact-native-quick-sqlite.so` indicates a local SQLite store (offline cache of care plan, sessions, ET progress). `libconceal.so` (Facebook Conceal) indicates encrypted-at-rest local values. Exact schema **[U]** — not readable without a logged-in session and DB access, which were not performed.

## What is NOT determinable statically **[U]**
Server-side matching logic, scoring, the CV model, and any content gated behind a verified member account. Reconstructing these would require authenticated, authorized runtime access, which is out of scope. See [INVESTIGATION_LIMITATIONS.md](INVESTIGATION_LIMITATIONS.md).
