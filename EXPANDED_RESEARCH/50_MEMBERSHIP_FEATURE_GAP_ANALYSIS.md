# 50 — Membership-Feature Gap Analysis

Per membership-exclusive feature: known behavior · unknown behavior · evidence · independent implementation option. Tags V/V-pub/I/U; impl = PROPOSED.

| Feature | Known | Unknown | Evidence | Our independent option |
|---|---|---|---|---|
| **ET sessions (MSK)** | daily playlists, levels, equipment, named exercises, check-in | exact prescription/content per member | 32,44,47 (V/V-pub) | our catalog + session (08,10,41) |
| **Pelvic health program** | exists as distinct program (15 ops) | entire UX/content [U] | 47 (V name) | separate program module (PROPOSED, clinician) |
| **Pregnancy program** | exists (3 ops) | UX/content [U] | 47 | PROPOSED |
| **Perisurgical/post-surgical** | exists (4 ops) | protocols [U] | 47 | PROPOSED (clinician protocols) |
| **Pathways (acute/chronic)** | care plans per pathway | selection/progression algorithm [U] | 47, patent A | our progression engine (13) |
| **CV movement analysis** | on-device, ROM°, arc overlay, HingeScore | model, scoring formula [U] | 32,03 (V-pub) | MediaPipe + our ROM/score (11,14) |
| **HingeScore** | bands, trend, percentile | formula/inputs [U] | 32,43 | our progress index (14) |
| **Achievements/incentives/kit orders** | award/claim, user orders | rules, fulfillment [U] | 47 | our gamification + fulfillment (PROPOSED) |
| **Care-team messaging** | Stream chat, conversations | workflows, SLAs [U] | 47,18 | chat vendor + policy (16) |
| **Video consultations** | server-minted JWT, PiP+controls, pre-consult encounter | scheduling/provider matching [U] | 32,47 | video SDK + scheduling (16,42) |
| **Robin AI assistant** | chat, escalate-to-PT, thumbs feedback, multi-agent | models/prompts/guardrails [U] | 32,03 | our guardrailed assistant (15) |
| **Enso device** | app control, intensity/mode/timer, orders | BLE protocol [U] | 32,17 | generic BLE (no stim HW) (17) |
| **Notifications/reminders/weekly goals** | create reminder, weekly goal, streaks | rules [U] | 47 | our scheduler (PROPOSED) |
| **Educational library** | articles, read tracking | taxonomy/personalization [U] | 47 | our CMS (08,42) |
| **Feature gating/config** | server flags with config, configurable UI | flag logic [U] | 47 | our flags (Split/other) + remote config (PROPOSED) |

## Patterns
- **Every member feature's *content/decisions* are [U]** (server-side); only the *client shell* and the *on-device CV* are observable.
- Our build replicates the observable client half independently and **designs the server half from scratch** — we never need Hinge's server.
- The gap is "what content/rules/scoring Hinge uses," which is proprietary + clinician-owned — ours are independently authored ([37]) and may differ (and should, to avoid IP/clinical issues).

## Residual unknowns → [54_FINAL_UNRESOLVED_UNKNOWNS.md](54_FINAL_UNRESOLVED_UNKNOWNS.md).
