# APP_ARCHITECTURE.md — Hinge Health Android

Read-only investigation. Evidence tags: **[V]** verified from device/APK, **[I]** inferred from observable evidence, **[U]** undetermined.

## Identity
| Property | Value | Source |
|---|---|---|
| Package | `com.hingehealth.phoenix` **[V]** | `pm list packages` |
| Version | 1.165.0 (versionCode 7440289) **[V]** | `dumpsys package`, `assets/app.config` |
| Min / Target SDK | 28 / 34 **[V]** | `dumpsys package` |
| APK | single `base.apk`, 73.9 MB, sha256 `943e848c…de702` **[V]** | `adb pull`, `rea inspect-artifact` |
| Install source | `com.google.android.packageinstaller` (sideloaded, not Play Store) **[V]** | `dumpsys package` |
| App links verified | `open.hingehealth.com`, `linksv2.hingehealth.com` **[V]** | `dumpsys package` domain-verification state |

## Technology stack
- **React Native** on the **new architecture (Fabric)** with the **Hermes** engine. JS ships as Hermes bytecode at `assets/index.android.bundle` (18.7 MB, "Hermes JavaScript bytecode, version 96"). **[V]**
- **Expo SDK 51.0.0** managed workflow. **[V]** (`assets/app.config`, `assets/modules.json`, `libexpo-*.so`)
- Native layer: `libhermes.so`, `libreanimated.so`, full `libreact_*` Fabric/TurboModule set, `libexpo-av.so`/`libexpo-gl.so`, FFmpeg (`libavcodec/avformat/avfilter/avutil.so`), Facebook image pipeline, `libreact-native-quick-sqlite.so`, `libconceal.so` (encrypted local storage), `libibg-native.so` (Instabug). 73 `.so` files total, arm64-v8a only. **[V]**

## Layering (observed)
```
UI: React Native + Fabric components (rnscreens, textinput, reanimated)        [V]
State/data: Apollo Client (GraphQL), local cache in quick-sqlite               [V/I]
Transport: HTTPS GraphQL -> phoenix-bff.hingehealth.com/graphql                 [V]
Auth: Auth0 (OAuth2 + refresh_token, PKCE via RedirectActivity callback)       [V]
Backend: "phoenix-bff" backend-for-frontend aggregates downstream services     [I]
Observability: Datadog RUM, Sentry, Instabug; Iterable (push/msg)              [V]
```

## Entry points **[V]** (`dumpsys package`)
- `MainActivity` — launcher + deep links `hingehealth://`, `https://open.hingehealth.com`.
- `com.auth0.android.provider.RedirectActivity` — Auth0 login callback.
- Receivers/services are stock library components (WorkManager, Notifee, Firebase/Iterable push, Expo file providers). No custom exported component beyond the launcher and the auth callback.

## Backend topology (hosts seen in bytecode) **[V host] / [I role]**
| Host | Role (inferred) |
|---|---|
| `phoenix-bff.hingehealth.com` | Primary GraphQL BFF (`/graphql`) |
| `xmlogin.hingehealth.com` | Auth0 custom login domain |
| `open.hingehealth.com` | Deep-link / web content (my-care, library) |
| `my.hingehealth.com` | Booking / scheduling web views |
| `linksv2.hingehealth.com` | Community moderation API (`/api/v2/moderation/*`) |
| `discourse.hingehealth.com` | Community forum (Discourse) |
| `cdn.hingehealth.com` | Static asset CDN |
| `*.hingehealth.dev` / `*.hingehealth.io` | Staging/dev variants (not used in prod) |

Full detail in [API_ARCHITECTURE.md](API_ARCHITECTURE.md). Dependencies in [DEPENDENCIES.md](DEPENDENCIES.md). Gaps in [INVESTIGATION_LIMITATIONS.md](INVESTIGATION_LIMITATIONS.md).
