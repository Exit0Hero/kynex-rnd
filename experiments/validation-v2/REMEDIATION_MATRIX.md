# Independent review remediation matrix

Status reflects code/tests in this branch only. "RESOLVED AND TESTED" means the software control has a synthetic
regression test; it does not imply real custodians, reviewers, data, or independent approval exist.

| Finding | Status | Evidence / remaining boundary |
|---|---|---|
| C-01 Annotation label leakage | PARTIALLY RESOLVED | Opaque UUID and random neutral filename package builder, strict allowlist, original filename/quality-label scanner; synthetic leakage tests. The media bytes are copied unchanged, so embedded audiovisual labels/metadata are not automatically removed or semantically inspected; independent custodian screening is still required. |
| C-02 Reviewer independence | PARTIALLY RESOLVED | Signed reviewer catalog, unique identity tokens, role/eligibility/declarations, participant conflict exclusions, random assignment, actor-to-assignment matching, double-review gate; real identity and truthful independence are human controls and no roster exists. |
| C-03 Ground-truth provenance | PARTIALLY RESOLVED | Synthetic tests cover signed custody, actual video/package hashes, schema, IDs, exercise, duration, timestamps, reviewer assignment, source classification, and adjudication; no real media/custodian records are configured. |
| H-01 Public test data are not sealed | PARTIALLY RESOLVED | V2 explicitly rejects a technical-sealing claim and separates historical public material from future prospective data. A genuinely independent prospective cohort is not present. |
| H-02 Test-access integrity | PARTIALLY RESOLVED | Exclusive atomic lock, unique run ID, signed prospective-registry verification, once-per-candidate/model check, pinned engine commits and digest-bound model/criteria/registry/pipeline inputs, hash-chained log, concurrent synthetic test, and HTTPS append-only adapter. External service is not established/configured; local chain is mutable. |
| H-03 Freeze history integrity | PARTIALLY RESOLVED | Byte-exact hashes, Git blob checks, unique freeze-manifest introduction, ancestry check, and synthetic tamper test. Independent external anchor is supported but not established. |
| H-04 Pre-exposure registration | REQUIRES HUMAN ACTION | V2 data schema rejects exposure preceding registration; a custodian must register real participants and provide independent access evidence. None is claimed. |
| H-05 Evaluator input validation | PARTIALLY RESOLVED | Truth validator refuses malformed/unverified bundles before producing a normalized result; synthetic adversarial tests. Full real evaluator integration remains blocked on prospective data and frozen v2 inputs. |
| M-01 Statistical uncertainty | PARTIALLY RESOLVED | Participant-cluster bootstrap helper and pre-specified paired analysis plan; no eligible data/variance estimates exist. |
| M-02 Small evidence sample | REQUIRES HUMAN ACTION | Plan requires prospective recruitment and independent sample-size justification; no cohort or power calculation is fabricated. |
| M-03 Multiplicity | RESOLVED AND TESTED | Holm adjustment helper and tests; actual hypothesis family must be pre-registered before data. |
| M-04 Matching boundaries | RESOLVED AND TESTED | Truth schema rejects invalid, unordered, overlapping, and out-of-duration intervals; synthetic matcher tests cover inclusive tolerance boundaries, one-to-one matching, overlap, and invalid engine timestamps. |
| M-05 Dataset labels/metadata | RESOLVED AND TESTED | Package key allowlist rejects source/quality/priority metadata and checks source-name leakage using synthetic inputs. |
| L-01 Runtime checks not reproduced | PARTIALLY RESOLVED | Local verification commands and exact outputs are recorded for this branch. A fresh independent clean-room reproduction is still required. |
| L-02 Freeze manifest not self-anchored | PARTIALLY RESOLVED | V1 manifest bytes and Git history are verified; external signed anchor can be checked. No independent trust anchor has been established. |

No finding authorizes Phase 3 camera development. A new independent review must examine the final branch and the
re-review packet after all tests and verification logs are committed.
