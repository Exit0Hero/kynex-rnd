# Statistical analysis plan v2 (pre-specification proposal)

**Status:** proposed before new v2 outcomes; not frozen or approved. It does not change protocol-v1 acceptance criteria.
No prospective participant data or engine results were analyzed to prepare it.

## Estimands and comparison

- Register one primary exercise, pose model, metric, direction, and minimal practically relevant difference before
  enrollment. The primary contrast is candidate minus baseline on the same recordings and model inputs.
- Treat participant as the independent sampling unit. Frames, reps, recordings, camera views, and sessions from one
  participant are nested observations, not independent samples.
- Keep paired baseline/candidate output for every recording. Report the paired per-participant difference and the full
  per-recording table (opaque IDs only), plus pooled descriptive totals.
- Use a two-sided 95% participant-cluster bootstrap confidence interval for the primary paired estimate. Resample
  participant clusters with replacement; carry all of a selected participant's recordings and both engine results
  together. Fix and record the random seed, bootstrap count, code digest, and interval method before unblinding.
- Do not infer clinical or population-wide efficacy from a rehabilitation engineering dataset.

## Sample-size justification

Do not select a sample size from the current v1 minimums or from observed v2 candidate outcomes. Before recruitment,
the independent statistician must document:

1. the single primary estimand and minimal relevant paired effect;
2. paired participant-level variance from an independent pilot that is not part of the prospective test cohort;
3. type-I error, target power, expected attrition, and any site/design effect;
4. the calculation and assumptions, with participant—not repetition—as the unit.

The helper `tools/statistics.py` includes the normal approximation
`n = ((z_(1-alpha/2) + z_power) * SD_cluster / delta)^2`, with a pre-specified attrition inflation applied after
rounding. It is a planning aid, not a substitute for review of the distribution, pilot quality, or a more appropriate
simulation. The independent statistician must approve the final sample-size calculation before enrollment.

## Multiplicity

- There is one confirmatory primary exercise/model/metric.
- All additional exercises, models, subgroup analyses, and secondary outcomes are explicitly secondary/exploratory.
- If confirmatory secondary hypotheses are approved before enrollment, apply Holm step-down adjustment across the
  complete pre-registered family and report raw and adjusted p-values/intervals.
- No exercise or model may be selected for reporting based on observed performance. Report every pre-specified
  comparison, including unfavorable and inconclusive results.

## Performance and matching

- Report per-participant and per-recording rep-event F1, count error, false cues, fault recall, measurable-frame
  proportion, and all pre-registered safety/quality metrics. Do not let participants with more recordings dominate
  the primary inferential analysis.
- Truth rep intervals use integer milliseconds, are chronological, non-overlapping, and bounded by measured video
  duration; malformed truth is rejected before matching. Adjacent intervals may touch at an endpoint.
- Preserve the versioned matching rule exactly for the analysis: midpoint matching, one-to-one, in time order, nearest
  midpoint first, with the frozen tolerance and side rule. Tolerance boundaries are inclusive. An engine event cannot
  match more than one truth event. Test exact lower/upper tolerance boundaries, equal-distance ties, sides, incomplete
  reps, duplicated events, and no-target events with synthetic fixtures.
- Do not modify the v1 matching rule or acceptance criteria in place. If v2 changes event semantics, it must be
  explicitly versioned and frozen before any v2 validation/test exposure.

## Missing and unmeasurable frames

- Retain every registered recording in the flow diagram and report missing media, unreadable frames, absent outputs,
  unmeasurable frames, and exclusions with pre-specified reasons.
- Do not impute missing pose or engine output as a successful measurement. The primary event metric is computed only
  from the pre-specified valid output domain, and the unmeasurable proportion is reported alongside it.
- Include a conservative sensitivity analysis that treats missing/unmeasurable opportunities as failures where the
  metric supports that interpretation. State when a metric cannot be evaluated because no valid frames exist.
- Report excluded/failed recordings by opaque ID and reason without opening or exposing sealed material in routine
  logs.

## Annotation

Only independently verified human annotations from eligible, authenticated reviewers may be counted as the primary
reference. At least 20% of recordings per split receive two independent reviews; discrepancies require signed
agreement or independent adjudication. Annotator identity, conflict checks, exposure declarations, and custody
records are validated before labels enter the scoring path. AI/automatic annotations, if collected, are never
reclassified as independent human truth.

## Helper boundaries

`paired_cluster_bootstrap`, `paired_cluster_sample_size`, `match_repetitions`, and `holm_adjust` are deterministic
synthetic-testable utilities. Their presence does not constitute a completed power analysis, a clinical analysis, or
a verdict on any engine.
