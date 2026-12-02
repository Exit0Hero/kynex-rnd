# 10 — Repetition Counting Specification (PROPOSED, independent)

Our own algorithm. Extends PoseFit's `RepCounter` plan. All content is **PROPOSED** (our design) except noted research references. Requires clinician sign-off on per-exercise parameters ([37]).

## Approach: joint-angle finite-state machine (on-device, no ML)
Chosen over learned counters (TransRAC/RepNet are server-class, heavy, license-ambiguous) because it is on-device, deterministic, explainable, and unit-testable. Research refs: classic peak/valley detection + hysteresis [I]; TransRAC density-map as a future server option [V].

## Per-exercise config (clinician-authored)
```
exercise_rep_config = {
  id, name, region,
  primary_angle: { vertex, a, b },     # 3 MediaPipe landmark indices
  down_enter_deg, up_enter_deg,        # hysteresis thresholds (enter != exit)
  min_rom_deg,                         # minimum excursion to count a rep
  min_dwell_ms,                        # min time in a phase (anti-jitter)
  min_visibility,                      # gate frames below this
  tempo: { concentric_ms, hold_ms, eccentric_ms }  # optional target
}
```

## State machine
`IDLE → DESCENDING → BOTTOM(hold) → ASCENDING → TOP` → count 1 rep on a full cycle meeting `min_rom_deg` + `min_dwell_ms`, both endpoints above `min_visibility`.
- Hysteresis: separate enter/exit thresholds reject jitter.
- Movement gate: suppress counting when windowed landmark variance indicates rest (anti-noise).
- Partial reps (ROM < min) are detected but not counted; surfaced as feedback.

## Outputs per rep
`{ index, rom_deg, concentric_ms, hold_ms, eccentric_ms, peak_angle, min_angle, quality_flags[] }` → feeds progress + movement-quality ([12](12_MOVEMENT_QUALITY_SPEC.md)).

## Tempo / hold detection
Phase timers from state dwell; compare to `tempo` targets; flag too-fast/too-slow (common rehab error). Isometric holds counted by time-in-BOTTOM ≥ target.

## Accuracy target & test (see [25](25_TESTING_and_benchmarking))
- Acceptance: **±1 rep over a 10-rep set (OBO-style), ≥95% exact on clean sets**; reject phantom reps at rest.
- Tests: synthetic landmark fixtures (PoseFit pattern) for clean/jittery/partial/occluded sequences; replay of recorded real sessions; per-exercise.

## Known limits / unknowns
- Bilateral/alternating exercises need per-limb tracking [PROPOSED].
- Fast/ballistic or small-ROM moves are harder for threshold methods [I] → candidate for a learned counter later.
- Parameters are **not valid until clinician-reviewed** per exercise ([08_EXERCISE_LIBRARY_SPECIFICATION], [37]).
