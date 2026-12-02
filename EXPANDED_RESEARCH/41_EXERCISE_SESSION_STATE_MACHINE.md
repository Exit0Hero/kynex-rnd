# 41 — Exercise Session State Machine

States/transitions of a Hinge exercise session, from evidence. **Per Part 3, control behavior is NOT inferred from appearance alone** — each transition is tagged [P] pixel-seen, [D] documented, [I] inferred, [U] unknown, [PROP] our design. A control seen on screen (e.g. a pause glyph) is logged as *present*; its exact behavior is [U] unless documented.

## States (Hinge, evidence-based)
```
[Home: daily playlist card] --Start[P]--> [ET Session Preview]
[ET Session Preview: Level, duration, equipment, exercise list][P] --Begin[P]--> [Exercise N]
[Exercise N] loop over N=1..M:
   sub: instructions/demo [D] -> (Motion Insights toggle at start [D]) -> active exercise [P]
        active exercise shows: "N / M" progress[P], camera view[P], Points[P], pause control[P]
   --complete / Next movement[D]--> [Exercise N+1]
[Exercise M done] --Finish[D]--> [Session Summary][D] -> back to Home
```

## Transition table
| Trigger | Visible response | State change | Outcome | Tag |
|---|---|---|---|---|
| Tap **Start** (Home playlist) | opens session preview | Home → Preview | begin session | [P] |
| Tap **Begin** (preview) | starts first exercise | Preview → Exercise 1 | — | [P] |
| **Motion Insights toggle** at start | enables camera CV | within exercise | CV form feedback on | [D] |
| Exercise active | "N/M" counter, camera, Points, pause present | — | tracking | [P present]; exact rep/points logic [U] |
| Tap **pause** glyph | (present on session + Enso) | pause/resume [I] | halt/resume | [P present], behavior [I] |
| **Next movement** | advance | Exercise N → N+1 | next | [D] |
| Rate **Easy/Moderate/Hard** or **Too easy/Too hard** | difficulty capture | post-exercise [D] | adjusts intensity over time | [D] |
| **Skip / restart / switch-limb** | exercise control | within exercise [D-summary] | substitute/redo | [D] |
| **Reload/swap exercise** (new 2026) | swap exercise mid-session | within session | substitution | [P-listing "What's new"] |
| **Pain report** (health log) | capture pain | mid/post session | feeds tracking | [V/D] |
| **Finish** | summary | Exercise M → Summary | session complete | [D] |

## Unknowns (Part 3 compliance)
- Exact rep-counting trigger/threshold, points formula, hold-timer values, rest-period durations, pause behavior, substitution selection logic, post-session summary contents, camera-free fallback details — **[U]** (not pixel-documented). Do not assume from icons.
- **Camera-free alternative:** Motion Insights is a *toggle* [D], implying exercises run without CV when off, but the camera-free UX is **[U]**.

## Our independent session state machine [PROP]
PoseFit already scaffolds: permission → preview → camera session (pose + reps + status HUD) → check-in. Our FSM (states IDLE→DESCENDING→BOTTOM→ASCENDING→TOP for reps) is in [10_REPETITION_COUNTING_SPEC]. Our session flow: `playlist → preview(level/equipment) → per-exercise(demo→camera or camera-free→reps/ROM→feedback→rest) → check-in(difficulty+pain) → summary`. Each control's behavior is **our** defined spec, not inferred from Hinge. Camera-free mode = timed/guided without CV (explicit, accessible fallback).
