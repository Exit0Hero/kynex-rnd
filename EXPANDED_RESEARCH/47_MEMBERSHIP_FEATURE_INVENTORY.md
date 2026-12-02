# 47 — Membership-Exclusive Feature Inventory

Derived from re-analysis of the extracted APK's Hermes bundle (`index.android.bundle`), 2026-12-01 — **authorized artifact, no backend access**. Evidence = GraphQL operation names + feature-flag strings (names only; behavior behind auth is [U]). Tags: V (string present), I (inferred role), U (behavior unknown — member-gated).

## Scale of server dependency
**446 distinct GraphQL operation hooks** (`use*Query/Mutation`) target the authenticated BFF. The app is a thin client: it bundles UI + logic, but **content, state, eligibility and configuration come from the member-authenticated server**. Almost every member feature is therefore server-gated.

## Member programs (domains) [V names / U internals]
| Program | Evidence (op roots) | Membership-gated? |
|---|---|---|
| Exercise Therapy (ET) | `Et*` (22), `Exercise*` (9), `Playlist*`, `AcutePlaylistCreate`, `ChronicPlaylistCreate` | Yes |
| Pathways (acute/chronic) | `AcuteUserPathwayCarePlans`, `Chronic*`, `CreateMemberJourney`, `CreateActionPlan` | Yes |
| **Pelvic health** | `Pelvic*` (15) | Yes — distinct program |
| **Pregnancy** | `Pregnancy*` (3) | Yes |
| **Perisurgical / post-surgical** | `Perisurgical*` (4) | Yes |
| Wellness | `Wellness*` (4) | Yes |
| CV / Movement analysis | `Cv*` (16) | Yes |
| Achievements/Incentives | `Achv*` (8), `AwardIncentive`, `ClaimIncentive`, `CreateUserOrdersForIncentives`, kit orders | Yes |
| Care team / messaging | `CareTeamConversation*`, `CreateVideoCallJwt`, `CreateVideoCall`, `CreatePreConsultEncounter`, `AppointmentTypes`, `Scheduled*` (21) | Yes |
| Enso device | `Enso*` (3), `CreateEnsoIncentive` | Yes |
| Content/Library | `Article*`, `Library`, `Instructional`, `Explorable` | Partly |
| Notifications/Reminders | `Notification*` (5), `CreateReminder`, `WeeklyGoal` | Yes |
| Health logging/surveys | `HealthLogPlaylistItemSave`, `HealthSurvey*`, `EtCheckIn*` | Yes |

## Member write-operations (what members do) [V]
Create playlists, create care-team conversation, create video-call JWT, create action plan / member journey / pre-consult encounter, save exercise difficulty adjustment + feedback + progression, health log, award/claim incentive, create user orders (kits/incentives), ET session record + check-in, create reminder/weekly goal, app rating.

## Server-controlled gating [V]
- **Feature flags with config:** `FeatureFlagTreatmentsWithConfigGet`, "download feature flags within timeout", `SharedFeatureFlagProperties` → **Split.io-style server flags decide which features/treatment a member sees.**
- **Configurable (server-driven UI):** `Configurable*` ops → screens/layout configured server-side.
- Eligibility: `Eligible*`, insurance/phone eligibility (02).

## Takeaway
The "membership-exclusive" surface is large and **almost entirely server-driven**: ET across multiple condition programs (MSK, pelvic, pregnancy, perisurgical, wellness), pathways/care-plans, CV movement analysis, achievements/incentives/kit-orders, care-team messaging + video, Enso, notifications, health logging — all behind auth. Behavior of each is **[U]** (not observable without an authorized account). Client vs server split in [48](48_CLIENT_VS_SERVER_CAPABILITY_MAP.md); gaps in [50](50_MEMBERSHIP_FEATURE_GAP_ANALYSIS.md).
