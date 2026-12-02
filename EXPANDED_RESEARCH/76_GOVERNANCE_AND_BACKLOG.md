# 76 — Engineering Governance & Backlog Framework

**2026-12-02 · Part-7.** How we work from here: a professional product-engineering process. **Specs, dependency analysis and architecture decisions come before implementation — no uncontrolled coding.** No financial figures appear in management-facing deliverables (effort is expressed in person-days only, in the engineering annex 75).

## Repositories (two, separate)
- **`research` repo** (this one, `…/hinge investigation`): research, specifications, decisions. Private. Committed (db84598). No proprietary third-party assets.
- **`product` repo** (to be created, NOT here): the production application source. Clean-room, new history. PoseFit's verified native substrate seeds it (new repo, not the research repo). Keep boundaries strict: specs live in `research`; code lives in `product`.

## Requirement-ID scheme
`REQ-<MODULE>-<NNN>` (and `AC-…` for acceptance criteria, `TST-…` for tests). Modules map 1:1 to the P3 spec areas:
`SYS` system arch · `DB` database · `API` contracts · `MOB` mobile · `CV` computer vision · `EXI` exercise intelligence · `CPE` clinical personalization · `CPM` clinical pathway · `MA` movement analysis · `RS` recovery scoring · `PAI` patient AI · `CAI` clinician AI · `CDB` clinician dashboard · `ENT` enterprise · `MEM` membership/entitlements · `SEC` security · `OFF` offline · `INF` infrastructure · `SCA` scalability · `DEP` deploy/monitor · `TST` testing.

## Backlog hierarchy
**Epic (= module)** → **Feature** → **Story (REQ-ID)** → **Task**. Every story carries: requirement text, dependencies (REQ-IDs it needs), acceptance criteria (AC-IDs), test requirements (TST-IDs), owner role, and a Definition-of-Done check. Backlog is version-controlled in `research/EXPANDED_RESEARCH/` (specs 77–80) and tracked in the sprint plan (79).

## Definition of Ready (story may enter a sprint)
Requirement unambiguous · dependencies identified & available · acceptance criteria written · test approach defined · clinical review flag set (yes/no) · design/API contract referenced.

## Definition of Done (story may be accepted)
Code reviewed via PR (≥1 approver) · automated tests written & green in CI · meets acceptance criteria · security-reviewed (SEC gate) · accessibility AA where UI · docs/spec updated · deployed to **staging** · for clinical modules: **clinician sign-off + validation evidence attached**.

## Process controls
- **Reviewed PRs** only (no direct pushes to main); branch-per-story.
- **Automated tests** gate merge (unit/integration/E2E; CV + AI have dedicated suites — deliverable 67 for AI safety).
- **Staging deployments** before any production release.
- **Sprint demonstrations** (management-facing increment every 2 weeks) + **formal acceptance** sign-off per story.
- **Specs are version-controlled** (these deliverables); changes go through PR review like code.

## Engineering-completion vs clinical-validation vs commercial-readiness (kept distinct)
A story being "Done" (engineering) does **not** mean clinically validated or commercially releasable. Three separate gates: **Eng-Done** (DoD above) → **Clinically-Validated** (evidence, clinician governance board) → **Commercially-Releasable** (security cert, content complete, beta-hardened, legal). The sprint plan (79) tracks all three.

## Guardrails (standing)
No Enso/wearable/hardware. Real human instructor video only (no avatars). No copying proprietary models/prompts/weights. No bypassing access controls or using anti-detection tooling. No uncontrolled implementation — specs first.
