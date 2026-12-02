# 01 — Source Registry

Every source touched in this programme, with retrieval date (all 2026-12-01 unless noted), type, and classification of what it supports. VERIFIED = read directly; QUEUED = scheduled for a later wave.

## Hinge Health primary (read)
| # | URL | Type | Date on source | Used for |
|---|---|---|---|---|
| S1 | hingehealth.com/user-manual/ | Help | v1.0, 24-Mar-2025 | screens, nav, sign-in |
| S2 | hingehealth.com/how-it-works/experience/ | Marketing | © 2026 | care team, Enso, TrueMotion |
| S3 | .../articles/new-tools-more-momentum-whats-new... | Article | 4-Nov-2026 | 2026 features, HingeScore, Movement Analysis |
| S4 | s205.q4cdn.com/.../investor-deck-June-2026.pdf | Investor deck | Jun 2026 | patents count, HingeScore, metrics (local pdftotext) |
| S5 | rnd.hingehealth.com/ + /teams/ai-research-lab | R&D site | 2026 | TrueMotion marketing, AI lab goals |
| S6 | .../press-releases/hinge-health-acquires-the-most-advanced-computer-vision-technology/ | Press | **17-Sep-2021** | **wrnch acquisition, "87 points"** |
| S7 | rnd.hingehealth.com/blog/cutting-latency-by-up-to-15-percent | Eng blog | 4-Aug-2026 | TrueMotion pipeline architecture |
| S8 | rnd.hingehealth.com/blog (index, 2 pages) | Eng blog | 2026 | post catalogue |

## Patents (read — Google Patents)
| # | Pub no. | Title (short) | Assignee | Priority | Status |
|---|---|---|---|---|---|
| P1 | US20260166381A1 | Personalized exercise therapy | Hinge Health Inc | 2023-08-21 | Pending |
| P2 | US20250367532A1 | Real-time pose feedback on activities | Hinge Health Inc | 2023-02-21 | Pending |
| P3 | US20260004605A1 | CV posture assessment | Hinge Health Inc | 2023-04-25 | Pending |
| P4 | US20260120315A1 | Semi-synthetic training data for pose | Hinge Health Inc | 2023-08-10 | Pending |
| P5 | EP4669201A2 | (= P2 EP phase) | Hinge Health Inc | 2023-02-21 | Pending |
| P6 | WO2024177994A2 | (= P2 PCT) | Hinge Health Inc | 2023-02-21 | Ceased (PCT) |
| P7 | WO2024226438A1 | (= P3 PCT, posture) | Hinge Health Inc | 2023-04-25 | Ceased (PCT) |
| P8 | EP4758583A2 | (= P4 EP phase, synth data) | Hinge Health Inc | 2023-08-10 | Pending |

Family members noted: WO2025042999A1, EP4766322A1, AU2024328995A1 (P1); AU2024226833A1, US19/299,618 (P2 family); US prov. 63/370,467 "Hand Presence Detection" (P3). **Claim text was not verbatim-readable on Google Patents (truncation)** — flagged for USPTO/Espacenet verification in Wave 2.

## Clinical / studies (read earlier, RESEARCH/10)
JMIR 2018 knee RCT; npj Digital Medicine 2019 back RCT; BMC 2022 observational; Enso TENS RCT 2021; clinicaltrials.gov NCT07011537. Deck: "22 peer-reviewed research articles".

## QUEUED (not yet read — later waves)
- CV: github mediapipe, MediaPipe Pose docs, ML Kit pose, mmpose, MoveNet, TransRAC, react-native-vision-camera, onnxruntime, opencv, Transformer_Rehabilitation, opencap-core, opensim-core.
- Datasets: UI-PRMD, KIMORE, RepCount, COCO, Human3.6M, AMASS, 3DPW, OpenCap.
- Clinical: hingehealth clinical-studies page, PubMed "Hinge Health", clinicaltrials.gov, PEDro, APTA, NICE, SRAlab Rehab Measures, HealthMeasures, Physiopedia.
- Device: FDA 510(k) K233784, K254216; innolitics summary.
- Competitors: Sword, Kaia, Kemtai, IncludeHealth, Physitrack, VALD, Kinotek, MedBridge, PhysiApp.
- UX: user-manual/v1, gb/en user-manual, youtube @hingehealth + video 4kZbAoUI7jU, Play Store listing, web.archive.org snapshots.
- Eng blogs not yet opened: "Seeing What Isn't There: 3D Pose Estimation for the Edge" (10-Mar-2026), "Tracking Progress: Measuring Movement from a Phone" (16-Mar-2026), "scaling server-driven UI" (6-Oct-2026), "Evaluating the evaluators" (17-Nov-2026), migraine platform (3-Aug-2026).

## Integrity notes
- Google "Pending/Ceased" statuses are Google's assumptions, not legal conclusions — verify in official registers.
- Patent claim language is unverified (truncated); summaries are from the fetch agent's model-extraction and must be confirmed before any FTO reliance.
- No source was accessed behind authentication; no protected service was bypassed.
