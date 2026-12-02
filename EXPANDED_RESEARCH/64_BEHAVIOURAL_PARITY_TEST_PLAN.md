# 64 — Behavioural Parity Test Plan

A structured framework to characterize Hinge behavior **if authorized access is obtained** ([63]), and to compare our implementation. For each feature/module: observations, interaction sequence, inputs, expected outputs, state transitions, errors, measurements, comparison criteria. Use only authorized access; capture evidence ethically (no scraping protected APIs).

## Method (per feature)
Observe → script the exact user interaction sequence → vary inputs → record visible outputs + state transitions + errors → take measurements → compare to our implementation on defined criteria.

## Template
```
Feature:
Observations needed:
Interaction sequence (steps):
Input conditions (vary):
Expected visible outputs:
State transitions:
Error scenarios:
Measurements to collect:
Comparison criteria (ours vs theirs):
```

## Coverage — modules & programmes (all major)
### Onboarding & assessment
- Observe: eligibility flow, questions, ~10-min movement eval, goal set.
- Inputs: valid/invalid fields; different regions/goals.
- Outputs/states: branch to acute/chronic/self-start; baseline captured.
- Measure: #questions, instruments used (confirm CRAD/falls/etc. [62]), scoring shown.
- Compare: our onboarding completeness + instrument parity ([09]).

### Exercise session (highest priority)
- Observe: preview (level/equipment/list), countdown/getReady, camera readiness, body detection, skeleton overlay, rep counting, hold timers, rest periods, audio/haptic cues, points, pause/resume, skip, reload/swap, pain report, form feedback, difficulty rating, summary.
- Inputs: perform N clean/partial/fast reps; occlusion; loose clothing; seated/standing; mute audio; background the app.
- Outputs/states: per [41] FSM; rep count behavior; feedback triggers; completion copy.
- Measure: **rep accuracy vs ground truth, ROM degrees, latency/FPS, feedback timing, rest-threshold behavior** (compare to our local-algorithm hints [62]).
- Compare: our rep/ROM/quality accuracy ([10],[11],[12],[25]).

### Movement Analysis / HingeScore
- Observe: ROM arc, pain slider, result cards (degrees, pain, percentile), HingeScore chart/bands, "Discuss your score", "Analyze another area".
- Inputs: different ROM performances; repeated analyses.
- Measure: ROM-degree outputs, HingeScore change behavior, band thresholds.
- Compare: our ROM + progress index ([11],[14]) — methodology, not formula.

### Progression
- Observe: plan changes after difficulty/pain feedback over sessions.
- Inputs: rate too-easy/too-hard; report pain up/down.
- Measure: when it advances/holds/regresses.
- Compare: our rules engine ([13]).

### Coaching / messaging / video / Robin
- Observe: My Care flows, chat, appointment booking, video visit, Robin responses + escalation + thumbs feedback.
- Inputs: ask in-scope/out-of-scope/clinical questions to Robin.
- Measure: escalation triggers, refusal behavior, response grounding.
- Compare: our assistant ([15]), clinician workflow ([16]).

### Programmes (each): Acute, Chronic, Pelvic, Pregnancy, Peri/Post-surgical, Wellness, Prevention, Maintenance
- Observe: unique assessments (e.g. pelvic CRAD, surgery-likelihood [62]), journey, exercises, contraindications, clinician involvement.
- Measure: programme-specific flows + instruments.
- Compare: our programme modules ([57],[59]) — flag specialist/regulatory gaps.

### Device (Enso)
- Observe: pairing, intensity/mode/timer, efficacy survey.
- Measure: app-level controls only (no stimulation testing).
- Compare: our generic BLE ([17]).

### Cross-cutting: errors, loading, empty, accessibility, offline
- Observe each state ([62] copy); screen-reader behavior; offline handling.

## Evidence capture (ethical)
Screen recordings/screenshots of *your own authorized session only*; no capture of other members; no API interception; comply with ToS; store securely (no PHI of real people).

## Output
A behavioral-parity report comparing each feature; feeds the confidence matrix ([65]) and backlog ([61]).
