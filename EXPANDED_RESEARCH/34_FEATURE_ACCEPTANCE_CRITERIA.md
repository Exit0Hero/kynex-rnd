# 34 — Feature Acceptance Criteria

"Done" definitions per feature, so a dev team isn't guessing. Each: functional criteria + test ref + review gate. **PROPOSED.** Ties to [27_FEATURE_PARITY_MATRIX] / [38_IMPLEMENTATION_TRACEABILITY_MATRIX] (later waves).

| Feature | Acceptance (functional) | Test | Gate before ship |
|---|---|---|---|
| Auth + entitlement | Sign in (email/OIDC/OTP); token refresh; entitlement gates content; errors handled | E2E vs mock; unit | Security review |
| Onboarding + baseline | Collect goals/pain/safety screen; resumable; produces baseline record | E2E; unit | Clinician sign-off of items |
| Camera + live preview | Permission flow; preview stable; AppState pause/recover; no-device + denied states | On-device ([25] tier 3) | U12 build |
| Pose + skeleton overlay | Real landmarks render; confidence gating; ≥15 fps mid device; CPU fallback | [25] tiers 2–4 | U12 build |
| Rep counting | ±1/10 reps; ≥95% exact clean; 0 phantom at rest; per-exercise params | [25] tier 5; unit fixtures | Clinician params ([37]) |
| ROM | trend repeatability ICC ≥0.8; MAE band met; disclaimer shown | [25] tier 5 | Clinician band; validation ([23]) |
| Movement quality | Layer-1 cues fire correctly on crafted poses; Layer-2 only after validation | unit + labeled set | Clinician rules + validation |
| Progression engine | Applies clinician rules; progress/regress on feedback; no auto clinical claims | unit | **Clinician authorship mandatory** |
| Progress + score | Charts render; our score reproducible + documented method | unit | Methodology review |
| Pain/symptom log | Logged, trended, export | unit | — |
| Reminders/streaks/achievements | Scheduled local + push; streak logic correct | unit | — |
| Educational content | Our content served; ratings | E2E | Clinical content review |
| Messaging (coach) | Send/receive; history; escalation path | E2E vs vendor sandbox | Clinical messaging policy |
| Video consultation | Join/leave; stable; India telehealth compliance | E2E | Regulatory ([RESEARCH/14]) |
| AI assistant | Scoped answers; refuses diagnosis; escalation; audit log | eval suite ([15]) | Safety review + clinician content |
| Connected device | Only if hardware in scope; BLE abstraction | HW lab | Regulatory (device) |
| Offline + sync | Read offline; write-queue replays; conflict rules | unit + E2E | — |
| Accessibility | WCAG 2.1 AA; screen-reader labels; font scaling | a11y audit | — |
| Security/privacy | Encryption in transit+rest; DPDP consent + rights; audit logs | pentest + review | Legal ([22],[RESEARCH/14]) |

**Global gates:** (1) engineering acceptance ≠ clinical validation; (2) any therapeutic claim → [23] + regulatory; (3) rep/form features → patent FTO ([24] IPR1); (4) only ✅-licensed deps ([36]).
