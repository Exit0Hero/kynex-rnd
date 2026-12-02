# 05 — Accessibility, Performance & UX (scope area 15)

## Accessibility [V names] / [I coverage]
- **[V]** `accessibilityLabel` (80+), `accessibilityRole`, `accessibilityHint`, `accessibilityState`, `a11y`/`A11y`, `ScreenReader`, `AllowFontScaling`, `VoiceOver`.
- **[I]** Broad, deliberate a11y support: labeled controls, roles/hints/state for screen readers (TalkBack/VoiceOver), dynamic font scaling honored. Consistent with a clinical product under accessibility obligations.
- **[U]** Measured conformance (WCAG level), contrast, full screen-reader coverage of gated flows.

## Performance architecture [V libs] / [I]
- **[V]** React Native **New Architecture (Fabric/TurboModules)** + **Hermes** bytecode (precompiled, faster startup); **Reanimated** (native-thread animations, 551 refs); **CodePush** (OTA JS updates); **Split.io** feature flags + experiments; multidex.
- **[I]** Startup optimized via Hermes bytecode; smooth UI via Reanimated on the UI thread; the heavy CV path runs natively (wrnch + GL) off the JS thread; ship-time risk reduced by OTA (CodePush) + staged rollout (Split flags). Datadog RUM + Sentry capture runtime perf/errors; Instabug for in-app feedback/crash.
- **[U]** Real device FPS, memory, battery/thermal under CV load, cold-start times.

## UX patterns [I]
- **[V]** Prevalent `BottomSheet`/`Modal`/`Interstitial` symbols; portrait orientation; dark overlays on camera.
- **[I]** Bottom-sheet-driven UX for secondary actions; interstitials for incentives/achievements; guided, step-based onboarding; check-in dialogs after sessions. Light theme default (E6 `userInterfaceStyle`).
- **[U]** Full visual design, motion specs, empty/error-state copy.

## Classification summary
- **[V]** a11y APIs used, perf libraries present, UX primitives referenced.
- **[I]** overall a11y intent, performance strategy, UX style.
- **[U]** any measured metric — requires an installed, logged-in build on device.
