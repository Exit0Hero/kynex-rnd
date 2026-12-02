# Hinge Health — Research Dossier (Index)

Research-first investigation of the Hinge Health patient app, toward an **independent** app with comparable capability. No proprietary code, branding, protected content, or backend implementations are reproduced. PoseFit development is paused; this dossier precedes any build.

## Evidence legend (applied to every finding)
- **[V] VERIFIED** — directly supported by authorized evidence I collected (device/APK/bytecode strings/public docs).
- **[I] INFERRED** — supported by indirect technical evidence (naming, libraries, standard patterns); not proven.
- **[U] UNKNOWN** — cannot be established from available evidence; needs further authorized access.

## What was authorized & how evidence was obtained
- Read-only ADB on a connected device; `adb pull` of the installed `base.apk` (not modified).
- Static inspection of the APK: ZIP inventory (REA `inspect-artifact`), native `.so` list, Expo config, and **Hermes bytecode string-table mining** (no execution, no decompilation of logic).
- Public Hinge Health help/marketing pages.
- **Not done:** no auth/eligibility bypass, no traffic interception, no cert-pinning defeat, no access to protected accounts or backend, no decompilation of server logic. Bytecode strings reveal *names*, not implementation.

## Documents
| File | Covers (scope areas) |
|---|---|
| [01-screens-navigation.md](01-screens-navigation.md) | 1. Screens & navigation |
| [02-auth-eligibility.md](02-auth-eligibility.md) | 2. Registration/auth/eligibility (+ Phase B analysis) |
| [03-features.md](03-features.md) | 3–12. Onboarding, ET, CV/reps, recommendations, tracking, coaching, content, devices, engagement |
| [04-backend-data-storage.md](04-backend-data-storage.md) | 13–14. Backend/API, data models, offline |
| [05-accessibility-perf-ux.md](05-accessibility-perf-ux.md) | 15. Accessibility, performance, UX |
| [06-mock-auth-eligibility-design.md](06-mock-auth-eligibility-design.md) | Phase B. Separate LOCAL mock env design |
| [07-uncertainty-register.md](07-uncertainty-register.md) | Phase C. Consolidated unknowns + how to resolve |
| [08-feature-inventory.md](08-feature-inventory.md) | Consolidated feature list + priorities |
| [09-product-blueprint.md](09-product-blueprint.md) | Phase D. Independent-app blueprint |
| [evidence/EVIDENCE.md](evidence/EVIDENCE.md) | Reproducible evidence pointers |

Earlier sibling docs (parent folder) remain valid and are referenced: `APP_ARCHITECTURE.md`, `API_ARCHITECTURE.md`, `FEATURE_ANALYSIS.md`, `DEPENDENCIES.md`, `SCREEN_INVENTORY.md`, `INVESTIGATION_LIMITATIONS.md`.

## One-line subject identity [V]
`com.hingehealth.phoenix` v1.165.0 — React Native (Fabric/Hermes) + Expo SDK 51; APK sha256 `943e848c…de702`.
