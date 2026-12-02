# 32 — Screen Evidence Atlas

Evidence-linked record of Hinge Health screens.

## Provenance taxonomy (reconciled — Part E)
The earlier "OBSERVED" label was ambiguous. Split into two precise kinds:
- **OBSERVED-device** — a screen whose *presence/transition* I detected on the physical device via **logcat UI events** (Datadog screen names, IME focus) during authorized pre-auth use. **This is NOT pixel inspection** — I did not see the rendered pixels; I inferred the screen was shown from its lifecycle/telemetry events. (This is why the earlier count said "3 OBSERVED, 0 pixel-inspected" — no contradiction once the terms are separated.)
- **OBSERVED-public** — a screen I **pixel-inspected** from an authorized public image (Google Play screenshots, via Playwright). I saw the actual rendered UI.
- **DOCUMENTED** — described in Hinge public text, not seen as pixels.
- **INFERRED** — bytecode screen name only. **PROPOSED** — our design.

## Visual-inspection status (updated 2026-12-01)
Previously 0 screens were pixel-inspected (fetch tools return text, not frames). **Now resolved for public app-store imagery via Playwright MCP** ([VISUAL_RESEARCH_CAPABILITIES.md](VISUAL_RESEARCH_CAPABILITIES.md)): **5 app screens pixel-inspected** from the Google Play listing (21 screenshots available). Member-only in-app screens still require an authorized account/demo (not attempted).

## Pixel-inspected screens (OBSERVED-public) — Google Play, captured 2026-12-01
Source: https://play.google.com/store/apps/details?id=com.hingehealth.phoenix (marketing screenshots; real UI, posed data).
| Screen | Caption | UI elements seen (pixel-level) |
|---|---|---|
| **Exercise session (camera)** | "Pain relief for every body" | status bar; **"3 / 6"** exercise progress pill; full-body camera view of person exercising; **"10 Points"** (gamification); **pause** control. No skeleton overlay in this marketing shot. |
| **Home** | "Personalized program · Designed by doctors of physical therapy" | "Good afternoon!"; profile + chat icons; **"0/3 Weekly goal"** ring + date + streak; **"Today"**; **"Anthony's daily playlist · 12 min" → Start**; **"Enso · Pain relief treatment" → Continue**; **bottom nav: Home · My Care · Progress · Library**. |
| **Exercise Therapy preview** | "24/7 access · Do exercise sessions anywhere, anytime" | "Exercise Therapy"; **"Level 2 · 15 min"**; **"Equipment needed: Chair, Table"**; exercise list w/ thumbnails + name + "1m · category": **Scapular squeeze (Flexibility), Head turns (Mobility), Left elbow hang (Strength), Woodpecker (Flexibility)**; **Begin** button. |
| **Video visit (care team)** | "Dedicated care team · 1-on-1 guidance from clinical experts" | full-screen clinician video + **patient PiP**; call controls: **mic, camera, flip, end-call (red)**. |
| **Enso session** | "Quick relief with Enso" | **"Lower Back"**; **"45:01"** timer + "Target: 1+ hour"; **"35%"** intensity + "Recommended: 35–75%" with **− / +**; **"Deep"** waveform mode; pause. |
| **Movement Analysis / HingeScore** | investor deck slide 32 (rendered PNG, 2026-12-01) | camera view w/ **shoulder ROM arc overlay + landmark dots**; **"5 Moderate pain"** slider; result cards **"148° (+5) Range of motion, 3 (-2) Mild pain"** / **"56° (+5)… No pain… top 10%"**; **HingeScore line chart** w/ bands **Limited/Moderate/Strong/Exceptional** ("increased 24%"); **"Discuss your score →"**, **"Analyze another area"**, Done. |
| **Robin AI assistant** | investor deck slide 31 (rendered PNG) | header "Robin · AI care assistant" + close; proactive pain message + **"loop your PT Christynne in"** (escalation); **thumbs up/down**; "Type your message" input + send. |

Plus listing facts (snapshot): 500K+ downloads; updated Nov 21 2026; **"68% average pain reduction in 12 weeks"** (Bailey JF, JMIR 2020); 2M+ members; EU regulatory note + **contraindications** (fracture, joint instability, infection, cancer, cauda equina; recent surgery/trauma; exercise-restricting conditions; under 18); "What's new": reload/swap exercises mid-session; data collected incl. health & fitness; encrypted in transit; deletable.

## Device + documented + inferred (as before)
| Screen | Provenance | Known |
|---|---|---|
| Login / Registration / OTP | OBSERVED-device | fields; "no match"; sign-in options (user-manual) |
| Movement Analysis / Progress / Favorites / My Care / Robin | DOCUMENTED | per S2/S3/help |
| Enso device screens, HomeScreen, SummaryScreen, AchievementScreen, modals | INFERRED | bytecode names |

## Coverage counts (end Wave 4 start)
- **OBSERVED-public (pixel-inspected): 7** (home, exercise session, exercise-therapy preview, video visit, Enso [Play]; Movement Analysis/HingeScore, Robin [investor-deck slides]). 16 more Play screenshots + App Store not yet enlarged.
- **OBSERVED-device (telemetry, not pixels): 3** (login, registration, OTP).
- **DOCUMENTED: ~10.** **INFERRED: ~25.**
- **Individually named in-app exercises: 4** (Scapular squeeze, Head turns, Left elbow hang, Woodpecker) — see [31_EXERCISE_CATALOGUE.json](31_EXERCISE_CATALOGUE.json).
- **No "% of app understood" claimed** (full internal inventory unknown).

## Next
Enlarge the remaining 16 Play screenshots + App Store + web.archive snapshots (Playwright) to grow OBSERVED-public and the named-exercise list.
