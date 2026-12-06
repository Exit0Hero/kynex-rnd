# Kynex movement-engine validation protocol, version 1

Status: **frozen** (manifest/FREEZE.json). Written after the evidence audit of 2026-12-06
(`experiments/regression/audit_2026-12-06/AUDIT.md`), which found that earlier "held-out" data had been seen during
development, that benchmark exceptions had been added after failures were seen, and that ground truth was produced by
the same AI agent that developed the engine. Results produced before this protocol are historical
(`experiments/regression/`, see its STATUS.md). They are kept unchanged and are not evidence under this protocol.

The goal is a genuinely better rehabilitation movement engine, not better benchmark numbers. **No feature development
resumes until this protocol has been reviewed independently.**

## 1. Engines (requirements 1, 2)

| Role | Commit | Where |
|---|---|---|
| Reference baseline (original Kynex) | `351223142dd374979d1797a096601d0ff814f920` | upstream `Illuminidli/kynex` main; tag `validation/baseline-3512231` on the fork |
| Candidate as audited | `44f78bf6d134104fcab1f4fe5757d4640d04cbf2` | fork `Exit0Hero/kynex`; tag `validation/candidate-44f78bf` |

Both are pinned in `manifest/engines.json`. `tools/fetch_engines.sh` makes fresh clones and verifies the commits.
`evaluate.ts` refuses a checkout that is dirty, has untracked files, or sits at a different commit. The candidate is
not modified. Later work goes on new branches as new engine entries, in a new protocol version if this one
must change.

## 2. Ground truth (requirements 3, 4, 5)

Truth sources, and whether each one counts:

| `truth_source` | Produced by | Counted for accuracy (criteria v1) |
|---|---|---|
| `independent-manual` | a **human** reviewer working from the video and a blind package (§2.1) | **yes**: the only source that counts |
| `independent-ai-blind` | an AI reviewer working from the same blind package | no: reported separately |
| `ai-manual-not-independent` | the developing agent's own frame review (all pre-2026-12-06 "visual review") | no: historical only |
| `automatic` | any algorithmic reference (e.g. the hip-height counter) | no: reported separately |
| none | | recording excluded from every accuracy metric and listed by name |

### 2.1 Blind review

- `review/make_packages.py <split>` writes one package per recording. A package holds the video's URL, listed size
  and sha256, a neutral description of the movement, and the questions. The generator reads only the registry, and it
  refuses to write a package containing engine-output vocabulary. No package contains any engine's or pose model's output.
