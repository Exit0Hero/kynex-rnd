# Prospective dataset custody procedure

This procedure does not create, register, or claim a prospective cohort. Existing public-source recordings remain
historical/research data; a CLI flag cannot technically seal a publicly accessible video.

## Custodian boundary

- Appoint a person or organization independent of engine development and evaluation to hold identity mappings,
  source media, reviewer identity records, signing keys, assignments, and prospective-test access logs.
- Keep the custody root on access-controlled storage outside every Git worktree. The v2 CLI refuses paths inside its
  repository for source videos, packages, custody records, reviewer/assignment files, keys, truth submissions, run
  state, and local audit logs.
- Restrict source-to-opaque-record mapping to custodian staff. Do not put original IDs, filenames, URLs, source labels,
  participant names, or mapping tables in annotation packages or Git.
- Register each participant under a fresh opaque ID and assign their split before any engine/model exposure.
  Record registration time, consent/permission status in the restricted system, and any later exposure time. The
  participant mapping and consent records remain outside Git.
- Generate and verify SHA-256 from the actual source bytes. Measure duration from the media container. Re-check both
  immediately before annotation and again before truth validation.
- Copy videos to randomly named neutral assets. Do not rely on obscurity as security; use filesystem/object-store ACLs
  and access logging.
- Before release, screen the neutral media for embedded source names, quality labels, subtitles, spoken labels, and
  identifying container tags. The prototype checks package JSON and filenames, but does not inspect or redact
  audiovisual content; keep this as an independent custodian release gate and record its outcome outside the package.
- Keep the prospective test cohort inaccessible to engine developers and routine validation operators. The custodian
  authorizes one pre-registered test run only after independent protocol approval, and appends the reservation to
  separately controlled audit storage before allowing access.

## Signed records

The custodian signs custody, reviewer, assignment, and adjudication records with an externally protected key of at
least 256 bits. The same key is used by the local prototype for integrity checks; a production system should use a
managed signing service with key rotation, audited access, and independent backup. Never commit or disclose the key.

The local append-only JSONL adapter is intentionally not called immutable. Configure the HTTPS sink only after a
separate operator has established durable append-only semantics, authentication, idempotency by run ID, retention,
and audit export. No endpoint or credential is configured by this branch.

## Failure behavior and retention

Missing mapping, unavailable source, digest mismatch, duration mismatch, invalid participant chronology, reviewer
ineligibility, assignment conflict, incomplete double review, malformed truth, or unavailable audit service is a hard
refusal. It must not produce a success-shaped empty truth or an evaluation result.

Retain source-to-record mapping and consent under the institution's approved retention policy. The repository stores
only code, schemas, non-identifying protocol decisions, synthetic tests, and digests needed for reproducibility.
