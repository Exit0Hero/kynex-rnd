# 18 — Competitive Analysis

Public-site evidence, read 2026-12-01. Factual, feature/workflow level. No technology attributed to Hinge Health. V = stated on the page; — = not stated; NR = site not readable this pass.

## Feature/workflow matrix
| Platform | Camera/CV motion tracking | Exercise library | Coaching/clinician model | Assessment | Public demo | Notes |
|---|---|---|---|---|---|---|
| **Hinge Health** (baseline) | Yes — TrueMotion (wrnch) on-device 2D+3D, rep/ROM/form | large; 220+ new | DPT + ortho + health coach + Robin AI | movement eval, HingeScore, balance/strength/endurance/ROM | sales only | subject of this programme |
| **Sword Health** | NR (429) | NR | DPT-led (known) | NR | book-demo (sales) | Kaia now part of Sword |
| **Kaia Health** | — (not mentioned) | — | in-house DPTs | — | sales | certs HITRUST/SOC/CE/ISO13485; "no devices needed" |
| **Kemtai** | **Yes — markerless, "111 data points", edge, no video recorded** [V] | **2,000+ exercises/variations** | AI guidance + clinician app (Kemtai CARE), messaging | markerless movement + ROM assessments, questionnaires | gated (email) | FDA-listed/CE; API + white-label; accuracy study vs 10-cam mocab |
| **Physitrack / PhysiApp** | **"Motion Capture: coming soon"** (webcam, joint angles, rep count, hold timers, voice cues, no video recorded) [V] | **18,000+ videos**, 15+ languages | clinician-prescribed HEP + patient app; telehealth video | PROMs, pain/difficulty per session, adherence | "in 2 min" video (no URL) | AI EMR + scribe; "patent pending" |
| **VALD (HumanTrak)** | markerless 3D movement analysis (camera implied) [V] | test library (movements) | practitioner-run testing | strength/power/balance/**asymmetry**, auto L/R | quote only | elite sport/clinic hardware co |
| **Kinotek** | **single-camera markerless** motion capture [V] | 5-movement assessment; custom protocols | practitioner-run; AI programming | mobility, asymmetries, compensations, quality | book-a-demo | auto documentation into record |
| **MedBridge** | **Yes — computer vision + AI scoring** (Motion Capture + Pathways incl. sit-to-stand, ROM tracking) [V] | thousands HEP + 18k edu | clinician Pathways (board-reviewed) + RTM | PROMIS, HOOS JR, KOOS JR; motion-capture scorecards | self-guided demo (not read) | strong CE education arm |
| **IncludeHealth** | NR (DNS fail — domain may be defunct/moved) | NR | NR | NR | — | verify domain |

## Takeaways for our independent product
- **Camera-based rehab is a crowded, validated category** (Kemtai, MedBridge shipping CV scoring; Physitrack adding it; Kinotek/VALD markerless assessment). This de-risks feasibility and shows our approach is industry-standard, not Hinge-specific. [V]
- **Common pattern:** on-device/edge CV, "no video recorded" (privacy selling point), joint-angle + rep + ROM, clinician dashboard + HEP library + PROMs + messaging/telehealth. Our architecture ([RESEARCH/04], specs 10–14) matches this norm.
- **Point counts vary** (Kemtai "111", MediaPipe 33, wrnch "87") — reinforces that **count ≠ accuracy**; validation matters ([25]).
- **Best public references to study (legitimately):** Kemtai and Physitrack motion-capture pages, MedBridge self-guided demo, Kinotek sample report. Demos are mostly gated behind sales/email — an **authorized demo request** is the legitimate path to deeper UX reference ([13 research-access]).
- **Privacy bar:** "processing on-device, video not recorded" is table-stakes — bake into our design ([22]).

## Gaps
Sword + IncludeHealth not read (429 / DNS) — retry later. Competitor *workflows* beyond homepages (gated demos) remain [U].
