# Independent Kynex Validation Infrastructure V2 Re-review

**Review date:** 2026-12-09  
**Repository:** `Exit0Hero/kynex-rnd`  
**Branch:** `feat/validation-infrastructure-v2`  
**Exact final commit reviewed:** `7233a1cc5ef41e6a52749227da788a41e0755d90`  
**V2 scope:** all 49 tracked files under `experiments/validation-v2/`  
**Original V1 baseline:** `94a5038e1135dbc9087834b300d15f0700eb662a`  
**Overall V2 disposition:** **CONDITIONAL APPROVAL OF THE PROPOSED DESIGN ONLY; NOT APPROVED FOR RECORDED-VIDEO VALIDATION OR TEST ACCESS.**

## 1. Independence and scope declaration

I conducted a read-only review of the supplied V2 commit as a research-methodology and software-control auditor. I did not participate in engine development or V2 implementation, did not inspect held-out recordings, engine predictions, pose logs, or ground truth, did not generate annotations, and did not modify any engine, protocol, acceptance criterion, or implementation source.

The review covered all 49 tracked files under `experiments/validation-v2/`: seven governance/proposal documents, the independent re-review package, raw verification evidence, and all implementation and test modules. The original V1 review and the repository diff from its commit were also checked. No application code or V1 frozen file was opened for modification.

This is an AI-assisted source and repository review. It is not a human auditor's conflict-of-interest attestation, does not authenticate the project owner's or reviewers' identities, and cannot certify actual custody, consent, reviewer conduct, or data-access history.

## 2. Exact commit and repository change scope

The supplied commit resolves to:

`7233a1cc5ef41e6a52749227da788a41e0755d90`

A Git comparison from the original V1 review commit `94a5038e1135dbc9087834b300d15f0700eb662a` to this commit reports three commits ahead and shows only additions under `experiments/validation-v2/`. The V1 validation paths were not changed in that comparison. No application source path appears in the comparison.

**Important evidence distinction:** the verification record says the main synthetic test and V1-freeze run were performed at earlier source commit `f00fc28dd0365bdf1b9b32ada135bcd22c124304`, tree `0fdb414ec6b5ec2bf4044ce68bce6e9de9f8371b`. The supplied final commit `7233a1c...` adds the verification record and changes the statistical-plan helper reference from `tools/statistics.py` to `tools/analysis.py`. The recorded tests therefore were not executed against the exact final commit as a whole. The source code under review at the final commit is visible, but a fresh test run on that exact final SHA remains outstanding.

## 3. Tests and raw verification evidence

### 3.1 What I independently verified from repository artifacts

- The exact final commit SHA and repository tree contents were retrieved from GitHub.
- The recursive Git tree contains 49 files under `experiments/validation-v2/`.
- The comparison from the prior V1 review commit to the V2 final commit contains only new V2 paths; it shows no V1 path modification and no application-code modification.
- The raw test log contains 33 named synthetic tests, ending in `Ran 33 tests in 14.474s` and `OK`.
- The corresponding recorded exit-code file contains `0`.
- The raw V1 freeze output records 14 frozen files verified, manifest SHA-256 `430b1ce95aefba5998176b9e40547cac8d1e92416f66d486778869948f14c105`, freeze commit `6954cca47fe312a8f79aa30186ef7394e6c11a43`, and `external_anchor_verified: false`.
- Raw exit-code files for the listed checks contain `0`; the recorded test stdout is empty because unittest verbose output is in stderr.

These checks establish that the evidence files are present and internally consistent with the report's stated outputs. They do not prove the commands actually ran as described.

### 3.2 What I did not independently reproduce

I could not execute Python/Git commands in a clean checkout at the exact final SHA in this review environment. Therefore:
- 33/33 passing is **developer-reported and raw-log-supported**, not independently reproduced by me.
- The V1 14-file checksum result is **developer-reported and raw-log-supported**, not independently recomputed by me.
- The V1 unchanged result is supported by the repository commit comparison, but the recorded local `git diff --exit-code` was not independently rerun.
- Compilation, CLI help, Git object inspection, and whitespace checks were not independently rerun.

