# 45 — Historical Product Evolution

Hinge Health product/tech timeline from dated public evidence. Tags V-pub / I. **Pixel-level historical app screenshots (web.archive) were not captured this pass** — a Playwright + Wayback pass is queued (see gap).

## Timeline (dated public evidence)
| Date | Event | Source |
|---|---|---|
| 2017 | Chronic knee RCT enrollment (n=162, ISRCTN13307390) | JMIR 2018 (RESEARCH/10) |
| 2019 | Chronic low-back RCT (n=177, 62% pain improvement) | npj Digital Medicine 2019 |
| 2020 | 10,000-participant longitudinal cohort (Bailey JF, JMIR) | Play listing citation |
| **Sep 17 2021** | **Acquired wrnch** (3D motion tracking, "87 points") → becomes TrueMotion; largest CV team in digital health | wrnch acquisition PR |
| 2021 | Enso predicate **CUR Model 1** (K160052) era; Enso TENS RCT (n=36) | FDA / RESEARCH/10 |
| 2021 | CV team "in-house since 2021" | deck S4 |
| 2022 | 1-yr observational (BMC, n>2500, ~51% sustained) | BMC 2022 |
| 2023 | GenAI care assistant (Robin) "in production since 2023" | deck S4 |
| ~2023–24 | Pose/feedback patent filings (priority 2023-02/04/08) | patents (02) |
| **Feb 23 2024** | **ENSO (Model 2)** 510(k) cleared (K233784) | FDA |
| 2024–25 | Expo SDK 51 app (v1.165.0); TrueMotion 3D-for-edge work | APK (03) |
| Mar 2026 | Eng blogs: 3D pose for edge (PCP 45→63%), ROM measurement (MDC/MCID thresholds) | rnd blog |
| **Apr 16 2026** | **Enso for Migraine** 510(k) cleared (K254216) | FDA |
| Jun 2026 | Investor deck: 40 issued + 88 pending patents, 2M+ members, 100M+ sessions | deck |
| Aug 2026 | Latency −5–15% (harness engineering); migraine "shipped in months" | rnd blog |
| Oct–Nov 2026 | Server-driven UI scaling; AI evaluation ("evaluating the evaluators") | rnd blog |
| **Nov 4 2026** | "What's new": Movement Analysis expansion, Progress redesign, Favorites, High Impact Coaching, Enso for Migraine | article S3 |
| Nov 21 2026 | App v (Play) updated: reload/swap exercises mid-session | Play listing |

## Technology evolution (inferred arc)
sensor-guided ET (early) → **wrnch 3D CV acquisition (2021)** → TrueMotion on-device 2D+3D pipeline → edge-optimized lightweight (~4M param) model + interpolator + out-of-frame robustness (2026) → Movement Analysis (ROM/strength/endurance/balance) + HingeScore + GenAI Robin + server-driven UI. [I from dated sources]

## Product scope evolution
MSK exercise therapy → + Enso device → + coaching/video + pelvic health + **migraine** + balance/fall-prevention; "International/additional markets" as a roadmap vector (India not named). [V-pub]

## Gap / next
Capture Wayback (web.archive.org) snapshots of hingehealth.com + app marketing across 2019–2026 via Playwright to pixel-document historical UI (not done this pass). Respect archive.org rate limits.
