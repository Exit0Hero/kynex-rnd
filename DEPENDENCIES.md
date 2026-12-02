# DEPENDENCIES.md — Hinge Health Android

From native `.so` libraries (APK `lib/arm64-v8a/`), Hermes bytecode fingerprints, and APK resources. Tags: **[V]** confirmed by lib/resource/string, **[I]** inferred version/role.

## Core runtime
| Component | Evidence |
|---|---|
| React Native (new arch / Fabric + TurboModules) | full `libreact_*` set, `libfabricjni.so`, `librninstance.so` **[V]** |
| Hermes JS engine | `libhermes.so`, bundle = Hermes bytecode v96 **[V]** |
| Expo SDK 51.0.0 | `app.config`, `libexpo-modules-core.so` **[V]** |
| React Navigation | `@react-navigation`, `MainStack/LoginStack/BottomTab` **[V]** |
| Reanimated | `libreanimated.so` (×551 strings) **[V]** |
| Gesture Handler, Screens, SVG, Linear Gradient, Masked View | `react-native-*` fingerprints **[V]** |

## Data / storage / networking
| Component | Evidence |
|---|---|
| Apollo Client (GraphQL) | `ApolloClient`, `/graphql` **[V]** |
| OkHttp | `okhttp3/internal/publicsuffix/*` resources **[V]** |
| quick-sqlite (local DB) | `libreact-native-quick-sqlite.so` **[V]** |
| AsyncStorage | `react-native-async-storage` **[V]** |
| Facebook Conceal (encrypted storage) | `libconceal.so` **[V]** |
| NetInfo, url-polyfill, device-info, clipboard | `react-native-*` fingerprints **[V]** |

## Media & computer vision
| Component | Evidence |
|---|---|
| FFmpeg (video) | `libavcodec/avformat/avfilter/avdevice/avutil.so` **[V]** |
| Expo AV / GL | `libexpo-av.so`, `libexpo-gl.so` **[V]** |
| react-native-video, react-native-sound | fingerprints **[V]** |
| **wrnch pose estimation** | `react-native-wrnch` **[V]** → powers CV rep-count / form guidance |
| react-native-sensors | motion sensors **[V]** |
| Image pipeline + filters | `libimagepipeline.so`, `libnative-filters.so`, `libanimation-decoder-gif.so`, `libavif_android.so` **[V]** |

## Auth & identity
| Component | Evidence |
|---|---|
| Auth0 (Android SDK) | `RedirectActivity`, `auth0`, `client_id`, `grant_type`, `refresh_token` **[V]** |
| Biometric | `USE_BIOMETRIC`, `USE_FINGERPRINT`, `requireLocalAuthentication` **[V]** |

## Analytics, messaging, observability
| Component | Evidence |
|---|---|
| Datadog RUM | `libdd…`/`Datadog` (logcat + bundle) **[V]** |
| Sentry | `io.sentry.android.core.*` providers, `sentry` (×184) **[V]** |
| Instabug | `libibg-native.so`, `com.instabug.*` providers **[V]** |
| Iterable | `com.iterable.*` receiver/service (push/in-app) **[V]** |
| Mixpanel + Amplitude + Segment | `mixpanel` (×49), `amplitude` (×10), `segment.` **[V]** |
| Firebase (messaging/installations/datatransport) | `firebase-*.properties`, FCM service **[V]** |

## Delivery
| Component | Evidence |
|---|---|
| CodePush (OTA JS updates) | `react-native-code-push` **[V]** — JS bundle can be updated out-of-band |
| Multidex | `classes.dex`..`classes5.dex`, `androidsupportmultidexversion.txt` **[V]** |

**[U]** Exact dependency versions are not printed in the binary; only presence is confirmed. No secrets/keys were extracted.
