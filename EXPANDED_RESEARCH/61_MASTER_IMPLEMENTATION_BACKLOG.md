# 61 — Master Implementation Backlog

Prioritized, gate-aware backlog derived from the whole programme. Not a commitment to build — development starts only after review + Phase-0 gates ([28]). P0=MVP, P1=next, P2=later; each item notes its gate.

## P0 — Gates (do first, non-code)
- [ ] G1 Clinical scope decision (wellness vs SaMD) — [RESEARCH/14]
- [ ] G2 Patent FTO (rep/form/scoring) — [24]
- [ ] G3 Instrument + dataset + model-weight licensing confirmation — [36],[09]
- [ ] G4 U12 native build proven (VisionCamera v4/RN0.88 or alt) — POSE_APP_PLAN
- [ ] G5 Clinician lead + sign-off register opened — [37]

## P0 — MVP build (after gates)
- [ ] Auth + entitlement + consent/data-rights — [19],[22]
- [ ] Onboarding + baseline (licensed PROs) + safety screen — [09],[37]
- [ ] Exercise catalog (seed regions, clinician-authored) — [08],[31],[37]
- [ ] Camera session: pose + rep FSM + ROM + basic cues + camera-free — [10],[11],[12],[06] (PoseFit base)
- [ ] Pain log + progress + our index (non-claim) — [14]
- [ ] Notifications/reminders; accessibility (WCAG 2.1 AA) — [21]
- [ ] Minimal backend + DB + offline queue — [19],[20]
- [ ] Research simulator (dev/test) — [51],[52],[53]
- [ ] Validation tiers 1–3 (measurement/safety/usability) — [23],[25]

## P1
- [ ] Coaching chat + video (telehealth-compliant) + clinician console — [16] (gate: telemedicine [RESEARCH/14])
- [ ] AI assistant v1 (guardrailed) — [15] (gate: safety)
- [ ] Content library + CMS; dynamic config/server-driven UI — [08],[58]
- [ ] Achievements/incentives/kit fulfillment — [43]
- [ ] Offline sync hardening; observability; feature flags
- [ ] Progression engine (clinician rules) — [13],[37]

## P2 (each separately gated)
- [ ] Specialist programmes: pelvic / pregnancy / perisurgical (specialist clinician + regulatory) — [57],[23]
- [ ] Prevention / maintenance tiers
- [ ] ML personalization (post-validation)
- [ ] iOS parity; markets beyond India
- [ ] Connected device (cleared TENS only) — [17] (gate: regulated)

## Continuous
- [ ] SBOM + license CI; security/privacy reviews; patent re-check per new CV/scoring feature; clinician sign-off per clinical rule; re-score readiness [55].

## Open research (not blocking P0 gates but valuable)
- [ ] Capture remaining 16 Play + App Store + Wayback screenshots — [32],[45]
- [ ] Retry Sword/IncludeHealth via Crunchbase/Wayback — [18]
- [ ] Verify ODI/KOOS/HOOS/DASH/NDI + PROMIS digital licensing — [09]
- [ ] Authorized demo / member access pursuit — [49]
