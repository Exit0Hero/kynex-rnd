# 48 — Client vs Server Capability Map

What the Hinge APK does **on-device** vs what requires **authenticated backend access**. Evidence: APK bundle (native libs, JS logic) + 446 GraphQL ops (47). Tags V/I/U.

## Bundled in the APK (runs on-device) [V]
- **CV/pose pipeline:** TrueMotion runs on-device (native libs, blog) — pose estimation, skeleton overlay, rep/ROM computation happen locally. [V]
- **UI + navigation + session logic:** React Native/Hermes bundle; screens, state machines, overlays. [V]
- **Local storage:** quick-sqlite (CREATE/DROP TABLE present), AsyncStorage, Conceal (encrypted). Caches content/state for offline. [V]
- **Client validation, analytics SDKs, feature-flag evaluation client** (Split), notifications (Notifee local). [V]

## Requires authenticated server (BFF) [V ops / U behavior]
- **All member content & state:** care plans, playlists, exercises, articles, achievements, incentives, orders — fetched per-member via GraphQL. [V]
- **Eligibility & entitlement:** insurance/phone eligibility, program access. [V]
- **Feature availability:** which treatment/program/features a member gets = server feature flags with config. [V]
- **Care team:** conversations, appointments, **video-call JWT minted server-side**, pre-consult encounters. [V]
- **Progress/records:** ET session records, health logs, progression, HingeScore (derived server-side likely). [I]
- **Robin AI assistant:** server-side GenAI (multi-agent) — not in bundle. [I]
- **Device provisioning:** Enso incentives/orders, pairing config. [V ops]

## The split (summary)
| Layer | Location |
|---|---|
| Pose estimation, rep/ROM math, overlay | **Client** [V] |
| Session UI + control logic | **Client** [V] |
| Offline cache | **Client** [V] |
| Exercise/plan **content** | **Server** [V] |
| Personalization/progression **decisions** | **Server** [I] |
| Scoring (HingeScore) | **Server (likely)** [I] |
| Feature gating/config | **Server** [V] |
| Messaging/video/coaching | **Server** [V] |
| Eligibility/auth | **Server** [V] |

## Implication for our independent build
- **We can replicate the on-device half** (CV, session, overlay, offline) with our own code (PoseFit scaffolds it) — these are the hard-engineering parts and are not member-gated. [PROPOSED]
- **The server half we build ourselves** (our own BFF, content, entitlement, scoring, messaging) — independent of Hinge. The 446 ops are a *domain map* of what a complete backend covers, not an API we access.
- **Unknowns stay server-side:** exact personalization/scoring/program logic is [U]; our versions are independently designed + clinician-authored ([13],[14],[37]).
