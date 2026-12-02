# REMAINING UNKNOWNS — Hinge Health research gaps

Consolidated after reading the user-manual, experience page, "What's new" (Nov 2026) article, investor deck (June 2026), and rnd.hingehealth.com. Each gap: status, why it matters, and the authorized way to close it. Patent landscape makes clean-room design + FTO review mandatory before building CV/scoring.

## A. Premises in the brief that are NOT supported by evidence (treat as open, not fact)
| Claim | Finding | Status |
|---|---|---|
| TrueMotion uses **87 body reference points** | **Resolved (EXPANDED_RESEARCH/03):** the 2021 wrnch acquisition PR says wrnch tracks "**87 unique points on the body**"; TrueMotion = acquired wrnch tech. But **no 2025/2026 source restates a point count** for current TrueMotion. | **VERIFIED as 2021 wrnch claim; current count UNKNOWN** |
| **Symmetry** is a measured metric | Not found anywhere. Confirmed functional metrics: ROM, Strength (NEW), Endurance (NEW), Balance. | **UNVERIFIED** |
| HingeScore is a defined/known score | Name + purpose confirmed; **formula, inputs, scale entirely undisclosed**. | Partially known; method **UNKNOWN** |

## B. Technical unknowns
| # | Unknown | Why it matters | How to close (authorized) |
|---|---|---|---|
| T1 | TrueMotion model, point count, 2D vs 3D, on-device vs cloud | Drives our CV fidelity target | Our own R&D; public CV literature; **cannot** extract theirs |
| T2 | HingeScore methodology | We must not clone it; need our own | Design our own composite; publish method |
| T3 | Functional-metric measurement methods (strength/endurance/balance from camera) | Clinical validity | Our own algorithms + clinical validation + literature |
| T4 | Progression/prescription algorithm | Core therapeutic logic | Clinician-authored rules |
| T5 | Robin multi-agent architecture, prompts, tool access, guardrails | Safety-critical | Design our own guardrailed assistant |
| T6 | GraphQL schema, backend services | Our backend is independent anyway | Design our own ([RESEARCH/04](RESEARCH/04-backend-data-storage.md)) |
| T7 | Enso BLE GATT/session protocol | Only if hardware in scope | Hardware vendor docs; else skip |
| T8 | Exact assessment items/scoring | Onboarding fidelity | Licensable PRO instruments + clinician |
| T9 | **Our build's native compile** (VisionCamera 4.7.3 / RN 0.88) | Blocks our own app | Finish U12 EAS build after quota reset ([POSE_APP_PLAN.md](POSE_APP_PLAN.md) §U12) |

## C. Clinical / regulatory unknowns (India-first)
| # | Unknown | How to close |
|---|---|---|
| C1 | DPDP Rules 2025 health-data specifics | Indian privacy counsel + current Rules text |
| C2 | Whether our app is SaMD vs general wellness (CDSCO) | Scope decision + regulatory counsel ([RESEARCH/14](RESEARCH/14-india-regulatory.md)) |
| C3 | Physiotherapist scope under Telemedicine Guidelines 2020 | Counsel; professional-council check |
| C4 | The 22 Hinge peer-reviewed articles (titles/designs) | Literature search (PubMed) for outcome benchmarks — *our* evidence base, not theirs |

## D. IP / legal unknowns (gating)
| # | Unknown | Action |
|---|---|---|
| IP1 | Scope of Hinge's **40 issued / 88 pending** patents (esp. CV motion analysis, scoring) | **Freedom-to-operate review by patent counsel before building M1–M3/M7.** Design clean-room; document independent derivation |
| IP2 | Which exact capabilities are claimed | Patent-counsel search on assignee "Hinge Health" |

## E. Access / research opportunities (status)
| Opportunity | Status |
|---|---|
| Product demo | Only a **sales** "Request business demo" + "Check eligibility"; **no patient sandbox or research access** offered publicly |
| R&D / API / developer access | **None public** (R&D site lists jobs + "academic partnerships" only, no program) |
| App-store screenshots (actual UI images) | Not machine-readable in research; view manually or via authorized walkthrough |
| Investor deck | Read (local pdftotext) — primary source for patents/metrics |

## F. Recommended next actions (research, not development)
1. **Do not adopt "87 points" or "symmetry"** — they're unverified; design our CV around measured needs (ROM/reps first).
2. **Patent FTO review** before any CV/scoring implementation (IP1).
3. Pull the **22 peer-reviewed studies** to build *our own* clinical-evidence base and outcome instruments (C4).
4. Make the **SaMD-vs-wellness scope decision** (C2) — gates everything clinical.
5. Finish **U12** compile (T9) when the EAS quota resets.

Nothing above is implemented. Full development remains paused pending your review of these gaps.
