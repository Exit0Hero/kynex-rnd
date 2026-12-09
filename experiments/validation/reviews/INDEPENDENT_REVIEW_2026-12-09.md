# Independent Kynex Movement Engine Validation Protocol Review

**Review date:** 2026-12-09  
**Repository:** `Exit0Hero/kynex-rnd`  
**Branch reviewed:** `research-experiments`  
**Exact branch commit reviewed:** `987709977e0bf18301b2966da62e8b79bbfc2415`  
**Scope:** `experiments/validation/` and the referenced historical evidence audit  
**Verdict:** **REJECTED**  
**Development authorization:** **Experimental feature development must not resume.**

## 1. Reviewer independence declaration

I acted as an external, read-only methodology and software-control reviewer for this review. I did not participate in Kynex feature development, did not inspect engine predictions or pose logs for validation/test participants, did not open or download the sealed test videos, and did not create or alter ground truth. I reviewed protocol text, manifests, source code for validation controls, test definitions, package indexes, and the historical evidence audit only.

This is an AI-assisted repository review, not a declaration by a named human auditor or a substitute for an independently appointed human reviewer. The repository's independence declaration is a self-attestation; this review does not certify the identity, qualifications, conflicts, or actual viewing history of any future annotator.

## 2. Repository identity and scope

The branch lookup identified `research-experiments`. The branch ref resolved to commit:

`987709977e0bf18301b2966da62e8b79bbfc2415`

The commit message describes a correction to `tools/fetch_engines.sh` for carriage returns emitted by Windows Python. This is the exact repository state used for this review. The branch may advance after this report is committed; this review remains pinned to the SHA above.

Files reviewed included:
- `PROTOCOL.md`, `README.md`, `manifest/FREEZE.json`;
- `criteria/criteria.v1.json`, `manifest/registry.json`, `manifest/engines.json`, `manifest/pipeline.json`, dataset source listing;
- `tools/evaluate.ts`, `tools/lib.ts`, self-tests, engine-fetch, asset-verification, registry-build and cross-check scripts;
- blind package generator, ingest script, validation/test package indexes, pose batch runner;
- `experiments/regression/audit_2026-12-06/AUDIT.md`.

No sealed video, validation/test pose log, engine prediction, or ground-truth file was opened.

## 3. Frozen protocol checksum verification

The freeze manifest states `frozen_at = 2026-12-06T04:05:31+00:00` and declares SHA-256 digests for 14 protocol inputs.

**Result: NOT VERIFIED.** I retrieved the manifest and the listed source files through the GitHub repository connector, but the available execution environment did not provide the byte-preserving hashing/runtime facilities needed to independently recompute the SHA-256 digests from the exact Git blobs. A local Git clone was also attempted, but outbound network resolution was unavailable. I therefore do not claim that the checksums match.

The manifest itself is not self-authenticating: its own bytes are not included in its `files` map. The README separately instructs reviewers to confirm that `manifest/FREEZE.json` has exactly one introducing commit. That Git-history check was not executed. The manifest's stated hashes and the existence of a freeze timestamp are not equivalent to an independently completed checksum verification.

This is a blocking verification gap, not evidence that a frozen file was modified.

## 4. Tests and commands

### Executed

- Read the branch-specific README and inspected the source of the listed permitted verification scripts.
- Retrieved the branch ref and the exact commit metadata.
- Attempted a local `git ls-remote` to enable the documented clean-checkout test procedure; it failed because the execution environment could not resolve `github.com`.

### Not executed

The documented runtime commands were **not run**. In particular:
- `node --test experiments/validation/tools/selftest.test.ts`;
- `tools/fetch_engines.sh ... --install`;
- evaluator refusal checks for sealed test access and dirty engine trees;
- validation evaluation expecting no verdict without independent truth;
- `tools/crosscheck_tests.mjs`;
- package-generation and package-leakage grep;
- the documented Git history and freeze checksum commands;
- pipeline asset verification.

The README states that 16 self-tests are expected to pass and describes expected refusal outputs. Those are repository-authored expectations, not results independently reproduced in this audit. Consequently, no runtime pass/fail claim is made.

## 5. Methodological strengths

