# 08 — Consolidated Feature Inventory & Priorities

Features observed in Hinge Health, scored for an **independent** rebuild. Evidence tag = how well we understand the capability; it does not imply we reuse anything proprietary.

Legend: Priority P0 (core MVP) · P1 (important) · P2 (later). Build difficulty L/M/H.

| # | Capability | Evidence | Priority | Difficulty | Notes for our app |
|---|---|---|---|---|---|
| F1 | Independent auth (account + token) | [V] pattern | P0 | M | Our own IdP (not Auth0-specific); see [06](06-mock-auth-eligibility-design.md) |
| F2 | Onboarding + baseline assessment/survey | [V]/[I] | P0 | M | Original questions; branching acute/chronic |
| F3 | Exercise therapy sessions (video playlists) | [V]/[I] | P0 | M | Our exercise catalog + player |
| F4 | Camera pose estimation | [V] (wrnch→**replace** w/ MediaPipe) | P0 | H | MediaPipe Pose Landmarker; PoseFit already scaffolds this |
| F5 | Rep counting + ROM + form feedback | [V]/[U algo] | P0 | H | Our own joint-angle FSM (original) |
| F6 | Personalized recommendations / progression | [I]/[U algo] | P1 | H | Rules-based v1; ML later; needs clinical input |
| F7 | Pain / mobility / symptom tracking | [V]/[I] | P0 | L | Sliders + logs + charts |
| F8 | Progress & streaks | [V] | P1 | L | Local SQLite + aggregates |
| F9 | Coaching chat | [V] Stream | P1 | M | Use a chat vendor (Stream/other) or our own |
| F10 | Appointment booking + video visits | [V]/[I] | P1 | M | Scheduling + a video SDK |
| F11 | Educational content library | [V]/[I] | P1 | M | CMS + CDN |
| F12 | Community forum | [V] Discourse | P2 | M | Optional; moderation needed |
| F13 | Connected device (BLE) | [V] Enso | P2 | H | Only if we ship hardware; else skip |
| F14 | Notifications/reminders | [V] | P0 | L | Local (Notifee) + push (FCM/Expo) |
| F15 | Achievements / incentives | [V] | P1 | M | Gamification engine |
| F16 | Accessibility | [V] | P0 | L | Build in from day one |
| F17 | Offline support + sync | [V]/[I] | P1 | M | Apollo/SQLite persist + write queue |
| F18 | Observability + feature flags | [V] | P1 | L | Sentry + a flags provider |

## Recommended MVP (P0): F1, F2, F3, F4, F5, F7, F14, F16
A clinically-cautious movement-coaching MVP: sign in → baseline → prescribed video session with **camera pose + rep counting + form cues** → pain/mobility log → reminders — all accessible and offline-tolerant. Coaching, scheduling, content, devices, community, incentives come in P1/P2.

**Clinical caveat:** F5/F6 and any guidance shown to users carry safety/regulatory weight — see [09-product-blueprint.md](09-product-blueprint.md) §Clinical safety.
