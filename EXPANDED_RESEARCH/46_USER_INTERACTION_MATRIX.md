# 46 — User Interaction Matrix

Each interaction: trigger → visible response → state transition → expected outcome. **Behavior not inferred from appearance alone** (Part 3): where only the control's presence is seen, behavior is tagged [U]/[I]. [P] pixel, [D] documented, [I] inferred, [U] unknown.

| # | Screen | Control | Trigger | Visible response | State transition | Outcome | Tag |
|---|---|---|---|---|---|---|---|
| 1 | Home | Start (playlist) | tap | opens preview | Home→Preview | start session | [P] |
| 2 | Home | Enso "Continue" | tap | opens Enso session | Home→Enso | start stim session | [P] |
| 3 | Home | profile/chat icons | tap | — | → account / messages | [I] | [P present] |
| 4 | Home | weekly-goal ring | passive | shows N/goal | — | motivation | [P] |
| 5 | ET Preview | Begin | tap | starts exercise 1 | Preview→Ex1 | — | [P] |
| 6 | ET Preview | exercise list item ⋮ | tap | menu | — | options [U] | [P present] |
| 7 | Session | pause glyph | tap | — | pause/resume | halt [I] | [P present], [U] behavior |
| 8 | Session | Motion Insights toggle | toggle | enables CV | — | form feedback | [D] |
| 9 | Session | Next movement | complete/tap | advance | Ex N→N+1 | progress | [D] |
| 10 | Session | difficulty rating | tap | capture | post-exercise | adapt intensity | [D] |
| 11 | Session | reload/swap exercise | tap | swap | within session | substitution | [P-listing] |
| 12 | Session | pain/health log | tap | capture | mid/post | tracking input | [V/D] |
| 13 | Session | Finish | end | summary | Session→Summary | complete | [D] |
| 14 | Movement Analysis | "Discuss your score →" | tap | — | → PT/My Care | clinician review | [P deck] |
| 15 | Movement Analysis | "Analyze another area" | tap | new analysis | → analysis | more ROM data | [P deck] |
| 16 | Video visit | mic/camera/flip/end | tap | call control | within call | manage call | [P] |
| 17 | Robin | text input + send | type/send | AI reply | within chat | guidance/escalation | [P] |
| 18 | Robin | thumbs up/down | tap | — | — | AI-quality feedback | [P] |
| 19 | Enso | intensity − / + | tap | % changes | within session | adjust stim (35–75% rec.) | [P] |
| 20 | Enso | "Deep" mode | tap | waveform select | — | change waveform | [P present], options [U] |
| 21 | Enso | pause | tap | — | pause/resume | halt | [P present] |

## Loading / empty / error / accessibility states [U / PROP]
- Hinge loading/empty/error states: **[U]** (not pixel-captured). Bytecode shows `ErrorModal`, `NotAvailableModal`, `SessionNotReadyModal`, `DeviceErrorBottomSheet` [B] — names only.
- Our app [PROP]: defined loading (skeletons), empty (first-session CTA), error (retry + offline queue), accessibility (screen-reader labels on every control, font scaling) — specified per screen in [42_SCREEN_BY_SCREEN_PRODUCT_SPEC] + [34_FEATURE_ACCEPTANCE_CRITERIA].

## Discipline
Rows tagged "[P present], [U] behavior" mean the control is visible but its action is not documented — we will NOT ship an assumption; behavior is defined in our own spec and validated by test.
