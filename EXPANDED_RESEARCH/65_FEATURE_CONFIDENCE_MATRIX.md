# 65 — Feature Confidence Matrix

Every feature classified A–E (per Task 4). A feature can span classes (e.g. the *shell* is A while the *server logic* is D). "Primary" = the dominant class for build planning.

- **A** Directly observed + sufficiently understood.
- **B** Documented but not fully observed.
- **C** Technically identified (in APK), behavior unknown.
- **D** Proprietary/server-dependent — needs authorized access.
- **E** Independently implementable — needs clinical validation.

| Feature | Primary | Rationale |
|---|---|---|
| Navigation (Home/My Care/Progress/Library) | **A** | pixel-observed ([32],[40]) |
| Exercise session UI (3/6, points, pause, countdown, audio/haptic) | **A** | pixel + local strings ([32],[62]) |
| Rep counting / rest detection (local algorithm) | **A/E** | local algorithm hints observed ([62]); our impl needs validation |
| ROM measurement / arc overlay | **A/E** | observed ([32]); our impl validation ([11],[23]) |
| Error/loading/completion states | **A** | local copy observed ([62]) |
| Home dashboard (weekly goal, playlist card, Enso card) | **A** | pixel-observed ([32]) |
| Video visit UI | **A** | pixel-observed ([32]) |
| Robin assistant UI + escalation | **A/D** | UI observed ([32]); backend logic D ([15]) |
| HingeScore display (bands, chart, percentile) | **A/D** | display observed; **formula D** ([43]) |
| Exercise difficulty rating (too easy/hard) | **A** | item keys observed ([62]) |
| Questionnaires (CRAD, falls, Enso efficacy, surgery-likelihood) | **C/B** | item keys identified ([62]); wording/scoring/branching unknown |
| Onboarding / baseline journey | **B** | documented ([05],[10-min eval]); full flow not observed |
| Daily playlist generation | **B/D** | documented ([05]); selection logic server (D) |
| Care-plan / pathway | **D** | server; algorithm unknown ([47]) |
| Progression/regression logic | **D** | server ([13] is our proposed) |
| Personalization/recommendation | **D** | server |
| Content (videos/articles) via Contentful | **D** | server CMS ([62]) |
| Coaching / messaging workflows | **D** | server (Stream) |
| Scheduling / provider matching | **D** | server |
| Pelvic / pregnancy / peri-surgical / wellness / prevention / maintenance programmes | **C/D** | existence identified ([47],[57]); internals server/unknown |
| Achievements / incentives / kit fulfillment | **C/D** | ops identified; rules server |
| Enso device control (intensity/mode/timer) | **A/D** | UI observed ([32]); BLE protocol D ([17]) |
| Notifications / reminders / streaks | **A/C** | UI + ops; exact rules unknown |
| Movement-quality scoring (form) | **C/E** | identified ([62]); our impl needs data+validation ([12],[23]) |
| Accessibility | **A/E** | API usage observed; our impl |
| Offline/sync | **C/E** | identified; our impl |
| Backend / 281 operations | **C/D** | names identified ([56]); contracts unknown |

## Class rollup
- **A (observed+understood):** session UI, navigation, error/completion states, home, difficulty rating, Enso UI, video UI — the *client shell*.
- **B (documented, not fully observed):** onboarding journey, playlist cadence.
- **C (identified, behavior unknown):** questionnaires, programmes, 281 ops, achievements, movement-quality, offline.
- **D (server/proprietary — needs authorized access):** care-plan, progression, personalization, HingeScore formula, content, coaching/scheduling, programme internals. **Biggest bucket; [63]/[64] required.**
- **E (independently implementable, needs clinical validation):** our rep/ROM/quality/progression/scoring/assessments — the things **we build + validate** regardless of Hinge.

## Use
A/B features inform our UX fidelity. C/D features define the authorized-access research agenda ([64]). **E features are our actual build work** ([66],[61]) — independent of Hinge, clinically gated.
