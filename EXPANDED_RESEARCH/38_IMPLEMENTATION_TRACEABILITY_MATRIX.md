# 38 — Implementation Traceability Matrix

Each capability → research evidence → spec doc → acceptance/test → gate. Ensures nothing is built without evidence, spec, test, and gate. (Capability IDs from [27]/MASTER_FEATURE_MATRIX.)

| Capability | Evidence | Spec | Test/acceptance | Gate |
|---|---|---|---|---|
| Auth/entitlement | 02,47 | 19,22 | 34,53 | security |
| Onboarding/baseline | 05,09 | 09,35 | 34,53 | clinician 37 |
| Exercise catalog | 44,31 | 08,31 | 53 | clinician 37 |
| Camera pose | 03,33 | 06,33 | 25 | U12 build |
| Rep counting | 32,47 | 10 | 25,34 | clinician params |
| ROM | 32,03 | 11 | 23,25 | validation 23 |
| Movement quality | 32 | 12 | 25,53 | clinician 37 |
| Progression | patent A,47 | 13 | 53 | clinician 37 |
| Progress/scoring | 32,43 | 14 | 53 | validation 23 |
| Pain tracking | 32 | 14,20 | 34 | — |
| Engagement | 32,43 | 43 | 34 | safety |
| Coaching/messaging | 47,18 | 16 | 53 | telemedicine 14 |
| Video visits | 32,47 | 16 | 53 | telemedicine 14 |
| AI assistant | 32,03 | 15 | 15,34 | safety 37 |
| Content library | 47 | 08 | 53 | content review |
| Notifications | 47 | 42 | 34 | — |
| Device (BLE) | 17,32 | 17 | — | regulated |
| Dynamic config | 47,56 | 58,59 | — | clinician 37 |
| Backend/DB | 56,48 | 19,20 | — | build |
| Security/privacy | — | 22 | pentest | legal 14 |
| Accessibility | 32 | 21 | a11y 34 | — |
| Offline/sync | 47 | 19,20 | 34 | — |

## Use
A feature may enter development only when its row has: evidence ✓, spec ✓, test plan ✓, and its gate cleared. Status tracked in [55]; backlog in [61].

## Gaps flagged
Rows with "clinician 37" / "validation 23" / "telemedicine 14" / "U12 build" / "FTO 24" are **not clear** — those gates are open. See [60] audit.
