# 53 — Feature Equivalence Test Plan

For each feature: **publicly verified Hinge behavior** vs **our independently proposed implementation**, and how we test ours in the simulator ([51]). "Equivalence" = comparable capability, **not** identical behavior (theirs is largely [U]). Tags: V-pub/V, U, PROPOSED.

| Feature | Hinge (verified) | Our proposed | Test (simulator/device) |
|---|---|---|---|
| Registration | insurance/phone eligibility → match [V] | our entitlement + mock OTP | matched vs no-match UI; token refresh |
| Onboarding | ~10-min movement eval + weekly goal [V-pub] | our questionnaire + CV baseline + safety screen | flow completes; resumable; red-flag routes |
| Baseline assessment | balance assessment, surveys [V] | licensed PROs (09) + CV baseline | scoring deterministic on seed |
| Care plan | tailored pathway, daily playlist next day [V-pub] | rules engine (13) | plan matches rules for seed patient |
| Daily playlist | 10–15 min, ET + article [V-pub] | generated from catalog (08) | duration/variety constraints |
| Camera session | on-device CV, "3/6", points, pause [V-pub] | PoseFit real pipeline | ≥15fps, states ([41]) |
| Movement feedback | real-time form cues [V-pub] | Layer-1 rules (12) | cues fire on crafted poses |
| Rep counting | reps shown [V-pub] | FSM (10) | ±1/10 on fixtures |
| ROM | arc overlay, degrees [V] | our ROM (11) | MAE vs reference |
| Pain reporting | 0–10 slider [V] | mock log | logged + trended |
| Progress tracking | streaks, pain trend, HingeScore [V] | our index (14) | reproducible chart |
| Progression | adapts to feedback [V-pub] | rules (13) | progress/regress on seed feedback |
| Recovery scoring | HingeScore bands/percentile [V] | our index bands [U formula] | methodology documented, not copied |
| Care-team messaging | Stream chat [V] | vendor/mock chat | send/receive, escalation |
| Video consult | server JWT, PiP [V] | mock/vendor sandbox | join/leave stable |
| AI assistant | multi-agent, escalate-to-PT [V] | guardrailed assistant (15) | refuses diagnosis, escalates, audit log |
| Educational library | articles, read tracking [V] | our CMS | render + rating |
| Connected device | Enso control (intensity/mode/timer) [V] | mock BLE (no stim) | state sync only |

## Method
- **On-device CV features** (session/reps/ROM/feedback) tested for real on a device (not simulated detections) — simulator only mocks backend content/state.
- **Backend features** tested against the local mock with seeded fictional data ([52]).
- Pass criteria = acceptance in [34]/[25]; clinical rules gated by [37]; nothing marketed as validated without [23].

## Honesty
Where Hinge behavior is [U], the "comparison" states that and compares our *capability*, not a replica. We never assert our implementation matches Hinge's internal logic.
