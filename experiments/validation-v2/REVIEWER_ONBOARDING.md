# Independent reviewer onboarding and governance

This procedure is a proposal for a custodian-operated process. It does not attest that any human reviewer or custodian
has been appointed.

## Intake before reviewer registration

1. An independent custodian verifies the person's identity through an organization-approved process and records the
   evidence in a restricted identity vault. Names, contact details, identity documents, and conflicts are never
   committed to this repository.
2. The custodian assigns a random opaque UUID and a unique keyed identity token. The token must be unique across the
   reviewer register; the same individual must not obtain multiple IDs.
3. The custodian records the human reviewer role (annotator/adjudicator), eligibility dates, conflicts of interest,
   whether the reviewer developed or evaluated any engine, and whether the reviewer has seen predictions, pose logs,
   prior annotations, or outcomes for each prospective participant.
4. The reviewer signs a dated declaration for the participant-level assignment: no engine-development conflict, no
   prohibited prediction exposure, and no relevant conflict of interest. The custodian confirms eligibility; a
   declaration alone is not proof.
5. The custodian's signing key remains outside Git. Catalog publication uses opaque IDs only.

## Assignment and review

- Assignments are generated from the signed eligible roster using operating-system randomness. The custodian signs
  the assignment plan before annotators receive packages.
- A reviewer may not be assigned to a participant they know, have treated, recruited, or otherwise have a conflict
  with. Exclusions are checked against opaque participant tokens.
- At least 20% of the recordings in each split are randomly selected for two independent annotators. The selected
  reviewers must be distinct. If the selection cannot be staffed, the split is not scored.
- The review interface authenticates the reviewer and signs the server-observed actor ID, assignment ID, and package
  digest into the submission. A local JSON file with a self-entered reviewer ID is not a trusted submission.
- The interface provides only the assigned neutral video and minimum annotation instructions. It must not expose
  filenames, dataset labels, model/engine outputs, other reviewers' answers, split-level outcomes, or participant
  identity.
- Adjudication is performed by a separately authenticated and assigned eligible reviewer, or both original reviewers
  independently sign agreement to byte-identical annotation content. Adjudicators do not see model/engine outputs.

## Human governance requirements

Software can validate signed records, identities' uniqueness tokens, role/eligibility fields, assignment coverage,
and provenance consistency. It cannot independently establish that an identity belongs to a qualified person, that
the person made a truthful declaration, that conflicts were fully disclosed, or that someone did not see prohibited
material outside the interface. A named governance owner must audit these matters and document the process outside
the repository. No reviewer identities, qualifications, declarations, or review outcomes are fabricated in this
branch.
