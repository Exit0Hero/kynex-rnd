# 51 — Research Simulator Architecture (PROPOSED, design only)

A **fully local, self-contained** simulator to evaluate our proposed equivalents of Hinge features — with its **own** auth, fictional accounts, and mock backend. **Never** touches Hinge's backend, credentials, code, or assets. Extends [RESEARCH/06-mock-auth-eligibility-design]. Status: DESIGN (not built; dev paused).

## Principles
- `localhost` only; no external network; no `*.hingehealth.com`.
- All identities/data fictional and authored by us (`mock-*`).
- Every simulated behavior is **labeled SIMULATED or PROPOSED** in the UI + logs.
- Mirrors **our** schema/flows (independently designed), not Hinge's.

## Components
```
research-simulator/            (local; Node + GraphQL Yoga/Express, or MSW in-app)
  auth/            mock OIDC + OTP -> mock JWT (our entitlement model, not insurance)
  seed/            fictional patients, plans, exercises, sessions (52)
  graphql/         OUR schema: onboarding, assessment, care-plan, playlist, session,
                   progress, messaging, assistant, device — returns seeded fixtures
  flags/           local feature-flag + remote-config stub (mirrors server-driven UI pattern)
  media/           our own demo media placeholders (no Hinge assets)
  harness/         scripted scenarios + equivalence tests (53)
client (our app / PoseFit)  -> points at simulator base URL via env
```

## Simulated feature coverage (all 17 requested)
| Feature | Simulator provides |
|---|---|
| Registration | mock sign-up + entitlement (matched/no-match) |
| Clinical onboarding | our questionnaire flow + safety screen |
| Baseline assessments | seeded assessment items (licensed PROs, 09) + CV baseline |
| Care plans | rules engine (13) over seed → plan fixtures |
| Daily playlists | generated from seed catalog (08) |
| Camera sessions | real on-device CV (PoseFit) against local plan — **not** simulated landmarks |
| Movement feedback | our Layer-1 rules (12) |
| Rep counting | our FSM (10) — real |
| Pain reporting | mock log endpoint |
| Progress tracking | seeded + computed trends (14) |
| Progression | rules engine (13) |
| Recovery scoring | our progress index (14) |
| Care-team messaging | mock chat threads (or vendor sandbox) |
| Video consultations | mock session + (optional) vendor sandbox JWT |
| AI assistant | our guardrailed assistant over our content (15), stubbed LLM in tests |
| Educational library | seeded articles (our content) |
| Connected-device | mock BLE device emulator (state only; no stimulation) |

## Key rule
Camera/pose/rep features use the **real** pipeline (no faked detections) — only the **backend content/state** is mocked. This matches the "no mock landmarks in production camera experience" rule from PoseFit.

## Safety/compliance
No PHI (fictional only); clearly watermarked "RESEARCH SIMULATOR — SIMULATED"; isolated from any real deployment. Data spec in [52](52_MOCK_PATIENT_DATA_SPEC.md); tests in [53](53_FEATURE_EQUIVALENCE_TEST_PLAN.md).
