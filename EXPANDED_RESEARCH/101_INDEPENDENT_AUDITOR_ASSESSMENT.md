# 101 — Independent Auditor's Assessment of Phase-II Experiments (Final Deliverable 10)

**2026-12-02.** A fresh, independent auditor (separate agent, no stake in the conclusions) was tasked to **challenge, not validate** deliverables 92–100 and the X1/X4 source. Its verdict and every challenge are recorded here verbatim-in-substance, followed by the action taken. Per standing instruction, **auditor findings are accepted**; where a finding is a code or document defect, it was corrected this cycle and the correction is noted.

## Auditor's headline
The **primary artifacts (92, 94, the code) are unusually honest** — the X1 measured-results template is genuinely empty, no device numbers are fabricated, 94 explicitly refused to call itself clinical validation. **The problem is upward drift in the derivative docs (96, 99, 100)**, where self-authored engineering demos were relabeled "de-risked," "advantage," and "moat." The audit targeted that drift. That honesty is why the verdict is CONDITIONAL-GO, not NO-GO.

## The 6 challenges and disposition

| # | Challenge (auditor) | Accepted? | Action taken this cycle |
|---|---|---|---|
| 1 | **"X1 method verified (5/5)" is a tautology used as if it were progress on the accuracy risk.** The tests confirm arccos/mean/std arithmetic and count a clean cosine the counter was built to expect — orthogonal to the real question (can a real backend hit MDC on real patients?). Latent gap: the stats assume matched, Gaussian, homoscedastic error with no dropout/temporal-alignment handling — exactly what real single-RGB error violates. | ✅ | **"Method verified" struck from every risk/accuracy basis.** S8 demoted **[TFU]→[UNS]/at-risk** (99); R1 reframed to "literature-bounded and UNFAVORABLE, not narrowed" (100). Stats-robustness gap added to R1's residual action. |
| 2 | **13/13 shadow-mode is internal self-consistency, not safety.** Invariants restated the rules' own constants, so they could essentially only fail on a control-flow bug. 13 self-authored single-driver cases ≈ 1:1 with 12 rules. **Untested:** missing data defaulting to progression-eligible (a real silent hazard); red-flag *detection* (engine consumes pre-labelled flags); combinatorial/boundary/adversarial; the thresholds themselves. | ✅ | **Two real defects fixed + regression-tested** (94): (a) missing data now blocks progression via `R9B`/`R11B` + `INV5` — an empty check-in HOLDs where it previously would PROGRESS; (b) invariants re-declared **independently** of the engine. Added missing-data/boundary/combinatorial/conflicting classes (S14–S19, now 19/19). New risks **R13** (fixed), **R14** (red-flag detection out of scope) registered. R2 relabeled "substantively unchanged," not "de-risked." |
| 3 | **"Sword CV is thin" is partly convenient.** "No published accuracy" is a field norm (Hinge too); Kaia's own phone CV not folded in; "1 patent" from a search that hit 429/403 walls; and the Thrive Pad **depth** path reframed as a weakness when it may be an accuracy **advantage** over our unproven single-RGB bet. | ✅ | Added an explicit **"Auditor corrections — guard against convenient framing"** block to 96, and a caveat in 99 that Sword's depth path may out-accuracy our single-RGB approach. |
| 4 | **The "evidence/transparency triad moat" is an aspiration contingent on unrun gates, and the least defensible thing in the deck** — three of four legs are [CU]/multi-year, non-exclusive (a richer incumbent can out-fund an RCT), and self-negating if our numbers are bad. | ✅ | Reframed from **"moat"** to **"contingent, non-exclusive roadmap"** in 96/99 and R4 framing in 100. |
| 5 | **The risk register soft-pedals via "bounded."** For R1 the bound is *bad news* (literature at/above MDC). R2's "de-risked" rests on the tautological test. No residual-severity-after-mitigation score; the R2↔R7 safety-vs-cost coupling is not surfaced. | ✅ | Headline rewritten: no 🔴 eliminated, both stay 🔴 residual, "bounded ≠ reduced." Added **residual-severity** notation and **R15** (safety↔cost coupling). |
| 6 | **Engineering demos dressed as capability/discovery:** S10 (safety benchmark scored on self-authored probes → "novel moat"), S14 ("a path exists" as a feature), and the pervasive "method verified" under S8/R1. | ✅ | S10 relabeled "engineering demo, novelty-as-moat unsupported"; explainable-personalization row demoted to "unit-tested"; S8/R1 corrected as above. |

## Claims demoted (auditor list, all applied)
- **S8 absolute-ROM:** [TFU]/at-risk → **[UNS]/at-risk.**
- **S6:** keep [CU]; **"engineering-demonstrated" deleted** → "rules specified + self-authored unit tests."
- **R2 status:** "de-risked" → **"specified + internally self-consistent; clinical safety substantively unchanged."**
- **R1 framing:** "bounded/measurable" → **"literature-bounded; current bound unfavorable; own measurement outstanding."**
- **S10:** "[DEM] as a method / novel" → **engineering demo against self-authored probes.**
- **Triad:** moat → **contingent, non-exclusive differentiation roadmap.**

## Auditor's independent verdict
**CONDITIONAL-GO** for *continued gated experimental development* — explicitly **NOT production, NOT patient contact, NOT external accuracy/safety claims.**
- **Why GO:** the primary evidence discipline is real (empty measured-results template, no fabricated numbers, candid synthetic labelling, honest regulatory-posture framing, non-legal patent work). That honesty is the asset.
- **Why only CONDITIONAL:** the value narrative in 96/99/100 let self-graded demos drift into "de-risked/advantage/moat." If leadership reads the register headline rather than the code, it will over-rate maturity.

### Conditions to hold the GO (status)
1. Quarantine "method verified" from accuracy/risk claims; treat absolute-ROM as [UNS] until hardware run — **DONE (99/100).**
2. Relabel X4 as a unit test downstream; strike "de-risked"/"engineering-demonstrated" — **DONE (94/99/100).**
3. Before further personalization work, fix the missing-data hazard (conservative defaults) + add combinatorial/boundary/missing-input scenarios; register red-flag *detection* as its own risk — **DONE (engine `R9B`/`R11B`, S14–S19, R13/R14).**
4. Make invariants independent of the engine — **DONE (run.py independent constants + INV5).**
5. Re-score the register with residual severity + surface R2↔R7 coupling; replace "bounded" — **DONE (100 headline, R15, residual notation).**
6. Reframe the triad; fold Kaia CV in; treat Sword depth as a possible advantage — **DONE (96/99).**
7. No external-facing superiority/accuracy/safety claim may rest on any self-authored demo (incl. S10) until independently exercised — **ADOPTED as a standing rule (feeds 102).**

## Auditor's closing (accepted)
> "The gates the documents themselves name (X1 on hardware, X4 clinician-agreement, independent RCT, FTO, regulatory posture) are the correct ones. My objection is not to the plan but to the interim scorekeeping, which currently reads more reassuring than the evidence supports."

All seven conditions were actioned in the same cycle as this assessment. The scorekeeping now matches the evidence.