1. **Historical evidence is explicitly retracted.** The protocol separates pre-freeze results from protocol-v1 evidence and acknowledges earlier held-out contamination, post-hoc benchmark exceptions, and non-independent ground truth.
2. **Person-level splitting is the right unit.** All recordings for a listed person are assigned to one split; deterministic SHA-256 ordering is used for unseen Mendeley participants.
3. **Engine pinning is specified.** Baseline and candidate commits are named; the evaluator checks exact commit identity and clean working trees.
4. **Acceptance criteria are frozen and strict in intent.** The criteria define metrics, evidence minimums, non-inferiority/superiority rules and a no-waiver policy.
5. **The evaluator uses a common public API.** It imports the actual pinned engine checkout rather than a copied implementation.
6. **Synthetic harness tests are useful.** The test file covers matching, incomplete repetitions, cues, aggregation, per-person regression, criteria keys and freeze mismatch.
7. **The pose pipeline is described as fixed and upstream of both engines.** Asset digests and known desktop-vs-phone limitations are documented.
8. **No clinical or smartphone claim is authorized by desktop replay.** This is an appropriate scope limitation.

These are meaningful design strengths. They do not offset the blocking defects below.

## 6. Findings by severity

### CRITICAL

**C-01 — Blind annotation leaks the dataset's good/bad label.**  
`review/make_packages.py` places the original dataset filename in each package's `video.file`. The source filenames encode labels such as `good` and `bad` (for example, `subject_009_abs_bad_front.mp4`). The package also explicitly tells the reviewer that the filename carries the dataset's good/bad label. The reviewer is therefore not blind to a potentially influential quality label. The self-check only scans for engine-output vocabulary; it does not remove or mask dataset labels. This creates avoidable expectation and classification bias in manual form-fault and completion annotation.

**C-02 — Ingestion does not enforce the claimed reviewer independence or double-review design.**  
`review/ingest.py` accepts a reviewer-supplied ID, role and a declaration string containing a required sentence. It does not authenticate reviewer identity, establish that the reviewer is not the developer or project owner, check conflicts, record an independently controlled assignment, or verify that the reviewer has not seen outputs. The evaluator accepts one truth file as sufficient. The stated minimum of 20% double-reviewed recordings is not enforced by ingestion or evaluation. The adjudication flag merely writes `adjudicated.json`; the script does not require two source reviews, prove a third reviewer performed adjudication, or verify agreement. This means the core independence and adjudication requirements are policy statements, not enforced controls.

**C-03 — Ground-truth files are trusted without end-to-end provenance validation.**  
The ingest script verifies the package hash against the package index, but it does not verify the actual video bytes against the recorded video SHA-256. It copies the expected video hash from the package. In `evaluate.ts`, truth loading checks only whether files exist and whether multiple files have an adjudicated file; it does not validate truth schema, truth-source/reviewer-kind consistency, package hash, video hash, reviewer declaration, timestamps, rep ordering/overlap, or adjudication provenance before counting the truth. A hand-created or malformed file placed in the truth directory can therefore be treated as independent-manual truth. This is a critical provenance and validity failure.

### HIGH

**H-01 — Test split is not operationally sealed from source-data access.**  
The test registry, public dataset listing, source URLs, participant IDs and pre-generated test annotation package index are present in the repository. The evaluator's `--unseal-test` guard controls one evaluation code path; it does not prevent a developer or agent from downloading and viewing the public source videos outside the harness. The protocol's historical claim that test persons were never viewed is not technically enforceable by this repository. The word “sealed” should not imply access control that does not exist.

**H-02 — Test-access single-use protection is race-prone and is not a security boundary.**  
The evaluator reads the access log, checks for a prior run, and then appends a record. There is no exclusive lock or atomic compare-and-set around the check-and-append sequence. Two concurrent evaluator processes can both pass the check and start runs. In addition, the access log is a mutable repository file rather than an independently controlled, append-only audit service. The current mechanism is useful bookkeeping but cannot guarantee exactly-once access under concurrency or against repository-owner alteration.

**H-03 — Freeze verification does not establish repository-history integrity.**  
`verifyFreeze` verifies the listed file digests. It does not establish that the freeze manifest was introduced in exactly one commit, that the freeze commit is an ancestor of the reviewed branch, or that no alternate history/manifest was substituted. The README documents a separate Git-log check, but the evaluator does not perform it. The audit did not execute that check either.

