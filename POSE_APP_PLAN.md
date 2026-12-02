# Camera-Based Exercise-Tracking App — Implementation Plan & Architecture

**Written for:** you (and whoever later builds this), as the engineering plan for a **new, original app** — not for integration into any existing project yet.

**Status of everything below:** `PLANNED`. No feature here is implemented, simulated, or verified yet — per your decision to plan first and build the app later. When build starts, each item moves to `IMPLEMENTED` / `SIMULATED` / `UNVERIFIED` with evidence.

**Hard boundaries (carried from the investigation):** original code only; no Hinge Health proprietary code, assets, or bytecode reuse; no private/undocumented Hinge APIs; no membership/eligibility bypass. We reuse only *concepts* (camera pose tracking, rep counting) that are industry-standard and implementable from public CV libraries and our own algorithms.

---

## 1. What the six investigation docs tell us (and what carries over)
From [FEATURE_ANALYSIS.md](FEATURE_ANALYSIS.md) / [DEPENDENCIES.md](DEPENDENCIES.md):
- Hinge's movement guidance is **camera CV + the wrnch pose SDK**, with **rep counting** (`repCount`) and a sensor/sensorless split. wrnch is a **proprietary, now-defunct** SDK — **not** an option for us. We replace it with a maintained, publicly available pose engine.
- Their stack is **React Native + Expo (Fabric/Hermes)**, video via FFmpeg/expo-av, local **SQLite** + encrypted storage, analytics via Datadog/Sentry.
- **Takeaway for us:** the RN + Expo + on-device-pose + local-SQLite shape is sound and reproducible with open tech. We will not copy their screens, flows, or logic — only build equivalent *capabilities*.

**Recreatable with public tech (priority order you set):**
| Capability | Feasible with public tech? | Engine |
|---|---|---|
| Human pose estimation | Yes | MediaPipe Pose Landmarker (on-device) |
| Movement detection | Yes (our algorithm) | derived from landmark streams |
| Repetition counting | Yes (our algorithm) | joint-angle state machine |
| Exercise guidance / form feedback | Yes (our algorithm) | angle/ROM thresholds per exercise |
| Progress tracking | Yes | local SQLite + charts |
| *Insurance eligibility / member auth* | **Out of scope** | not a fitness feature; never recreate their gate |

---

## 2. Technology decision

### 2.1 App framework — **bare React Native (New Architecture)** or **Expo with a Dev Client**
Real-time camera frame processing needs native frame processors. Plain Expo Go **cannot** host these. Two viable paths:
- **Recommended:** React Native (latest, New Arch enabled) + **react-native-vision-camera v4** frame processors + **react-native-worklets-core**.
- **Alternative:** Expo + **custom dev client** (`expo-dev-client`) with a config plugin (e.g. `expo-vision-camera-v4-mediapipe`). Keeps Expo ergonomics; still compiles native code.

### 2.2 Pose engine — **MediaPipe Pose Landmarker** (primary)
- Google's maintained on-device task (`com.google.mediapipe:tasks-vision`), 33 landmarks, image/video/**live-stream** modes, 2D + 3D world coords, optional segmentation. Runs locally; no network, no account. ([Android guide](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/android))
- Model tiers: `pose_landmarker_lite` → `full` → `heavy` (accuracy/latency trade-off, swappable).