The test suite is substantive and relevant: it includes synthetic package-blinding, reviewer assignment, double-review, adjudication, truth-provenance, tamper, reservation concurrency, freeze, matching, bootstrap and Holm tests. It is not a substitute for clean-room reproduction or operational governance.

## 4. Review of the V2 design and implementation

### Strengths

1. V2 clearly separates historical public-source V1 recordings from a genuinely prospective cohort and explicitly declines to call the old public recordings technically sealed.
2. The package schema uses opaque UUIDs, neutral filenames, strict allowlists and source-label checks.
3. The proposed reviewer workflow includes identity verification, eligibility, conflicts, development/prediction exposure, randomized assignments, double-review coverage and independent adjudication.
4. Truth validation checks actual neutral/source media hashes and duration, package hashes, signed custody/registry/assignment records, recording identity, reviewer assignments, timestamp schema and adjudication provenance.
5. The test reservation binds dataset, model, model asset, criteria, registry, pipeline, engine registry, engine commits and trees; it uses a lock and requires an external audit sink.
6. V1 freeze verification is materially stronger: it checks byte digests, the unique manifest-introducing commit, Git blobs at that commit and ancestry.
7. The statistical proposal now uses participant as the independent sampling unit, paired candidate/baseline comparisons, participant-clustered bootstrap intervals, one primary estimand, Holm correction for a pre-registered secondary family, missingness reporting and independent pilot-based sample-size planning.
8. V2 explicitly says it is a proposal, not frozen, not independently approved, and not authority to resume camera feature development.
9. The evidence package transparently reports that no external anchor, real custodian, verified reviewer roster, external append-only service or prospective cohort exists.

### Blocking source-level concerns

**V2-A — Reviewer submissions are authenticated using the custodian HMAC key, not a reviewer-specific authenticated signing identity.**

In `tools/custody.py`, `validate_ground_truth_bundle()` verifies reviewer submission envelopes using the same `custodian_key` used for custody, reviewer, assignment and registry envelopes. The submission's `authenticated_actor_id` is then compared with the assignment. This proves that the envelope was signed by someone possessing the shared custodian HMAC key; it does not cryptographically prove that the named reviewer submitted it.

The onboarding document describes an authenticated intake interface that binds a server-observed actor ID to the submission, but no such authenticated intake service is implemented in this V2 source tree. The CLI accepts JSON submission envelopes directly. If the CLI operator possesses the symmetric custodian key, that operator can create a submission naming any assigned reviewer. A keyed identity token in the reviewer catalog does not fix this actor-authentication gap.

**Required before any recorded-video validation:** reviewer submissions must be authenticated at an independently operated intake boundary, with actor identity bound by the service and a distinct reviewer-specific signature or equivalent non-repudiable server attestation. The validation process must not rely on a shared custodian HMAC key available to the person submitting or validating annotations. Document key separation, issuance, revocation, audit and recovery.

**V2-B — Assignment-plan validation does not fully enforce the one-review versus double-review state.**

In `validate_assignment_plan()`, assignments are grouped by recording, but the code does not enforce an exact number of annotator assignments for a non-double-reviewed recording. It also does not reject multiple annotator assignments when all carry `double_review_required = false`. Later, `validate_ground_truth_bundle()` branches on the first annotator's `double_review_required` flag. When that flag is false, it requires exactly one submission and no adjudication; the current count check will reject multiple submissions, but assignment-plan validation itself accepts the inconsistent plan. More importantly, a double-review plan does not establish at plan-validation time that exactly two annotators are assigned; it accepts more than two. The later agreement/adjudication logic expects source submissions to match the assigned reviewers, but the policy only describes two independent reviewers.

This is an avoidable ambiguity in a trust-critical schema. Require exactly one annotator for single-review rows, exactly two distinct annotators for double-review rows, and a single distinct adjudicator only when adjudication is needed. Reject any extra or inconsistent role/flag combination. Add adversarial tests for 0, 1, 2, and 3 annotators, mismatched double-review flags, duplicate assignment IDs, and unrelated assignments.

