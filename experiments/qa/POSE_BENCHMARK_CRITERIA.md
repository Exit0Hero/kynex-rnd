# Pose-model benchmark: frozen evaluation methodology (Agent D, independent QA; FROZEN by the coordinator 8 Dec 2026, before any candidate output was seen)

Applies to the isolated benchmark in `D:/dev/posebench` (workstream A). Once frozen by the coordinator, nothing below changes
after any candidate model output has been seen. A result that needs a rule change is reported as "not assessable", not re-scored.

## 1. What may and may not be claimed (there is no ground truth for landmark positions or joint angles)
- MAY claim (consistency, behaviour): detection availability; temporal stability (jitter) on still segments; anatomical
  self-consistency (bone-length constancy within a clip); left/right identity stability; agreement between models; speed
  on the stated machine and runtime. Evidence class: RECORDED VIDEO, no ground truth.
- MAY NOT claim: "more accurate", "closer to the true joint", any clinical angle validity, or phone performance from
  desktop timings. Agreement between models is not accuracy (models can share the same bias). Lower jitter is not accuracy
  (heavy smoothing lowers jitter and loses movement). Cross-view agreement of the same performance is a consistency proxy
  only, and only if synchronisation is established from the data, never assumed.
- Accuracy can only come from an external reference (goniometer protocol VP1, marker-based capture) or, for counting only,
  the owner's own counts. Until then every report carries "no ground truth" in its heading.

## 2. Required controls
- C1 Sealed data: Mendeley validation/test subjects 009, 015, 023, 024, 026 and held-out side-bend subjects 005-008
  (including `D:/dev/scratch-p2/devin/005|007|008_side.y4m`) are never opened, decoded, listed by content or hashed. The
  clip manifest is built from an allow-list of development subjects; the harness refuses (aborts, non-zero exit) any path
  matching a sealed subject. An access log of every opened file is saved with the results.
- C2 Frozen manifest before any run: clip list, SHA-256 of each clip, view group (front / diagonal / side), still-segment
  windows (for jitter) and the metric list with formulas and margins (section 3). Committed before the first model output.
- C3 Same input to every model: identical decoded frames (same decoder, same colour conversion), identical frame
  subsampling (the same frame indices, listed in the manifest; no per-model dropping), identical resolution handed to each
  model's own documented preprocessing, same person-detector/crop policy declared per model. Frames where a model returns
  no pose are counted as misses, never removed from the denominator.
- C4 Common landmark subset: the mapping of each model's keypoints to a shared set (shoulders, elbows, wrists, hips, knees,
  ankles) is frozen in C2. Metrics on landmarks a model does not output are "not available", not zero.
- C5 Reference: the MediaPipe variant the engine uses today is run through the same harness, same frames, same run.
- C6 Repeatability: every model is run twice; outputs must be identical, or the run-to-run spread is reported and any
  difference smaller than it is reported as "no difference".
- C7 Statistics at subject level: confidence intervals by bootstrap over subjects (not frames; frames within a clip are
  not independent). Results are reported per view group and overall; no subset is chosen after seeing results.
- C8 Personal recordings (owner's phone data) never leave the machine and are reported only as aggregates.

## 3. Pass/fail rules for promoting a model to an engine integration experiment
Promotion means only: permission for ONE isolated integration experiment in a separate worktree. It is not a replacement
decision. A model is promoted only if ALL hold:
- P1 C1-C8 were met (access log clean, manifest hash committed before the run, repeatability shown).
- P2 One primary metric was declared in C2 before the run, and the candidate is better than the reference on it overall
  with the 95% subject-bootstrap interval of the difference excluding zero, AND not worse in any view group.
- P3 Non-inferiority on every other frozen metric against the reference, margins frozen in C2 (proposed: availability no
  more than 1 percentage point lower in any view group; still-segment jitter and bone-length variation no more than 10%
  higher; left/right swap count not higher).
- P4 The model can run in the app's runtime class (browser: WASM/WebGPU or equivalent) and its desktop per-frame time p95
  is reported; phone latency is NOT assessed by the benchmark and remains a PHYSICAL item before any product claim.
- P5 Licence of weights and code permits the intended use (recorded, not assumed).
Any failed rule: not promoted; the report states which rule and the numbers. No margin, metric or clip set is changed to
let a model pass. The later integration experiment must itself pass `experiments/qa/evaluate_general.sh` (or criteria
frozen for it) and the owner's physical validation; benchmark results alone never change the engine.

## 4. Coordinator decisions at freeze (8 Dec 2026)
- Margins in P3 adopted as proposed (engineering, not clinical).
- Primary metric (P2): still-segment jitter of the common landmark subset, normalised by body height (formula fixed in
  the C2 manifest), because skeleton stability is the main known defect.
- Day-1 benchmark (workstream A) started before a manifest existed, so it cannot meet C2: its results are EXPLORATORY
  (ranking and feasibility only) and cannot promote a model. Promotion needs a re-run under a frozen manifest.
