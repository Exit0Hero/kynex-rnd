# Validation protocol v2 proposal

**Status:** proposal only; not frozen, not independently approved, and not authority to resume experimental engine work.

## 1. Scope and historical material

Protocol v1 remains byte-for-byte unchanged and retains its historical evidence audit and retractions. The v1 public
recordings are not described as technically sealed. They may be used only as historical/research material under
their existing terms, with any prior exposure disclosed. They do not become a new prospective test cohort.

V2 applies only to prospective recordings whose participant, exercise, split, and custody record are registered before
any engine/model exposure. A separately appointed custodian controls source mapping, identity records, annotation
packages, reviewer eligibility, assignment keys, and test access. Those records and source videos remain outside Git.
No such custodian or prospective cohort is asserted to exist today.

## 2. Blinding and annotation

The custodian maps source recording IDs to random opaque UUIDs and copies each eligible video into a separately
controlled annotation store with a neutral `clip-<random>.mp4` name. The package contains only the opaque ID, exercise
instructions, duration, package version, and SHA-256 of the neutral video. It omits original filenames, participant
identities, source URLs, dataset labels, quality labels, source file sizes/status, engine outputs, model outputs,
priority labels, and evaluation split labels. The package generator has a strict field allowlist and automated leakage
checks. The source-to-recording map is never placed in the annotation bundle or repository.

The exercise must be identified so the annotator can answer the task; its identity is not treated as an outcome label.
Where exercise cues themselves could disclose a quality class, the custodian must review the package wording before
issue.

## 3. Reviewers and assignment

The custodian registers each human reviewer under an opaque ID, verifies identity outside the software, records role,
eligibility, conflicts, development participation, output exposure, effective dates, and a declaration for the
specific participant assignment. The signed reviewer catalog contains no names or contact data. The custodian's
authenticated intake service binds each submission to the actual authenticated reviewer ID; a free-form reviewer ID
or self-supplied declaration is not accepted.

The allocator uses OS-backed randomness to assign reviewers from the eligible roster, excludes declared
participant-level conflicts, and preselects at least `ceil(20% * recordings_in_split)` recordings for two different
annotators. Assignment, package digest, split, exercise, participant token, reviewer and issue/expiry times are
signed by the custodian before annotation. The independent custodian holds the identity mapping and signing key.

For double-reviewed recordings, the scoring gate accepts only (a) identical annotations with a signed agreement
confirmation from both independently authenticated reviewers, or (b) a signed result from a separately assigned,
eligible adjudicator. An adjudicator cannot be either annotator. A mismatch without valid adjudication is refused.
Human governance still must establish that reviewers were genuinely independent and did not see prohibited material.

## 4. Ground-truth validation gate

Before any scoring, the v2 validator must verify all of the following:

1. Custodian, reviewer catalog, assignment plan, submissions, and adjudication signatures.
2. The actual media bytes against the signed custody record and package SHA-256; actual duration against both
   custodian and package records (within the fixed 100 ms container-rounding tolerance).
3. Package SHA-256, opaque recording ID, exercise ID, split, participant registration time, and package-to-assignment
   bindings.
4. Human reviewer identity token uniqueness, eligibility window, role, assignment, participant exclusions,
   authenticated actor, and affirmative development/exposure/conflict declarations.
5. Exact schema, allowed enum values, integer millisecond timestamps, chronological order, no overlapping rep
   intervals, and all intervals within the actual duration.
6. Ground-truth source classification derived from the verified human reviewer record, never accepted as an
   annotator-selected accuracy label.
7. Required double-review coverage and adjudication/agreement provenance for the complete split.

No malformed, unauthorized, inconsistent, unbounded, tampered, or unverifiable truth is eligible for scoring. A
missing video, unavailable custodian record, or unverifiable runtime is a refusal, not a successful fallback.

## 5. Prospective test access and audit

Before a prospective-test run, reserve a unique run ID under an exclusive atomic directory lock. A reservation binds
the dataset, candidate and baseline commit/tree, model ID and model-asset digest, criteria digest, registry digest,
pipeline digest, and timestamp. The reservation is durably appended before any test video/log access. A second run
for the same candidate commit and model is refused. Stale locks require a documented independent custodian decision;
the tool never deletes them automatically.

The local JSONL chain detects edits and truncation but is not an immutable trust boundary. For any actual test run,
the independent custodian must configure an HTTPS append-only audit sink outside the repository. The endpoint must
implement durable idempotency by run ID and retain signed events under independent access control. Without such a
service, this proposal does not claim externally controlled or immutable logging.

## 6. Freeze and trust

Preflight verifies the exact bytes for each v1 frozen input, the unique commit that introduced the v1 freeze manifest,
the Git blob bytes at that commit, and ancestry from the current checkout to that freeze commit. An optional HMAC
envelope can verify an external anchor record binding repository URL, freeze commit/tree, and manifest digest.
No external anchor is established by this branch. Before v2 use, the v2 protocol, schemas, criteria, registry,
pipeline, statistical plan, and tool versions must be frozen together; the freeze commit must be reviewed and
independently anchored before exposure.

## 7. Statistical analysis

Use the separately versioned `STATISTICAL_ANALYSIS_PLAN.md`. In brief: paired baseline/candidate measurements,
participant-clustered confidence intervals, participant and recording distributions, one pre-registered primary
comparison, Holm control for secondary exercise/model comparisons, explicit missingness reporting, and sample size
calculated from independent pilot variance before prospective test exposure. Do not alter acceptance rules after
seeing candidate outcomes.

## 8. Required gates before activation

- Appoint and document an independent custodian; provision external storage, keys, reviewer intake, and audit service.
- Recruit and prospectively register participants before engine/model exposure; obtain appropriate permissions and
  consent.
- Populate and sign external registries with real, verified identities. Never use synthetic identities for real runs.
- Freeze v2 inputs and establish an independently retained trust anchor.
- Have an independent reviewer reproduce safe infrastructure verification and approve the protocol proposal.
- Obtain separate human governance approval for dataset access and any prospective test opening.
- Keep camera-engine work paused until a fresh independent review explicitly authorizes it.

This protocol proposal is infrastructure work only. It is not a clinical protocol, a clinical validation claim, or
authorization to change or deploy any camera engine.