**V2-C — The local HMAC trust model remains dependent on operational key separation.**

The code correctly requires external paths and an external key file, but a local CLI process must read the symmetric key to verify records. Anyone with read access to that key can also generate valid HMAC envelopes. The documentation acknowledges a managed signing service as the production design, but no such service exists in the branch. For a real deployment, use an asymmetric signing arrangement (custodian signs; validation receives public verification keys) or a signing/verification service that does not expose signing capability to engine developers or annotation operators. A key file merely stored outside Git is not, by itself, an independent trust boundary.

**V2-D — Test reservation is a reservation helper, not a complete access-control gateway.**

The code makes a useful attempt at exclusive local locking and requires an HTTPS audit sink. The documentation accurately says the local hash chain is mutable and the endpoint must be independently operated. No endpoint, credentials, external state service or data-release gateway is configured. The CLI does not itself prevent someone with filesystem or object-store access from opening a video outside the runner. Therefore this is not yet a deployed test-sealing mechanism. A custodian must control the actual media store and release access only after a valid reservation.

**V2-E — The prospective test reservation and validation flow is not yet operationally integrated.**

The current command-line interface exposes package creation, reviewer assignment, truth validation and test reservation. The reservation records a run but does not itself retrieve media, execute a full frozen evaluation, verify the complete dataset truth bundle as one locked release, or operate the custodian's access gateway. The proposal itself says the V2 protocol and schemas must be frozen and the independent infrastructure must be provisioned before use. Treat the current code as a prototype control library, not an activated validation platform.

### Statistical review

The V2 statistical plan is a substantial improvement over V1. Participant-clustered paired bootstrap and Holm adjustment are appropriate building blocks. However:
- The bootstrap helper returns percentile order-statistic bounds without a documented small-cluster correction. With very few participants, such intervals can be extremely discrete and unstable.
- The sample-size helper is a normal-approximation planning aid; it is not a complete power analysis and needs an independent statistician's review.
- The primary estimand, exercise, model, metric, minimally important effect, variance source, alpha/power, and missingness rule must be fixed before prospective recruitment/exposure.
- The current helper code is not evidence of adequate sample size, population representativeness, clinical validity or a completed inferential analysis.

### Annotation blinding residual

The package JSON and neutral filenames are materially improved. The media itself is copied unchanged. The V2 documentation correctly requires a human custodian screen for embedded labels, subtitles, spoken labels and identifying container tags. That screen must actually be performed and recorded before a package is released; software checks of JSON cannot prove audiovisual blinding.

## 5. Original finding-by-finding disposition

The following table classifies the original 15 findings from the V1 review. “Resolved” refers to the software/design issue, not to the existence of the required real-world institution or process.

