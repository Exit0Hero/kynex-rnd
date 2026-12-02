# 11 — Screen Specifications (observed vs documented vs inferred vs proposed)

**Provenance taxonomy (strict):**
- **OBSERVED** — I saw it render on the device (logcat/IME evidence).
- **DOCUMENTED** — described by Hinge public sources, not seen by me.
- **INFERRED** — only a screen *name* exists in the bytecode; behavior unknown.
- **PROPOSED** — our independent design (not Hinge).

No OBSERVED claim is extended to layout I didn't see; no INFERRED screen is described as if its content were known.

## Hinge screens by provenance
| Screen | Provenance | What is actually known |
|---|---|---|
| Auth0 Login | OBSERVED | Login screen rendered; Auth0 flow |
| Registration form | OBSERVED | In-app WebView; fields: first/last name, DOB, ZIP; "no match" error |
| Phone-verify / OTP modal | OBSERVED | `verifyMobileNumberModal` shown in sign-in path |
| Onboarding movement evaluation | DOCUMENTED | "~10-min movement evaluation"; set weekly goal (marketing) |
| Daily playlist / session player | DOCUMENTED | 10–15 min playlist: ET routine + article; audio+visual cues (marketing) |
| CV form-feedback during session | DOCUMENTED | "real-time form feedback" (marketing); `CvGuidance` in build |
| My Care tab (messaging + video visit) | DOCUMENTED | Message care team; schedule video visit (help) |
| "Robin" AI assistant | DOCUMENTED | Answers Qs, flags flare-ups (marketing) |
| HomeScreen, SummaryScreen, EtCheckin*, EnsoHomeScreen, AchievementScreen, OrderModal, IncentiveInterstitial, ConsentModal, etc. | INFERRED | Names only (bytecode); no layout/content known |

## Proposed screen specs for OUR app (PROPOSED — independent design)
Clean-room; not copied from Hinge. MVP set:
1. **Welcome / Sign in-up** — email/OIDC; our entitlement, not insurance rosters.
2. **Consent & safety screen** — data consent (DPDP), medical safety screening, non-diagnostic disclaimer.
3. **Baseline assessment** — our own questions (pain, goals, red-flag screen) + optional camera movement baseline.
4. **Plan preview** — summary of the generated plan.
5. **Home** — today's session, streak, quick pain log.
6. **Session player** — exercise video + **live camera overlay** (MediaPipe) + rep/ROM counters + form cues.
7. **Post-session check-in** — difficulty + pain.
8. **Progress** — pain/mobility charts, history, streaks.
9. **Coach (P1)** — chat + appointment/video.
10. **Settings** — reminders, accessibility, data export/delete (DPDP rights).

Each PROPOSED screen is specified in product terms only; detailed UX/motion is deferred to design. See blueprint [09-product-blueprint.md](09-product-blueprint.md).

## Honesty note
App-store screenshot *images* were not readable via search, so no Hinge screen is marked OBSERVED on the basis of marketing imagery. Viewing them (or an authorized walkthrough) is a roadmap item — [13-research-roadmap.md](13-research-roadmap.md).