- The reviewer records, for each repetition:
  - start_s, end_s and side (the person's own left/right);
  - completed (yes/no);
  - end_position_reached (yes/no/unsure);
  - form_fault (yes/no/unsure), with notes.

  For each recording they also record faults_outside_reps and the movement they actually saw (`answers_template.csv`).
- The reviewer signs the independence declaration in `review/ingest.py`. `ingest.py` checks the package hash and
  writes `truth/independent/<recording>/<reviewer>.json`. It never overwrites a truth file.
- **Double review:** at least 20% of the recordings in each split are reviewed by two reviewers. A recording with two reviews counts only once an
  `adjudicated.json` exists, written by a third reviewer or by agreement. Disagreements are reported, not discarded.
- **Who may review:** reviewers must not have seen any engine, benchmark or pose output for those persons. The developing
  agent (Claude, in the sessions up to 2026-12-06) is not eligible as a reviewer for anything.

## 3. Splits by person (requirements 6, 7)

The split is per **person**. Every recording of a person (all exercises, views and pose models) is in that person's
split. It was fixed in `manifest/registry.json` by `tools/build_registry.py` **before** any validation/test person was
processed, and then frozen.

| Split | Persons | Why |
|---|---|---|
| dev | Mendeley 001–008, 010–014, 016–022; the project owner's phone recordings; every Wikimedia performer used or viewed | seen during development (audit evidence) |
| validation | Mendeley **009, 015** | never processed or viewed; first 2 in sha256 order |
| test (sealed) | Mendeley **023, 024, 026** | never processed or viewed; the rest of the sha256 order |
| excluded | Mendeley 025 (tricep only, no Kynex exercise); 2 Wikimedia clips with unknown performers | |

Before the freeze, the only operation ever run on the validation/test files was an OpenCV open/frame-count integrity check,
which displays nothing.

**Known limitation:** 2 validation and 3 test persons are a small sample, and they are healthy fitness participants, not
patients. Results on them are not clinical evidence. Larger validation/test sets must come from new persons who are
**registered** (a new protocol version with a new registry and freeze) **before** any of their recordings is processed.

**Pose logs for validation/test** are generated from `manifest/pipeline.json` only after `tools/verify_assets.py` passes.
They are written to `poselogs/<split>/` and are not opened, plotted or summarised except by `evaluate.ts`.
`pipeline/pose_batch.mjs` prints only frame counts.

## 4. Acceptance criteria (requirements 8, 9, 10)

`criteria/criteria.v1.json` is frozen. In summary:
- Per exercise, split and pose model (primary model `full`, `lite` evaluated separately), using only recordings in the
  camera view the exercise definition is written for (other views are reported separately), the harness computes:
  - rep-event F1 (500 ms matching tolerance);
  - total |count error|;
  - false fault cues (cues inside reps the reviewer judged fault-free);
  - fault-rep recall.
- **INSUFFICIENT_EVIDENCE** below the minimums (validation: 2 persons / 20 truth reps; test: 3 persons / 30 truth reps).
- **NON_INFERIOR** requires:
  - rep F1 ≥ baseline − 0.02;
  - count error ≤ baseline;
  - false cues ≤ baseline;
  - fault recall ≥ baseline − 0.05 (when there are at least 10 fault reps);
  - no single person's F1 more than 0.10 below the baseline.
- **SUPERIOR** = NON_INFERIOR plus at least one pre-specified gain:
  - F1 +0.05;
  - false cues ≤ 75% of the baseline's (when the baseline has ≥ 5);
  - fault recall +0.10.
- **No exceptions.** `evaluate.ts` rejects any criteria key it does not know, and any key that looks like a waiver
  (exception/allow/skip/below_baseline/max_missed...). It refuses to run if any frozen file's sha256 has changed.
- **Every failure is reported.** The output lists every recording and metric where the baseline did better, and every
  recording left out of accuracy (no truth, no log, not a Kynex exercise).

## 5. Test integrity (requirement 11)

`tools/crosscheck_tests.mjs <tests from> <source from>` runs one engine's unit tests against the other's source and
labels each failure **API-ABSENT** (missing export or function name: not evidence) or **BEHAVIOUR** (an assertion
failed). A test may be cited as showing that an engine behaves differently only if it is a BEHAVIOUR failure, and only
after reading it to make sure it is not relying on an option the other engine silently ignores. New regression tests
for engine comparison must use only the public API both engines share: `getExercise`, `ExerciseTracker`, `PoseSmoother`,
`framingFor` and the tracker events.

## 6. One change at a time (requirements 12, 13)

- `tools/isolate.sh <baseline> <dir> <commit...>` builds the baseline plus exactly one commit. `evaluate.ts` accepts it as
  `--engine variant:<commit>=<dir>` and re-checks it with git (its parent must be the baseline, and its patch-id must equal the commit's).
- A commit that does not apply alone is reported as CONFLICT. It is evaluated only together with its stated
  prerequisites, and that combination is named as such.
- A commit that bundles several changes (e.g. b9f5de0: side-view measurement + side choice + One Euro beta 2) must be
  split into single-change commits on a new branch before it is evaluated.

A change is **retained** only under `criteria.retention_rule`:
1. SUPERIOR on validation for at least one exercise.
2. NON_INFERIOR or INSUFFICIENT_EVIDENCE on every other exercise.
3. Then NON_INFERIOR on the sealed test split, which can be opened **once per engine commit and model**
   (`--unseal-test`; every opening is appended to `results/test_access_log.jsonl` before the run starts, and a second
   opening is refused).

Combinations of retained changes are evaluated again before they are merged. Each decision is written to
`decisions/<date>_<change>.md` with the result files and their sha256.

## 7. Drafts, claims and smartphones (requirements 14, 15)

- Every upstream and fork PR stays in **draft** until the protocol's test-split evidence exists and has been
  reviewed. On 2026-12-06, upstream #33 was found in "ready" state and converted back to draft. #34 and fork #10 are
  drafts.
- **No smartphone claims** until a recorded on-device test has been run: a pinned engine build on a named phone model,
  with its own protocol version and registered participants.
- **No clinical claims** until a clinical study exists. Desktop replay of video files is neither.
- A result may be cited only together with its result file, the frozen criteria hash, and the engine commits printed in its header.

## 8. Commands

See README.md (it is written for an independent reviewer and repeats every command).
