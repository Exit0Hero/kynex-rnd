# Validation infrastructure v2 verification record

**Status:** local synthetic/infrastructure verification only. This record is not an independent approval, a test-data
access authorization, or evidence of clinical validation.

## Repository identity

- Repository: `Exit0Hero/kynex-rnd`
- Branch: `feat/validation-infrastructure-v2`
- Source commit tested: `f00fc28dd0365bdf1b9b32ada135bcd22c124304`
- Source commit tree: `0fdb414ec6b5ec2bf4044ce68bce6e9de9f8371b`
- Parent: `9a99fd15fba116208e15510079c1c94f5bf5d59e`
- Audit report commit: `94a5038e1135dbc9087834b300d15f0700eb662a`
- Audit report tree: `145375f959d4bfd837b94c294d8ea9c31c9d7d74`
- Source branch commit identified by the report: `987709977e0bf18301b2966da62e8b79bbfc2415`

A commit SHA identifies a Git commit object; a tree SHA identifies that commit's tracked file snapshot. The audit
report commit and its tree are different objects. The source branch commit the report examined is a third, distinct
commit. Raw Git object output is preserved in `review-evidence/source-object.stdout.txt` and
`review-evidence/review-object.stdout.txt`.

## Runtime and commands

Runtime versions were Python `3.13.17` and Git `2.56.0.windows.4`. Exact stdout, stderr, and exit status for each
verification command are preserved in `review-evidence/` as matching `.stdout.txt`, `.stderr.txt`, and `.exit.txt`
files. All listed commands returned exit code `0`.

| Command | Result |
|---|---|
| `python --version` | Python 3.13.17 |
| `git --version` | git version 2.56.0.windows.4 |
| `python -m unittest discover -s experiments\validation-v2\tools -p test_v2.py -v` | 33 synthetic tests passed |
| `python -m py_compile` on all v2 tool and test modules | Passed |
| `python experiments\validation-v2\tools\cli.py --help` | Passed |
| `python experiments\validation-v2\tools\cli.py verify-v1-freeze --repository-root .` | Passed |
| `git diff --exit-code 94a5038e1135dbc9087834b300d15f0700eb662a -- experiments\validation` | Passed; v1 paths unchanged |
| `git diff --check 94a5038e1135dbc9087834b300d15f0700eb662a HEAD` | Passed |
| `git rev-parse HEAD`, `git cat-file -p HEAD` | Matched the source commit/tree above |
| `git cat-file -p 94a5038e1135dbc9087834b300d15f0700eb662a` | Matched the audit commit/tree above |

The v1 freeze verifier reported:

- Freeze commit: `6954cca47fe312a8f79aa30186ef7394e6c11a43`
- Freeze tree: `dfbb115f851d8b2d2978bf5d4ff9d71deba8203c`
- Freeze manifest SHA-256: `430b1ce95aefba5998176b9e40547cac8d1e92416f66d486778869948f14c105`
- Frozen files verified: `14`
- External trust anchor verified: `false`

### Corrected development-run failures

The final 33-test run passed. Earlier implementation iterations had the following corrected test/check failures:

1. A 32-test run had two test errors: the new reservation fixture omitted the `read_json` import, and a call site
   omitted the now-required custodian verification key. Both fixture/test issues were fixed.
2. A later 33-test run had one assertion failure because the expected text did not match the implementation's
   explicit `signature verification failed` refusal. The assertion was corrected; signature verification remained
   enforced.
3. `git diff --check` identified one extra blank line at EOF in `evaluation.py`. It was removed, and the final
   whitespace check passed.

These were test-fixture/assertion and formatting issues; no validation assertions, safety checks, or functionality
were weakened to obtain the final passing result.

## Data and scope safeguards

All tests use synthetic fixtures and temporary Git repositories. No existing held-out videos, predictions, truth
annotations, or prospective participant data were opened, hashed, downloaded, or processed. Freeze verification
reads only the v1 source files named by the freeze manifest. The application repository was not modified.

## Remaining limitations

- The proposal is not frozen or independently approved; Phase 3 and camera feature development remain paused.
- No independent custodian, signed external trust anchor, append-only audit service, verified reviewer roster, or
  prospective participant cohort has been established.
- The prototype refuses a test reservation without a signed prospective registry, an external custodian key, and an
  independently operated audit sink. The local hash chain is not an immutable security boundary.
- Package JSON and filenames are checked for leakage, but the prototype copies media bytes unchanged and does not
  automatically detect or redact embedded audiovisual labels or container metadata. An independent custodian release
  screen remains required.
- Software checks cannot prove truthful identity, independence, prior exposure, consent, or human compliance.
- No clinical validation or engine performance claim is made.

The finding-by-finding status and outstanding human requirements are in `REMEDIATION_MATRIX.md`. This package is
for fresh independent review only; it does not authorize test unsealing or engine development.