### 2.3 RN binding — pick at build time; verify freshness first
No official Google RN binding exists; these are community packages. **Verify last-release date, VisionCamera v4/v5 support, and New-Arch support before committing** — adoption is thin and churns:
| Package | Notes | Caution |
|---|---|---|
| [`expo-vision-camera-v4-mediapipe`](https://github.com/CarlosEduFF/expo-vision-camera-v4-mediapipe) | Expo config plugin, `enablePose`, 33 landmarks; freshest in my search (~v1.4.0) | Pinned to VisionCamera v4 |
| [`react-native-mediapipe-posedetection`](https://github.com/EndLess728/react-native-mediapipe-posedetection) | BlazePose 33 landmarks, GPU, world coords; New-Arch only, VisionCamera ^4 + worklets-core | Verify commit recency |
| [`cdiddy77/react-native-mediapipe`](https://cdiddy77.github.io/react-native-mediapipe/docs/api_pages/pose-landmark-detection/) | `usePoseDetection` hook + frame processor | Verify recency |

**Fallback engine:** **ML Kit Pose Detection** (33 landmarks, base vs accurate SDK, auto HW accel; [Android docs](https://developers.google.com/ml-kit/vision/pose-detection/android)) — turnkey but less control. Keep as plan B if the MediaPipe RN binding proves unmaintained.

**Isolation principle:** all pose access goes behind our own `PoseProvider` interface (§4), so the concrete library/engine can be swapped without touching feature code.

---

## 3. Android compatibility notes
- VisionCamera v4 frame processors require **react-native-worklets-core** and **New Architecture**.
- MediaPipe `tasks-vision` ships native `.so` (arm64-v8a, armeabi-v7a, x86_64). Target **minSdk 24+**; GPU delegate needs a capable device — always implement **CPU fallback**.
- Camera permission via `expo-camera`/VisionCamera; request at runtime; handle denial.
- Model files (`.task`) bundled as assets (a few MB) or downloaded on first run and cached locally.
- Test matrix: one arm64 physical device (primary), plus an older/low-end device to validate CPU fallback and frame-rate.

---

## 4. Module architecture (greenfield)
```
app/
  features/
    pose/
      PoseProvider.ts        # interface: start(), stop(), onLandmarks(cb)   [engine-agnostic]
      MediaPipePoseProvider  # concrete impl over the chosen RN binding
      types.ts               # Landmark {x,y,z,visibility}, PoseFrame {ts, landmarks[]}
    reps/
      jointAngles.ts         # pure fns: angle(a,b,c) from 3 landmarks
      RepCounter.ts          # finite-state machine (pure, testable)
      exercises/             # per-exercise config (angle joints, thresholds, ROM)
    guidance/
      FormRules.ts           # pure rules -> feedback messages ("straighten back")
    progress/
      db.ts                  # SQLite (op-sqlite / expo-sqlite): sessions, sets, reps
      ProgressRepo.ts        # queries + aggregates
  ui/
    CameraScreen             # camera + overlay skeleton (consumes PoseProvider)
    SessionSummaryScreen     # per-session results
    ProgressScreen           # charts over time
```
**Data flow:** Camera frame → frame processor → `PoseProvider` emits `PoseFrame` → `RepCounter` + `FormRules` (pure, on JS/worklet) → UI overlay + `ProgressRepo` persistence.

**Key design choice:** the counting/guidance logic is **pure functions over landmark arrays**, fully decoupled from the camera and the engine. That makes it unit-testable with synthetic data and keeps the proprietary-free boundary clean.

---

## 5. Original algorithms (our own, no proprietary code)

### 5.1 Joint angle
`angle(A,B,C)` = angle at vertex B between vectors B→A and B→C, via `atan2` cross/dot. Pure, deterministic.

### 5.2 Rep counting — joint-angle finite-state machine
Per exercise, define a primary angle (e.g. knee for squats, elbow for curls) and two thresholds:
- States: `UP` → `DESCENDING` → `DOWN` → `ASCENDING` → `UP` (one full cycle = 1 rep).
- Transition on crossing `downEnter`/`upEnter` thresholds, with **hysteresis** (separate enter/exit thresholds) to reject jitter, plus a **min dwell time** and **landmark-visibility gate** (ignore frames where key joints have low confidence).
- Count a rep only on a complete `DOWN`→`UP` cycle with sufficient ROM.

### 5.3 Movement detection
Idle vs active via windowed variance of key-joint positions; gate rep counting so noise at rest doesn't count.

### 5.4 Form guidance
Per-exercise rules on secondary angles/alignment (e.g. back angle, knee-over-toe), each emitting a short corrective message when a threshold is exceeded for N consecutive frames. All thresholds are our own, tunable config — not derived from any Hinge data.

---

## 6. Data model (local, private)
`exercise(id, name, primary_joint, down_enter, up_enter, min_rom)` · `session(id, exercise_id, started_at, ended_at)` · `rep(id, session_id, index, rom, duration_ms, form_flags)` · `daily_progress` view (count, total ROM, streak). Local-only by default; no PII; no network sync in v1.

---

## 7. Test strategy
- **Unit (highest value):** `jointAngles` and `RepCounter` against **synthetic landmark fixtures** — scripted sequences simulating N clean reps, jittery reps, partial-ROM reps, occlusions. Assert exact rep counts and state transitions. Deterministic, no device needed. (Jest.)
- **Fixture capture:** record real landmark streams once on-device, save as JSON, replay in tests as regression fixtures.
- **Component:** `FormRules` message outputs for crafted poses.
- **Integration (device/dev-client):** camera → overlay renders; permission-denied path; CPU-fallback path.
- **CI pipeline:** `tsc --noEmit`, ESLint, Jest on every push (GitHub Actions). Native build (`./gradlew assembleDebug` / EAS build) as a separate job — pose accuracy is validated manually on-device, not in CI.

---

## 8. Phased roadmap (one feature at a time, each shippable)
1. **Scaffold + camera + pose overlay** — prove `PoseProvider` emits landmarks and the skeleton renders. (`IMPLEMENTED` gate: landmarks visible on device.)
2. **Rep counting** — one exercise (squat or curl), pure FSM + unit tests green.
3. **Movement detection** gate — reject rest-state noise.
4. **Form guidance** — 2–3 rules for that exercise.
5. **Progress tracking** — SQLite persistence + a simple progress chart.
6. **Second/third exercise** — validate the per-exercise config generalizes.
Each phase: feature behind its module boundary, existing phases untouched, tests added before merge.

---

## 9. How to test on a real Android device
1. Enable Developer Options + USB debugging; `adb devices -l` shows it authorized (we already have ADB installed).
2. Build & install the dev client / debug APK: `npx expo run:android` (dev client) or `./gradlew installDebug`.
3. Launch, grant camera permission, run the exercise in frame.
4. **Verify pose:** skeleton tracks limbs with low latency (target ≥15–20 fps on a mid device).
5. **Verify reps:** perform a known count (e.g. 10 slow, 5 fast, 2 partial) → on-screen count matches full reps and ignores partials.
6. **Capture logs read-only:** `adb logcat --pid $(adb shell pidof <pkg>)` for frame-rate/errors (same method as the Hinge Phase-4 capture).
7. **CPU fallback:** repeat on a device without GPU delegate; confirm it still runs.
8. Record a short screen capture (`adb shell screenrecord`) per phase as evidence for the implementation report.

---

## 10. Implementation report (to be filled during build)
A living table, one row per feature, columns: **Feature · Status (IMPLEMENTED/SIMULATED/UNVERIFIED) · Engine/lib + version · Tests (file + pass/fail) · Device verified (model, fps) · Evidence (log/screencap) · Notes**. Nothing is marked done without on-device evidence.

---
### Open items to resolve when build starts
- Confirm the new app's identity/scope and repo location.
- Lock the RN binding after checking its **last release date** and VisionCamera-version support (§2.3).
- Decide bare RN vs Expo dev client (§2.1) based on your tooling preference.

---

# Phase 1 — Implementation Status (updated after build)

**Project created:** `C:\Users\lenovo\posefit-mobile` (greenfield, separate from EcoSort and from EdgeVitals — EdgeVitals was found on disk but left untouched, as it was not named the target).
**Stack as built:** Expo SDK 58.1 · React Native 0.88.1 · React 19.3 · TypeScript 6.0 · New Architecture enabled.
**Engine:** `react-native-mediapipe-posedetection@0.4.0` (MediaPipe Pose Landmarker) behind an engine-agnostic adapter; `react-native-vision-camera@4.7.3`; `react-native-worklets-core@1.6.3`; overlay via `react-native-svg@15.16.0`.

## Checks that actually ran in this environment (real results)
| Check | Command | Result |
|---|---|---|
| Unit tests | `npm test` (jest) | **16/16 passed**, 4 suites |
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | **0 errors** |
| Lint | `npm run lint` (eslint flat, eslint-config-expo) | **0 problems** |
| Expo config/plugin resolution | `expo config --type public` | **OK** — vision-camera + mediapipe plugins apply, camera permission + newArch present |

## Status per Phase-1 requirement
| # | Requirement | Status | Evidence / note |
|---|---|---|---|
| 1 | Identify repo | **DONE** | greenfield `posefit-mobile` created |
| 2 | Expo dev build + RN + TS | **DONE (JS)** | scaffolded, TS strict, `expo-dev-client` + `eas.json` dev profile |
| 3 | Verify MediaPipe binding before choosing | **DONE** | npm recency + both READMEs reviewed; chose pose-dedicated binding; real API wired |
| 4 | Camera permission + live preview | **IMPLEMENTED, UNVERIFIED on device** | `CameraScreen` permission flow + `MediapipeCamera`; cannot run preview without a device build |
| 5 | On-device pose detection | **IMPLEMENTED, UNVERIFIED on device** | `usePoseProvider` wraps real `usePoseDetection` (no mocks); needs model asset + build |
| 6 | Real-time skeleton overlay | **IMPLEMENTED, UNVERIFIED on device** | `SkeletonOverlay` (SVG) from live landmarks; overlay math unit-tested |
| 7 | Status / confidence / FPS | **IMPLEMENTED; logic VERIFIED by tests** | `StatusHud` + `FpsMeter` + `deriveStatus` (16 tests); on-screen render UNVERIFIED |
| 8 | Error / permission / background / recovery | **IMPLEMENTED, UNVERIFIED on device** | permission-denied + no-device + AppState unmount/remount + pose `onError` banner |
| 9 | Tests + TS validation + Android workflow | **DONE for tests/TS/lint; workflow ADDED** | `.github/workflows/android.yml`; EAS build job present but gated on `EXPO_TOKEN` |
| 10 | Run available tests, report real results | **DONE** | table above — all green |

## Outstanding issues / risks (not resolved)
1. **BLOCKED — native build not runnable here.** This environment has **no JDK and no Android SDK** (`java` missing, `ANDROID_HOME` unset). No dev client was compiled and nothing ran on a device. Everything marked *UNVERIFIED on device* above stays that way until built on a machine with Android tooling or via EAS cloud.
2. **Compatibility risk — VisionCamera v4 vs RN 0.88.** The pose binding requires VisionCamera **^4** (installed 4.7.3); the latest VisionCamera is v5. Neither binding README confirms RN 0.88 / SDK 58 support. **The native build may fail to compile** — this must be validated first; if it fails, fall back to ML Kit (§2.2) or an older Expo SDK.
3. **Model asset not bundled.** `assets/models/pose_landmarker_lite.task` is intentionally absent (binary). Pose init will fail at runtime until it is added (see that folder's README).
4. **Wrapper limits.** `MediapipeCamera` does not expose an `isActive` or camera-`onError` prop; backgrounding is handled by unmounting the camera, and camera-hardware errors surface only via the pose `onError`. Front camera is assumed.

## Real-device verification requirements (must be done before any of #4–#8 can be marked VERIFIED)
1. On a machine with Android Studio + JDK 17: add the model file, then `npx expo run:android` (or `eas build --profile development --platform android`).
2. Install the dev client on a physical arm64 device (USB debugging on; `adb devices -l` authorized).
3. Grant camera permission; confirm the live preview renders.
4. Stand in frame; confirm the skeleton tracks limbs and the HUD shows `DETECTED`, a plausible confidence %, and FPS ≥ ~15.
5. Background the app and return; confirm the camera releases and recovers.
6. Capture evidence read-only: `adb logcat --pid $(adb shell pidof <pkg>)` and `adb shell screenrecord`.
7. Repeat on a device without a GPU delegate to confirm the CPU fallback path.

---

# U12 — Native Android Build Viability (verification, 2026-12-01)

Feasibility investigation only (not authorization for product development). Classifications: **VERIFIED / FAILED / NOT TESTED**.

## Environment
- Local Android toolchain: **absent** — no `java`/JDK, no `ANDROID_HOME`, no SDK dir.
- EAS: **unavailable** — no `EXPO_TOKEN`, not logged in, CLI not installed.

## Results
| Check | Command | Result |
|---|---|---|
| Dependency/config health | `expo-doctor` | **VERIFIED** — 20/20 after fix |
| Version alignment vs SDK 58 | `expo install --check` | **VERIFIED** — "Dependencies are up to date" |
| app.json schema | `expo-doctor` | **FIXED** — removed `newArchEnabled` (not an allowed key in SDK 58; New Arch is default-on). Minimal 1-line change |
| Native project generation + plugins | `expo prebuild -p android` | **VERIFIED** — exit 0; vision-camera + mediapipe + dev-client plugins applied |
| New Architecture + Hermes | generated `android/gradle.properties` | **VERIFIED** — `newArchEnabled=true`, `hermesEnabled=true` |
| Model sourced/bundled/integrity | plugin copy + sha256 | **VERIFIED** — bundled to `android/app/src/main/assets/pose_landmarker_lite.task`, 5,777,746 B, sha256 `59929e1d…0d574a` (matches recorded) |
| TypeScript | `tsc --noEmit` | **VERIFIED** — 0 errors |
| ESLint | `eslint .` | **VERIFIED** — 0 problems |
| Jest | `jest` | **VERIFIED** — 16/16 |
| **Native gradle compile → APK** | `gradlew assembleDebug` / EAS | **NOT TESTED** — no JDK/SDK and no EAS credentials in this environment |
| Device camera + live pose | on-device | **NOT TESTED** — depends on an APK |

## Minimum changes made
- Removed `newArchEnabled` from `app.json` (schema fix). No features added, no clinical scope change.

## Verdict
**No blocker found at the dependency, config, plugin, or JS layer** — every check that can run without a compiler passed, and VisionCamera 4.7.3 was *not* flagged incompatible with SDK 58 by Expo's tooling. **The single unresolved question is the native gradle compile** (VisionCamera v4.7.3 Kotlin/C++ against RN 0.88), which cannot be settled without an actual build. **A successful build would still not prove device functionality** — camera + live pose remain NOT TESTED.

## To resolve the remaining NOT TESTED items
Either (a) a machine with **JDK 17 + Android SDK** → `npx expo run:android` / `gradlew assembleDebug`, or (b) EAS → `eas build -p android --profile development`.

## EAS build attempt (2026-12-01) — NOT COMPLETED (quota)
An EAS account **was** logged in (`action_kamen`), so a cloud build was attempted. Build-config changes made (minimum, no features/scope):
- Removed `newArchEnabled` from app.json (SDK 58 schema).
- `eas.json`: added `cli.appVersionSource: "remote"`.
- `eas init --account action_kamen` → linked **`@action_kamen/posefit-mobile`** (projectId `f2f0609e-e18b-4dd2-b263-e282aa8c481a`); added `owner` + `extra.eas.projectId` to app.json.
- Gave the project its **own git repo** (it previously resolved to the home-dir repo, which would have archived the whole home directory). 36 files tracked; model/node_modules/android excluded.

Submission progressed through: environment resolve → versionCode init → **cloud keystore generated** → **project archive uploaded (1.2 MB)** → fingerprint computed → **FAILED: free-plan monthly Android build quota exhausted (resets in ~4h on 2026-12-01).**

**Classification:** EAS configuration + credentials + upload = **VERIFIED working**; **native compile = NOT TESTED** (blocked only by free-tier quota, not by any technical issue). Resolve by resubmitting after the quota resets, or upgrading the EAS plan (costs money — not done without approval):
```
cd posefit-mobile && npx eas-cli build -p android --profile development --no-wait
```

## U12 RESOLVED — native build VERIFIED (2026-12-01)
Re-linked to a user-authorized EAS account and ran the real build.
- Authenticated as **kamen_rider**; backed up old config (`.eas-backup-2026-12-01/`); re-linked to **`@kamen_rider/posefit-mobile`** (projectId `d6302bb4-3f4f-4fa5-9b73-f6c395ce2d27`), package `com.posefit.mobile`; fresh cloud keystore. Old `action_kamen` keystore preserved. Source unchanged.
- **EAS Android development build: `finished` (SUCCESS).** Build `7e3cf37b-400c-4bd0-8aa9-ddbb175a4850`; APK artifact produced (~225 MB dev client).
- **Compile VERIFIED:** APK contains `libVisionCamera.so`, `libmediapipe_tasks_vision_jni.so`, `librnworklets.so`, `libhermesvm.so` — **VisionCamera 4.7.3 + MediaPipe pose binding + worklets compiled cleanly on Expo SDK 58 / RN 0.88.** The feared v4/RN-0.88 native incompatibility did NOT occur.
- **Model bundled** in APK: `assets/pose_landmarker_lite.task` (5,777,746 B, matches recorded).
- **Installed on device** (`com.posefit.mobile`, v1.0.0, vivo I2304 / Android 16).

| U12 item | Status |
|---|---|
| Native gradle compile → APK | **VERIFIED** (EAS build finished; libs present) |
| Model sourced/bundled/installed | **VERIFIED** |
| APK installable on device | **VERIFIED** (adb install Success) |
| Live camera + pose tracking on device | **NOT YET TESTED** — needs Metro (dev client) + a person in frame; see device-test steps |

**Device test (dev client needs Metro):** `cd posefit-mobile && npx expo start --dev-client` → `adb reverse tcp:8081 tcp:8081` → open PoseFit on the phone → grant camera → stand in frame → confirm skeleton tracks, rep/ROM HUD, FPS. Alternatively build a `preview` profile APK for standalone (no Metro) device testing.
