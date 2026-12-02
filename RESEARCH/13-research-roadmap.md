# 13 — Evidence-Based Research Roadmap (remaining unknowns)

Prioritized plan to close the **[U]** unknowns ([07-uncertainty-register.md](07-uncertainty-register.md)). Each item: method, authorized source, effort, and what it unblocks. Nothing here requires unauthorized access to Hinge's protected services.

## Priority 1 — blocks MVP design decisions
| Unknown | Method (authorized) | Effort | Unblocks |
|---|---|---|---|
| U4 Rep/ROM/form algorithms | Our own R&D against public CV refs; validate vs recorded ground-truth | M | F4/F5 core engine |
| U6 Assessment items/scoring | Use published, licensable PRO instruments (NPRS, Oswestry, KOOS); clinician review | M | Onboarding/baseline |
| U5/U3 Plan & eligibility logic | Clinician-authored rules for our model (not Hinge's) | M | Prescription engine |
| App UI reference (observed screens) | View public app-store screenshots + request an authorized product demo | S | Screen specs fidelity |

## Priority 2 — needed before P1 features
| Unknown | Method | Effort | Unblocks |
|---|---|---|---|
| U8 Coaching/video workflows | Vendor docs (Stream/Daily/Twilio) + clinical policy design | M | Coaching/video |
| U2/U1 API schema & post-auth UX | Design our own GraphQL/REST; optional authorized Hinge demo for UX reference only | M | Backend + UX |
| U9 Data schema/retention/sync | Design our own; privacy review | M | Data layer |
| U11 a11y/perf metrics | Instrument our build on real devices | S | QA gates |

## Priority 3 — only if in scope
| Unknown | Method | Effort | Unblocks |
|---|---|---|---|
| U7 Enso BLE | Only if we ship hardware; else skip | H | Device feature |
| U10 Incentive mechanics | Design our own program | S | Gamification |
| U12 VisionCamera v4 vs RN 0.88 build | Run a real Android build (local SDK or EAS) | S | PoseFit/our build |

## Clinical/regulatory research (India-first) — see [14-india-regulatory.md](14-india-regulatory.md)
- Confirm current CDSCO MDSW guidance status (draft Oct 2025 vs finalized 2026) and whether our app is "general wellness" (out of scope) or SaMD.
- Confirm DPDP Rules 2025 specifics for health data, consent UX, and data-principal rights.
- Confirm whether/when a physiotherapist or RMP must be involved under Telemedicine Practice Guidelines 2020 for any guidance we present.

## Method discipline
Prefer: our own first-principles R&D, published literature, licensable instruments, vendor docs, and (optionally) an **authorized** Hinge demo for UX reference only. Never: traffic interception, schema exfiltration, or member-account access.