**H-04 — The registry's split assignment is deterministic but its pre-exposure timing is not independently evidenced.**  
The registry builder encodes a sensible split algorithm and a written account of prior exposure. The manifest does not itself prove when each validation/test source was first accessed, nor provide independently controlled access logs. This matters because the prior audit documents that earlier “held-out” designations were assigned after exposure. A reproducible hash ordering cannot repair a contaminated pre-registration history.

**H-05 — Evaluator input validation is incomplete.**  
The evaluator does not fully validate truth objects or check that each truth's `recording_id` matches its directory/registry entry, that `exercise_confirmed` is compatible with the registry exercise, or that truth times are bounded by the source recording duration. The ingest script validates some CSV fields but permits a declaration to be self-supplied and does not independently validate the source asset. This leaves paths for inconsistent or fabricated annotations to enter scoring.

### MEDIUM

**M-01 — Acceptance is based on pooled point estimates with minimal per-person protection.**  
The evaluator pools repetitions across recordings for F1 and uses absolute count-error totals. It adds a per-person F1 guardrail, which is helpful, but does not calculate confidence intervals, paired uncertainty, bootstrap intervals clustered by participant, or a pre-specified statistical test. Repetitions within one person and multiple recordings/views are correlated; they are not independent observations.

**M-02 — Evidence minimums are too small for stable generalization claims.**  
Two validation participants and three test participants are not enough to characterize between-person variability across movement execution, body habitus, camera placement, disability, age, sex, or clinical populations. The protocol acknowledges this limitation, correctly says the sample is not clinical evidence, and sets low thresholds as a minimum operational gate. Passing those thresholds must not be described as broad generalization or clinical validation.

**M-03 — The per-exercise/per-model decision family has no multiplicity plan.**  
The protocol evaluates several exercises and two pose models, while superiority can be declared if any one pre-specified gain is achieved. No family-wise error or false-discovery strategy is stated. The rule is deterministic but can increase the chance of a chance-positive result across multiple comparisons.

**M-04 — Matching and event semantics need independent specification tests.**  
The midpoint matching rule and 500 ms tolerance are explicit, and basic cases are covered by self-tests. However, edge cases such as overlapping incomplete/complete truth intervals, repeated ambiguous events, out-of-order or overlapping truth annotations, and events exactly on interval boundaries are not comprehensively specified or tested. The current algorithm can classify an engine event as ignored when it overlaps an incomplete truth interval and no unused completed target is selected; complex overlapping annotations should be rejected or resolved before evaluation.

**M-05 — Dataset labels and source selection may influence reviewer judgments beyond C-01.**  
The package includes the source filename, movement description and primary/secondary designation. The explicit good/bad filename leak is the most direct issue; the other metadata should be minimized and justified in a blinded annotation design.

### LOW

**L-01 — Package-generation and runtime checks are described but were not reproduced.**  
The README's expected outputs are useful operational documentation, but until a clean-room run is recorded, they remain unverified.

**L-02 — Freeze manifest is not self-hashed.**  
The manifest's trust anchor must be established through a signed/tagged freeze commit or an external immutable record. Omitting the manifest from its own file map is not by itself a defect if the commit is independently anchored, but no such anchoring was verified here.

## 7. Bias and leakage assessment

Identified or plausible risks:

- **Direct label leakage:** original good/bad quality labels remain in filenames presented to annotators.
- **Reviewer self-selection/self-attestation:** no independent reviewer identity, conflict, assignment or output-exposure verification exists in the tooling.
- **Annotation provenance substitution:** evaluation trusts JSON truth files without end-to-end source and reviewer verification.
- **Public test data:** public video URLs and test IDs mean test access cannot be prevented by a CLI flag.
- **Historical exposure risk:** the earlier audit documents real contamination; the new split design is an improvement but depends on unverified historical non-exposure.
- **Selection/generalization bias:** dataset participants are healthy fitness performers; mapped movements are a narrow subset; only front view is verdict-bearing; other views are secondary.
- **Potential label/quality confounding:** the dataset's good/bad categories are video-level labels and should not be allowed to shape repetition-level fault judgments.

No engine predictions or held-out pose outputs were inspected in reaching these conclusions.

