# Independent re-review package

**Purpose:** request a fresh read-only review of the proposed validation infrastructure v2 after the rejected v1 audit.

## Identity and scope

- Research repository: `Exit0Hero/kynex-rnd`
- Work branch: `feat/validation-infrastructure-v2`
- Source commit for the review report: `94a5038e1135dbc9087834b300d15f0700eb662a`
- Review-report Git tree: `145375f959d4bfd837b94c294d8ea9c31c9d7d74`
- Exact source branch commit reviewed by that report: `987709977e0bf18301b2966da62e8b79bbfc2415`
- This v2 implementation commit and tree, execution logs, and checksums are recorded in `VERIFICATION.md` after testing.

The commit SHA identifies a Git commit object; the tree SHA identifies the tracked file snapshot referenced by that
commit. They are different Git objects and must not be substituted for each other.

## Files requested for review

1. `experiments/validation/reviews/INDEPENDENT_REVIEW_2026-12-09.md` — original rejected review, preserved unchanged.
2. All source and tests under `experiments/validation-v2/`.
3. `PROTOCOL_V2_PROPOSAL.md`, `STATISTICAL_ANALYSIS_PLAN.md`, `REVIEWER_ONBOARDING.md`,
   `DATASET_CUSTODY.md`, and `REMEDIATION_MATRIX.md`.
4. `VERIFICATION.md` and the raw stdout/stderr/exit-code files it references.
5. Git history for this branch and a byte-for-byte comparison proving v1 frozen inputs are unchanged.

## Reproduction scope and prohibitions

Use only the commands in `VERIFICATION.md`. They operate on synthetic fixtures and the v1 freeze source bytes.
Do not download, view, probe, hash, decode, or summarize any existing validation/test video, pose log, prediction,
or truth annotation. Do not open the prospective-test split: no prospective cohort is claimed to exist.

Review the controls for false assurance, especially whether authenticated actors and custodian-signed records are
actually supplied by an independent system; whether local locks/logs are mistaken for a security boundary; whether
all inputs are bound to run IDs; and whether v2 can ever score unverified truth.

## Requested verdict

Independently classify each finding in `REMEDIATION_MATRIX.md`; reproduce the safe tests; identify any bypass or
missing adversarial case; and state separately whether this proposal is fit to freeze. This report does not authorize
engine development. Only a new, explicit independent authorization after the v2 review may lift the feature pause.
