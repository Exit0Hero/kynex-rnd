# 13 — Progression Engine Specification (PROPOSED)

How our app selects, orders, progresses and regresses exercises. **Entirely PROPOSED; every rule is clinician-authored ([37]).** Not a clinical prescription until signed off. Hinge analog: patent Family A (prescription) + `UserPathway` — we design independently (FTO: [24] IPR2).

## Inputs
- Onboarding: region(s) of focus, goals, baseline assessment (09), red-flag screen (37), ability level.
- Ongoing: per-session difficulty rating (Easy/Moderate/Hard), reported pain, adherence (weekly goal/streak), measured ROM/rep trends (10,11).

## Engine (rules-based v1)
```
plan = selectExercises(region, goals, ability, contraindications)   # clinician rule tables
order = sequence(plan, warmup→main→cooldown)
dailyPlaylist = pick(plan, target_duration≈10-15min, variety)
after each session:
  if pain_up or difficulty=Hard repeatedly -> REGRESS (easier variant / lower target)
  if difficulty=Easy + ROM/rep targets met + no pain -> PROGRESS (harder variant / higher target / next Level)
  else HOLD
guardrails: never progress through rising pain; respect nextEligibleDate-style cadence; cap weekly load
```

## Levels
Discrete difficulty tiers (Hinge shows "Level 2"); each exercise has variants mapped to levels. Progression between levels is clinician-gated, not purely metric-driven. [PROPOSED]

## Substitutions
Swap an exercise for a clinician-approved equivalent (same target, different position/equipment) on user request or when flagged (pain, can't perform, no equipment). [PROPOSED]

## Safety overrides (clinician-authored, mandatory)
- "Stop if pain" halts and offers regress/skip + (if severe/red-flag) routes to care team.
- Flare-up handling: temporary de-load.
- Red-flag answers during use → stop + refer ([37]).

## Outputs
Daily playlist; per-exercise targets; progression decisions logged with rationale (auditable). Feeds progress/score (14).

## Unknowns / dependencies
- Hinge's actual progression algorithm: UNKNOWN (server-side) — we don't need it; ours is independent.
- All rule tables, thresholds, variant maps: **clinician-authored before production** ([37]). ML-based personalization only after clinical validation ([23]).