| Original finding | V2 disposition | Independent assessment |
|---|---|---|
| C-01 — Annotation label leakage | **PARTIALLY RESOLVED** | Opaque IDs, neutral filenames, allowlist and source-label checks are implemented. Embedded audiovisual/container labels are not inspected by code; custodian screening remains mandatory. |
| C-02 — Reviewer independence and double review | **PARTIALLY RESOLVED** | Eligibility, conflicts, assignment and double-review logic are materially improved. Reviewer submission actor identity is not independently authenticated by the code; shared custodian HMAC is used. Real reviewer identity/independence remains a human governance action. |
| C-03 — Ground-truth provenance | **PARTIALLY RESOLVED** | Hash, schema, assignment, timestamp and adjudication checks are extensive. The reviewer-authentication gap and absence of real custodian-signed records prevent operational acceptance. |
| H-01 — Public test data not sealed | **PARTIALLY RESOLVED** | V2 correctly disclaims technical sealing of public V1 data and proposes a prospective cohort. No private prospective cohort or custodian-controlled media store exists. |
| H-02 — Test-access integrity | **PARTIALLY RESOLVED** | Locking, run IDs, hash binding and external sink requirement are implemented/tested synthetically. No external sink or release gateway is configured; the tool alone cannot prevent direct media access. |
| H-03 — Freeze history integrity | **PARTIALLY RESOLVED** | Byte-exact digests, introducing commit, ancestry and blob checks are implemented and synthetically tested. The raw V1 run reports `external_anchor_verified=false`; independent external anchoring remains a human/institutional action. |
| H-04 — Pre-exposure registration | **REQUIRES OPERATIONAL HUMAN ACTION** | The registry schema rejects exposure before registration, but no prospective participants, independently signed registry or access-history evidence exists. |
| H-05 — Evaluator input validation | **PARTIALLY RESOLVED** | The truth validator is much stronger and rejects malformed bundles before returning normalized truth. It remains a prototype CLI path; authenticated reviewer intake and full frozen evaluation integration are not established. |
| M-01 — Statistical uncertainty | **PARTIALLY RESOLVED** | Paired participant-cluster bootstrap is added. No real data analysis exists, and small-cluster uncertainty limitations remain. |
| M-02 — Small evidence sample | **REQUIRES OPERATIONAL HUMAN ACTION** | The plan requires independent pilot variance, statistician-approved sample size and prospective recruitment. None is established. |
| M-03 — Multiplicity | **RESOLVED IN THE HELPER; NOT YET OPERATIONAL** | Holm adjustment is implemented and has a synthetic test. The actual hypothesis family must be registered before outcomes; no real analysis plan is frozen. |
| M-04 — Matching boundaries | **RESOLVED IN THE CORE SPECIFICATION; TESTED SYNTHETICALLY** | Truth intervals are strictly validated and matching boundary/one-to-one tests exist. A fresh runtime reproduction remains outstanding. |
| M-05 — Dataset labels/metadata | **PARTIALLY RESOLVED** | Package allowlist and filename/quality-word checks address JSON leakage. The media content and embedded metadata require independent custodian screening. |
| L-01 — Runtime checks not reproduced | **PARTIALLY RESOLVED** | Raw logs and exit codes are preserved and internally consistent. The exact final commit was not independently executed; the recorded test source commit is earlier. |
| L-02 — Freeze manifest not externally anchored | **PARTIALLY RESOLVED** | V1 manifest and history verification are implemented. The recorded run explicitly says no external trust anchor was verified. |

## 6. Separate decisions

### A. Is the proposed V2 infrastructure methodologically acceptable?

**CONDITIONAL — acceptable as a protocol design proposal, not approved as an operational validation system or ready-to-freeze release.**

The design addresses most V1 methodological weaknesses and is a credible basis for a new prospective protocol. It is not ready for activation until V2-A through V2-E are resolved, the final commit's tests are reproduced independently, and the protocol/statistical plan are frozen and externally anchored. Human governance cannot be inferred from passing synthetic tests.

### B. May experimental camera-engine development resume using development-only data and synthetic benchmarks?

**YES — LIMITED DEVELOPMENT-ONLY AUTHORIZATION.**

Permitted:
- Implement and experiment on camera-engine features using development-only recordings whose participants/sources are not in validation or prospective-test cohorts.
- Use fully synthetic videos, generated landmarks, synthetic pose sequences and synthetic benchmark fixtures.
- Run unit, integration, performance and robustness tests on those development-only/synthetic inputs.
- Refactor or improve research code without using validation/test outcomes to guide decisions.

Prohibited:
- Accessing, downloading, viewing, hashing, decoding or processing any held-out validation/test recording or prediction.
- Using validation/test ground truth, metrics, logs or participant-level outcomes for tuning, model selection, threshold selection or debugging.
- Reclassifying V1 public held-out recordings as development data merely because V2 acknowledges they are not technically sealed.
- Making recorded-video validation or superiority claims from development-only results.

This limited permission is independent of operational approval for V2. Keep development data physically/logically separated from any future prospective cohort.

### C. May independent recorded-video validation commence?

**NO.**

