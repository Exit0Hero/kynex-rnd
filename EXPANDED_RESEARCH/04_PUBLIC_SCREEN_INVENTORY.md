# 04 — Public Screen Inventory

Structured inventory of Hinge Health screens from authorized public/device evidence. Full evidence links + visual-gap note in [32_SCREEN_EVIDENCE_ATLAS.md](32_SCREEN_EVIDENCE_ATLAS.md). Provenance tags as in 32. No pixel-level screenshots were inspectable (tooling limit) — nothing here is claimed as an exact visual reproduction.

## Navigation (DOCUMENTED + bytecode)
Tabs: **Home · Progress · Library (+Explore) · Settings** (gear on Home). Pre-auth: Login → phone-verify/registration. React Navigation stacks (`MainStack`, `LoginStack`, `BottomTab`).

## Screen list
| # | Screen | Provenance | Controls / data (known) |
|---|---|---|---|
| 1 | Login | OBSERVED | sign-in: phone/SMS code, email/pw, Google, Apple |
| 2 | Registration | OBSERVED | name, DOB, ZIP (WebView); error "no match" |
| 3 | OTP verify | OBSERVED | code entry modal |
| 4 | Home | DOCUMENTED | daily playlist card, Start, streak, nav tabs |
| 5 | Onboarding movement eval | DOCUMENTED | ~10-min guided assessment; set weekly goal |
| 6 | Session player | DOCUMENTED | video + "Let's get started/Next movement/Finish"; Motion Insights toggle; ROM circle |
| 7 | Session check-in | DOCUMENTED/INFERRED | difficulty (Easy/Moderate/Hard, Too easy/Too hard); pain |
| 8 | Movement Analysis | DOCUMENTED | CV results; HingeScore; ROM/strength/endurance/balance |
| 9 | Progress | DOCUMENTED | streaks, pain trendlines, HingeScore over time |
| 10 | Library / Explore / Favorites | DOCUMENTED | exercise sessions by body area; save/revisit favorites |
| 11 | My Care | DOCUMENTED | message care team; schedule video visit |
| 12 | Robin assistant | DOCUMENTED | chat with virtual care assistant |
| 13 | Settings | DOCUMENTED/INFERRED | reminders, account, biometric (ScreenLockModal) |
| 14 | Enso device | INFERRED | EnsoHomeScreen, device error/warning sheets (names only) |
| 15+ | Orders/Incentives/Achievements/Consent/Error modals | INFERRED | bytecode names only |

## Coverage counts
OBSERVED 3 · DOCUMENTED ~10 · INFERRED ~25 · visually-inspected 0. Total Hinge screen inventory: **UNKNOWN** (no % claimed). Our PROPOSED screens are in [RESEARCH/11-screen-specifications.md] and [21_ORIGINAL_UI_UX_SPEC] (Wave 5).
