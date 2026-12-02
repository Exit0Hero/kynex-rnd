# 81 — Final Research-Phase Coverage Audit

**2026-12-02.** Honest audit across deliverables 00–80 (Enso/wearables excluded). Determines what we genuinely know about Hinge Health's **software** capabilities vs what we only name, vs what we **independently specify** for our own product.

## Audit rules (anti-inflation)
- A feature is **not "researched" because its name / API op / marketing line exists.** Verification requires observed workflow + screens + I/O + primary evidence.
- **Our engineering specs (70, 73, 77–80) are NOT discoveries about Hinge.** They are our proposals. Counted separately.
- No single inflated "completion %." Coverage is characterized per feature and per evidence layer.

## Dual-axis classification
Each feature gets **two** independent labels:
- **Hinge-knowledge:** `FV` Fully-Verified (observable workflow fully evidenced) · `PV` Partially-Verified · `INF` Inferred (indirect evidence only) · `UNK` Unknown (name/marketing only; mechanism hidden).
- **Our-build:** `IS` Independently-Specified (we have a spec) · `IS-partial` · `—` (not yet spec'd).
- Plus **Impl?** = can we independently implement + validate it? (Y / Y-with-clinical / Y-with-access).

## Feature coverage matrix

| Feature | Hinge-knowledge | Evidence (verified sources) | Key remaining unknowns | Our-build | Impl? |
|---|---|---|---|---|---|
| Patient onboarding & eligibility | **PV** (flow+screens+I/O verified) | user manual §3-4 [VP] | server eligibility/identity logic | IS (73 M-ONB) | Y |
| Clinical assessment (baseline + movement eval) | **PV** | manual + studies (VAS/PHQ/GAD/RMDQ-11/-PS) [VP] | item scoring, branching, movement-eval scoring | IS (73/77) | Y-clinical |
| Exercise therapy **player** (ET engine) | **PV-high** (full state machine) | manual §4.4 state machine [VP] | rest/hold/haptic timing, exact cue logic | IS (77 EXI) | Y |
| **TrueMotion / computer vision** | **PV (architecture) / UNK (internals)** | 10-K ">100 reference points", R&D blog (edge 3D, PCP 45.4→63.3, thresholds) [VP] | **model name/weights, exercise-specific state machines, exact form-correction algorithms, true landmark number** | IS (70§5, 77 CV) | Y-clinical (validate ours) |
| **Movement Analysis** (functional metrics) | **PV (what) / UNK (how)** | ROM/Strength/Endurance/Balance named [VP] | computation method per metric | IS (77 MA) | Y-clinical |
| **Recovery scoring (HingeScore)** | **UNK** | name only; formula/inputs/scale hidden | **entire algorithm** | IS (77 RS, ours is original) | Y-clinical |
| **Clinical personalization / progression** | **UNK (engine) / PV (clinician-adjusts)** | studies: "PT adjusted variation/reps/holds" [VP]; no automated engine evidenced | **the automated prescription/progression algorithm** | IS (70§3, 77 CPE) | Y-clinical |
| **Exercise catalogue** | **PV (scale) / UNK (contents)** | "220+ exercises", a handful observed [VP] | full catalogue + per-exercise params | IS (78, our own) | Y-clinical |
| **Behavioural coaching** (goals/streaks/badges/reminders) | **PV** | manual §4.5 [VP] | incentive/badge rules, nudge logic | IS (70§4, 73 M-COACH) | Y |
| **Robin AI** (patient) | **PV (role) / UNK (internals)** | care page + 10-K [VP] | models, prompts, guardrails, tool scope | IS (70§1), 67 safety suite | Y |
| **Care Team Assistant** (clinician AI) | **PV (purpose) / UNK (internals)** | 10-K verbatim [VP] | models, prompts, scope | IS (70§2) | Y |
| Care-team workflows (PT/coach/specialist, messaging, video) | **PV** | care page [VP] | actual in-app messaging/video/booking UX | IS (73 M-CARE) | Y-with-access-or-design |
| **Clinician dashboard** | **UNK** (never inspected — clinician-only) | — | entire clinician UI/workflow | IS (77 CDB) | Y-with-access-or-design |
| Connected care (HingeConnect/Select, in-person, surgery pathway) | **PV / INF** | care+org pages [VP]; surgery "2026" | member-side experience, data flows | IS (73) | Y-with-access-or-design |
| **Membership / entitlements / enterprise admin** | **PV (commercial model) / UNK (admin internals)** | 10-K/IR (82% partner rev, 3,270 clients) [VP] | entitlement logic, admin UI, eligibility ingest | IS (77 MEM/ENT) | Y |
| Progress tracking / reporting | **PV** | manual §4.5 [VP] | metric definitions, server aggregation | IS (77) | Y |
| Programmes (regions, pelvic, migraine-SW, fall prevention, surgery) | **PV** | product pages + manual [VP] | per-programme clinical logic | IS (77 CPM) | Y-clinical |
| Content / education system | **PV (flow) / UNK (catalogue)** | manual [VP] | article catalogue, CMS internals | IS (78) | Y |
| Backend / server-driven UI / architecture | **INF / PV** | bytecode + R&D blog (server-driven UI, edge CV) [VP/I] | schema, service boundaries | IS (77 SYS/DB/API) | Y |
| Auth | **PV-high** | Auth0 flow, bytecode + observed [VP] | server match logic | IS (77 API/SEC) | Y |

## Priority-feature deep notes (honest)
- **Clinical personalization:** we do **NOT** know Hinge's automated engine exists as an algorithm — evidence shows a **PT adjusts** plans. Our CPE (77) is **our original design**, not a reconstruction. `UNK` about Hinge; `IS` for us.
- **TrueMotion:** architecture is now well-understood **publicly** (edge 3D, >100 points, PCP metrics, MDC/MCID thresholds), but the **model, weights, per-exercise state machines and correction algorithms are proprietary and will not surface publicly.** We replicate *function*, not internals.
- **Recovery scoring:** `UNK` entirely. Ours is original and must be independently validated — not "discovered."
- **Clinician dashboard & enterprise admin:** `UNK`/`PV` — the member/clinician runtime was never inspected (no authorized access). Specs are ours.
- **Exercise catalogue:** we have scale + a few exercises; the full list + CV params are not public. Ours is clinician-authored (78).

## Research gap register (gap → resolution strategy → credible?)

| Gap | Type | Resolution strategy | Credible? |
|---|---|---|---|
| Proprietary CV model/weights/state-machines/correction algorithms | Trade secret | **Independent engineering + clinical validation** (not obtainable by research or even member access) | Yes — via our own build |
| Automated personalization/progression algorithm | Trade secret | **Independent engineering + clinical governance** | Yes — our own |
| HingeScore formula | Trade secret | **Independent scoring + validation** (original) | Yes — our own |
| Robin / Care Team Assistant internals | Trade secret | **Independent AI design + 67 safety suite** | Yes — our own |
| Clinician dashboard / in-app messaging-video UX | Member/clinician-only runtime | **Authorized member/clinician access** (blocked for us) **or independent design** | Partial — design-credible; observation blocked |
| Full exercise catalogue + per-exercise params | Member-only | Authorized access OR build our own (78) | Yes — build our own |
| Named PRO instruments beyond evidenced set; full study methods | Public (paywalled) | **Remaining public research** — fetch peer-reviewed PDFs (PMC/JMIR/Nature/BMC) | Yes — feasible |
| NRR, segment revenue split | Public | 10-Q MD&A / future 8-Ks | Yes — feasible |
| Interactive demos (experience.hingehealth.com) | Gated | **User submits own authorized lead info** (optional) | Yes — user decision |
| Movement-metric computation methods | Trade secret / member-only | Independent engineering + validation | Yes — our own |

## Remaining LEGITIMATE public research opportunities (limited, diminishing returns)
1. Peer-reviewed study PDFs (PMC5943627 full text; JMIR/Nature/BMC via PMC) — PRO instruments + effect sizes.
2. 10-Q MD&A + future 8-K earnings — NRR, segment splits.
3. Remaining R&D blog posts (server-driven UI, migraine-shipping, license-to-innovate).
4. Interactive demos **only if you choose to unlock them** with your own business lead info.
Everything else material is **trade-secret or member/clinician-only** and will **not** be resolved by more public research.

## Development readiness assessment (honest verdict)
- **What we know well:** Hinge's **observable patient-facing behavior** — onboarding, the exercise-player state machine, assessment instruments, programmes, behavioural mechanics, care model, commercial model. This is **sufficient to specify and build an independent functional equivalent of the observable product.**
- **What we do NOT know (and won't via research):** the **proprietary algorithms** (CV internals, personalization/progression, recovery scoring, AI internals) and the **member/clinician-only runtime** (clinician dashboard, in-app messaging/video UX, full catalogue params).
- **Why this is still "ready":** those unknowns are **exactly the parts we must originate and clinically validate ourselves** — they are not prerequisites to be discovered from Hinge. We will **not** claim exact parity on them; we build observable-functional equivalents and validate independently.
- **Verdict:** ~~Research is ready to close.~~ **[CORRECTED by deliverable 91 / independent auditor]** Public *Hinge-observation* research has diminishing returns, **but research is NOT closable yet**: the decisive technical question (single-RGB CV ROM accuracy, 85/90 U1) is unmeasured on our stack, adaptive-personalization safety (90 U4) is unproven, Sword was never directly profiled, and no FTO review exists. **This section was too optimistic**: proprietary gaps marked "resolvable → credible → Yes" below are **UNPROVEN until built + validated** (90 governs). See **91** for the gated CONDITIONAL-GO and the required gates (X1, X4, direct Sword profile, FTO, governance, costed validation calendar).

## The key distinction (as instructed)
**Knowing how Hinge works** = the `FV`/`PV`/`INF` columns (observable behavior + public technical disclosures). **Proposing how our product works** = the `IS` column (70, 73, 77–80). This audit keeps them separate: no `IS` item is claimed as a Hinge discovery, and no proprietary `UNK` is dressed up as resolved. Coverage of Hinge's *observable* software behavior is **strong**; coverage of its *proprietary internals* is **intentionally incomplete and will remain so** — resolved by our own engineering + clinical validation, not by further research.