Do not begin prospective human recorded-video annotation or accuracy validation until:
1. Reviewer identity is authenticated by an independent intake service, not merely asserted in a custodian-HMAC-signed JSON envelope.
2. Custodian signing and reviewer authentication are separated; signing keys are not available to engine developers or annotation operators.
3. The assignment validator enforces exact single/double-review cardinality and the corresponding agreement/adjudication rules.
4. A named independent custodian, access-controlled media store, external audit sink and release process are actually operational.
5. A real reviewer roster is identity-verified, conflict-screened and staffed.
6. The V2 protocol, schemas, analysis plan, criteria, tools and engine/model pins are frozen and externally anchored.
7. A fresh independent reviewer reproduces the verification on the exact final commit or a new explicitly reviewed commit.

### D. May the prospective test dataset be opened?

**NO — NOT AUTHORIZED.**

There is no prospective test cohort established in this branch. Do not open any future prospective-test recording, prediction or truth. Test access requires separate approval by the independent custodian and an independently appointed reviewer after the above conditions are satisfied. The old public V1 recordings remain historical material and must not be represented as a new sealed test set.

### E. May clinical or TrueMotion superiority claims be made?

**NO.**

No clinical validation, clinical effectiveness, patient-population generalization, or superiority over TrueMotion is established by this infrastructure review or by 33 synthetic tests. Any comparative claim requires a prospectively registered, adequately powered, independently annotated and appropriately governed study with pre-specified estimands and reference methods. Clinical claims require a separate clinical validation design and appropriate ethics/regulatory review.

## 7. Required conditions before recorded-video validation

The following are activation gates, not optional recommendations:

1. Replace shared-key reviewer submission authentication with an independent authenticated intake service and reviewer-specific signatures or equivalent server-attested identity binding.
2. Separate custodian signing authority from validation/operator verification. Prefer asymmetric signatures with verification-only public keys in the validation environment.
3. Enforce exact assignment cardinality and reject inconsistent single/double-review flags, extra annotators and invalid adjudicator combinations.
4. Add adversarial tests for the above bypasses, plus forged actor IDs, compromised/shared-key assumptions, duplicate/extra assignments and concurrent reservation across independent processes/hosts.
5. Establish and document the independent custodian, verified reviewer roster, conflict-screening process, access-controlled storage, external audit endpoint, immutable retention and key-management procedures.
6. Conduct and record the human audiovisual/container metadata blind-screen for every annotation package before release.
7. Register the prospective cohort, split and source records before any engine/model exposure; obtain appropriate consent/permissions.
8. Obtain independent statistician approval of the primary estimand, sample-size calculation, multiplicity family, missingness rules and bootstrap method before enrollment.
9. Freeze and externally anchor the complete V2 protocol release, including code, schemas, analysis plan, criteria, pipeline, engine/model pins and tool versions.
10. Independently reproduce all safe verification commands from a clean checkout at the exact final release SHA and retain raw stdout, stderr, exit codes and environment details.

No one should modify the original V1 frozen files to accomplish these actions. Any V2 changes must be made in a new, versioned proposal/release and independently reviewed before exposure.

## 8. Final determination

V2 is a substantial and thoughtful improvement over V1. Its documentation is unusually clear about the difference between synthetic software tests and real operational independence. The 33-test evidence is credible as developer-run synthetic verification, but was not independently reproduced here and was run at an earlier commit.

The remaining critical issue is not a cosmetic implementation detail: the code's current reviewer submission signature does not prove the named reviewer was the actor who annotated. In addition, no real custodian, independently authenticated reviewer roster, external trust anchor, audit sink, prospective cohort or media access gateway has been established. These are central to the validity of recorded-video evidence.

**Overall: CONDITIONAL APPROVAL OF THE V2 METHODOLOGICAL DESIGN ONLY.**

- **Development-only camera-engine work:** permitted within the strict boundary in Decision B.
- **Independent recorded-video validation:** not permitted.
- **Prospective test dataset opening:** not permitted.
- **Clinical or TrueMotion superiority claims:** not permitted.

This report is not a clinical validation, engine-performance assessment, human independence certification, or authorization to access held-out data.

---

**End of independent V2 re-review.**