## 8. Statistical validity and interpretation

The current criteria are a deterministic engineering acceptance rule, not a statistically powered demonstration of superiority. Pooled F1 and absolute count error can be dominated by participants with more repetitions or recordings. The per-person 0.10 F1 guardrail partly mitigates this but does not provide uncertainty bounds. Repeated recordings from the same person and multiple views are clustered. Minimum counts of 20/30 repetitions do not solve the small number of independent participants.

Before any claim of generalizable improvement, the protocol should define participant-clustered confidence intervals, paired candidate-baseline comparisons, a sample-size rationale, multiplicity handling across exercises/models, and a rule for missing/unmeasurable frames. Report per-person and per-recording distributions, not only pooled totals. Clinical validity requires a separate prospective clinical study with an appropriate reference standard and population.

## 9. Required corrective actions

The following are required before a new independent approval review:

1. Regenerate annotation packages with opaque recording IDs and neutral filenames. Remove good/bad labels and other quality proxies from the annotator-facing package. Keep the ID-to-source mapping outside annotator access.
2. Implement independently managed reviewer identities and assignment records. Explicitly prohibit the project owner, engine developers and anyone exposed to predictions for the relevant participants from annotating those participants.
3. Enforce double review for at least the stated 20% at the evaluator gate. Require two valid independent reviews and a documented third-party adjudication or explicit agreement rule. Do not accept a lone reviewer file where double review is required.
4. Validate the actual video SHA-256 at annotation time and ingestion. Validate package hashes, reviewer identity/eligibility, truth schema, source consistency, recording ID, exercise, timestamp bounds, chronological ordering, interval validity and adjudication provenance before scoring.
5. Treat the public test dataset as **not technically sealed**. Prefer a new, privately controlled prospective test cohort held by an independent custodian. If public test data remain, describe the split as access-restricted by process, not sealed.
6. Make test-run reservation atomic and concurrency-safe; store append-only access events outside the mutable working tree. Bind each run to the candidate commit, model, criteria digest, registry digest, pipeline digest and unique run ID.
7. Anchor the freeze with a signed tag or externally retained digest. Verify the freeze commit/history as part of the automated preflight, and include a documented, reproducible byte-exact checksum report.
8. Add automated adversarial tests for truth-file tampering, mismatched IDs, invalid reviewer declarations, duplicate reviewer IDs, missing double reviews, false adjudication, package/video hash mismatch, concurrent unseal attempts and malformed/overlapping annotations.
9. Pre-specify a statistical analysis plan: participant-clustered paired uncertainty intervals, sample-size justification, multiplicity strategy, missingness/unmeasurable handling, and distributional reporting.
10. Re-run every documented permitted verification command in a clean environment and retain raw stdout/stderr, exit codes, environment versions and exact commit references. An independent reviewer must reproduce the run.
11. Keep the historical evidence audit and retractions immutable. Do not merge pre-protocol numbers into protocol-v1 claims.
12. Obtain a fresh independent review after remediation. No changes to frozen v1 acceptance criteria should be made in place; any methodological revision must be versioned and frozen before new validation/test exposure.

## 10. Final verdict

# REJECTED

The protocol demonstrates substantially better methodological intent than the pre-2026-12-06 benchmark process. However, its central claim to independent manual ground truth is not adequately enforced: dataset quality labels are exposed to annotators, reviewer independence and double review are not enforced, and the evaluator trusts truth files without verifying their complete provenance. The public test data are also not technically sealed. Checksum and runtime verification were not completed in this environment.

These are blocking defects in the evidence-generation chain. They prevent this reviewer from approving the infrastructure as an independent validation system.

**No engine-performance verdict is issued.** No validation/test predictions were inspected, no truth was generated, and no clinical validation is claimed.

## 11. Experimental development authorization

**Experimental feature development may NOT resume under the current protocol.**

Only non-feature work needed to remediate the audit findings, strengthen the independent annotation and custody process, and prepare a new frozen protocol version is appropriate. Do not tune or alter engine behavior against validation/test participants or use their outcomes to guide feature choices. After remediation, obtain a new independent review before resuming experimental feature development.

---

*End of independent review. This document is a methodology/software-control audit, not a clinical validation report.*
