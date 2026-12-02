# 54 — Final Unresolved Unknowns

Consolidated residual **[U]** across the whole programme, with why unresolved and the authorized path to close each. **We do not claim to understand 100% of Hinge Health** — the full internal feature inventory, server logic, and clinical rules are not publicly knowable.

## Member-exclusive behavior (largest bucket)
- Real content/UX/behavior of every post-auth screen and of the pelvic/pregnancy/perisurgical/wellness/acute/chronic programs — **[U]**; needs authorized member access or demo ([49]).
- Personalization, prescription, progression algorithms — **[U]** (server-side).
- HingeScore formula/inputs; recovery-milestone logic — **[U]**.
- Incentive/kit-order rules and fulfillment — **[U]**.
- Care-team workflows, provider matching, messaging SLAs, video scheduling internals — **[U]**.
- Robin models/prompts/guardrails/tools — **[U]**.

## Technical
- TrueMotion model architecture, landmark count in current production, 2D↔3D method, interpolator math — **[U]** (only ~4M-param, bbox-tracker, PCP numbers public).
- GraphQL schema/SDL (446 op *names* known; inputs/outputs **[U]**).
- Local SQLite schema (dynamic; table names not literal) — **[U]**.
- Enso BLE GATT/session protocol — **[U]**.

## Clinical / regulatory
- Validated thresholds for our different pipeline — **[U]** until our own validation ([23]).
- Licensing of ODI/KOOS/HOOS/DASH/NDI for commercial digital use — **[U]** (verify per instrument).
- India CDSCO MDSW live status; DPDP Rules 2025 health specifics; physiotherapist telemedicine scope — **[U]** ([RESEARCH/14]).
- Scope of Hinge's 40 issued / 88 pending patents (claims) — **[U]** until FTO ([24]).

## Visual (partially closed)
- 16 remaining Play screenshots + App Store + Wayback historical — not yet captured ([32],[45]).
- Full in-app member screens — **[U]** (no authorized account).

## Programme-internal (our own, pending)
- Wave 5 specs (AI assistant 15, clinician workflow 16, backend 19, DB 20, UI/UX 21, security 22) — **not yet written**.
- Wave 6 synthesis (PRD 26, parity 27, roadmap 28, journeys 35, traceability 38, final readiness 30) — **pending**.

## How to close (priority)
1. Authorized member access / enterprise demo ([49]) → collapses most member-exclusive [U].
2. Patent FTO + instrument-licensing legal review.
3. Our own CV + clinical validation ([23],[25]).
4. Finish Waves 5–6 specs + visual/Wayback pass.

**Nothing above is treated as known. Our product is built from first principles + public evidence, with these gaps explicit.**
