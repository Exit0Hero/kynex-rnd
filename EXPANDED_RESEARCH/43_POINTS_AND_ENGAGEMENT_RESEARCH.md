# 43 — Points, Scoring & Engagement Research

Evidence: pixel-inspected screens (Play session, Home; investor-deck Movement Analysis/HingeScore slide 32, 2026-12-01) + public text. Tags V-pub / I / U / PROPOSED.

## The metrics are DISTINCT systems (per Part 5 — do not conflate)
| Metric | What it is | Evidence | Scale/behavior |
|---|---|---|---|
| **Points** (e.g. "10 Points") | **motivational** per-exercise reward in a session | Play session screen [V-pub] | small integers accrued during a session |
| **Weekly goal** (e.g. "0/3") | sessions-per-week target + ring | Home screen [V-pub] | count vs goal (default 3/wk) |
| **Streak** | consecutive-week/day adherence | Home (flame icon), S3 [V-pub] | motivational |
| **Program Level** (e.g. "Level 2") | exercise difficulty tier of an ET session | Exercise Therapy screen [V-pub] | discrete levels; gates exercise selection |
| **Pain** (e.g. "Mild 3", "Moderate 5", "No pain 0") | **self-reported** symptom | Movement Analysis slide [V-pub] | ~0–10 self-report, separate from CV |
| **ROM (degrees)** (e.g. "148°", "56°", "+5") | **measured** joint range from CV | Movement Analysis slide [V-pub] | degrees + delta; percentile ("top 10%") |
| **HingeScore™** | **derived composite** progress score | slide 32, S3 [V-pub] | plotted over time with bands **Limited / Moderate / Strong / Exceptional**; "increased 24%"; a number (~56 shown) |
| **Achievements** | milestone badges | bytecode + S3 [V/V-pub] | motivational |

**Key finding:** Points ≠ weekly goal ≠ Level ≠ pain ≠ ROM-degrees ≠ HingeScore. Points/streaks/achievements/goals are **motivational/engagement**; **ROM-degrees and pain are inputs**; **HingeScore is a derived outcome-ish composite** (qualitative bands + percentile). None is stated to share a formula. HingeScore's exact inputs/weighting = **UNKNOWN** [U].

## Motivational vs clinical-outcome (per Part 5)
- **Motivational:** Points, weekly goal, streaks, achievements, program level progression. [I from UX]
- **Outcome-oriented:** HingeScore (tracked with PT "Discuss your score"), ROM, pain trendlines. [V-pub] — but **HingeScore is a product metric, not a validated clinical endpoint we can claim** [I]; Hinge's *clinical* outcomes are the published studies (68% pain reduction), separate from the in-app HingeScore.

## Relationships (observed/inferred)
- Completing exercises → earns **Points** + advances **weekly goal** + **streak** [I].
- Movement Analysis measures **ROM (°)** + user logs **pain** → feeds **HingeScore** trend; PT reviews ("Discuss your score") [V-pub].
- **Level** controls exercise difficulty; progression between levels is algorithm-driven (`UserPathway`) [I] — rules **UNKNOWN/clinician** [U].

## Our independent equivalent [PROPOSED]
- Keep the systems **explicitly separate**: engagement layer (points/streaks/goals/badges) vs measurement layer (reps/ROM/pain) vs our composite "progress index" (documented methodology, qualitative bands) — never marketed as a clinical outcome without validation ([23]).
- Our progress index inputs (ROM trend, adherence, reported pain) and weighting are **clinician-authored**, not copied from HingeScore (whose formula is unknown anyway). See [14_PROGRESS_AND_SCORING_SPEC].
- Gamification must not incentivize pushing through pain — "stop if pain" overrides points. [PROPOSED safety]
