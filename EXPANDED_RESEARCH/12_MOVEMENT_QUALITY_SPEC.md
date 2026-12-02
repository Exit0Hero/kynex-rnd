# 12 — Movement-Quality Specification (PROPOSED, independent)

Our own form-assessment design. **PROPOSED**; every rule/threshold is a placeholder requiring clinician authorship + validation ([37], [23]). Output is **guidance, not diagnosis**.

## Two layers
### Layer 1 — rule-based form checks (MVP, on-device, explainable)
Per exercise, clinician-authored rules on secondary angles/alignment, each firing a short cue when exceeded for N consecutive frames (debounced). Examples (illustrative, not validated):
- Squat: trunk-lean angle within band; knee-valgus (knee medial to ankle in coronal); depth = knee ROM ≥ target.
- SLR: keep knee near-extension; hip-flexion ≤ target.
- Shoulder abduction: avoid shrug (shoulder-elevation proxy); keep elbow extension.
Config:
```
form_rule = { id, exercise_id, measure, comparator, threshold, frames_to_trigger, cue_text, severity }
```
Outputs `quality_flags[]` per rep (fed from [10](10_REPETITION_COUNTING_SPEC.md)).

### Layer 2 — learned quality score (later, validated)
A regression (0–1) over the rep's pose trajectory, e.g. per-frame joint-angle MAD vs a reference, or DTW distance to a clinician-captured template.
- Research refs: **Transformer_Rehabilitation** (MIT, quality 0–1, Kinect/UI-PRMD joints, ~1.34 ms/frame CPU) [V] — needs **retraining/retargeting to MediaPipe-33** and our own labeled data; **UI-PRMD** (public domain, has correct/incorrect + quality scores) usable to prototype [V].
- Hinge analog: patent Family B uses a **state machine + template-matching distance to a PT's expert video** [I] — our Layer 2 is independently designed; template approach is patent-adjacent → FTO ([24] IPR1).

## Reference templates
Captured from **our** clinicians (consented), per exercise, as joint-angle trajectories — not copied from Hinge. Stored with the exercise.

## Outputs
`{ rep_index, score_0_1 (Layer2), flags[] (Layer1), worst_cue }` → session feedback + progress.

## Safety
- Never diagnose; cues are movement guidance. "Stop if pain" overrides all. Contraindication/red-flag handling lives in prescription ([13]) and onboarding safety screen.
- Low-confidence frames excluded from scoring.

## Unknowns
- Which form errors matter clinically per exercise, and their thresholds: **clinician-authored only** [U].
- Layer-2 accuracy vs clinician grading: **UNKNOWN until validated** on our labeled data [U].
