# 71 — T1 Reconciliation Register

**2026-12-02 · Priority-3 deliverable.** Formal reconciliation of the 69 numbered deliverables + the unnumbered `VISUAL_RESEARCH_CAPABILITIES.md`, against the verified T2 evidence (68, 69) and SEC primary sources. Each row: **original claim → corrected claim → source → affected deliverables → action**. "Affected" lists were located by content search, not memory.

**How to apply:** this register is the authority. Where a listed deliverable still shows the original claim, it is **superseded by the corrected claim here**; bulk file edits are deferred to the Master PRD (P5) consolidation so we change text once, coherently. High-traffic files already corrected inline are marked ✅.

---

## R1 — TrueMotion reference-point count
- **Original:** "TrueMotion tracks 87 body reference points" (treated as current spec in places).
- **Corrected:** Current production = **"over 100 reference points"** (FY2025 10-K, Item 1, verbatim). "87" is a **2021 wrnch-acquisition** figure only — historical provenance, not current.
- **Source:** SEC 10-K `hnge-20251231.htm`; cross-ref 68/69.
- **Affected:** `03_ENGINEERING_ARCHITECTURE`, `33_MODEL_COMPARISON_MATRIX`, `45_HISTORICAL_PRODUCT_EVOLUTION`, `60_FINAL_RESEARCH_COMPLETENESS_AUDIT`, `39_RESEARCH_CHECKPOINT`, `01_SOURCE_REGISTRY`, `REMAINING_UNKNOWNS.md`, `MASTER_FEATURE_MATRIX.md` ✅, `68` ✅.
- **Action:** replace "87 (current)" with ">100 (FY2025 10-K); 87 = 2021 wrnch historical."

## R2 — Landmark-count research status
- **Original:** "current landmark count UNKNOWN."
- **Corrected:** **Count RESOLVED at ">100 reference points"** `[VP]`. BUT model **name/weights, exercise-specific state machines, exact form-correction algorithms remain `[U]`** — do NOT mark TrueMotion "fully resolved."
- **Source:** 10-K + R&D blog (68).
- **Affected:** `06_COMPUTER_VISION_RESEARCH`, `07_DATASET_AND_MODEL_RESEARCH`, `33`, `54_FINAL_UNRESOLVED_UNKNOWNS`, `REMAINING_UNKNOWNS.md`.
- **Action:** move "landmark count" from Unknown→Resolved; keep weights/state-machines/correction-algorithms in Unknown.

## R3 — Surgery outcomes: relative vs absolute, intention vs incidence
- **Original:** surgery reductions cited as single relative figures ("56% fewer spine surgeries", "63% reduction in surgery") without distinguishing intention from incidence or giving absolutes.
- **Corrected:** **Two distinct kinds** (see 69 §A). **INTENTION** (self-reported likelihood, RCTs): knee **−9.4 pp** (JMIR 2018/PMC5943627); low-back **−52% vs +53%**. **INCIDENCE** (actual claims): spine fusion **0.7% vs 1.6% = 0.9 pp absolute** (−56% relative); TKA **3.79% vs 14.21% = 10.4 pp** (−73% relative). **Never conflate; always pair relative with absolute.**
- **Source:** PMC5943627, npj Digital Medicine, AJMC 2024, spinal-fusion observational (69).
- **Affected:** `MASTER_FEATURE_MATRIX.md`, `09_CLINICAL_ASSESSMENT_RESEARCH`, `45`, `35_END_TO_END_USER_JOURNEYS`, any commercial/outcomes deliverable, `68` ✅/`69` ✅.
- **Action:** annotate every surgery claim with (design, intention|incidence, absolute+relative).

## R4 — Patient-reported outcome instruments
- **Original:** several deliverables reference/assume NPRS, Oswestry/ODI, full KOOS/PROMIS as Hinge instruments.
- **Corrected:** **Evidence names only:** VAS 0–100 (single item), PHQ-9, PHQ-2, GAD-7, GAD-2, **RMDQ-11**, **KOOS-PS**, **HOOS-PS**, **SPADI**, **sf-NPAD** (69 §B). **NPRS, full ODI/Oswestry, NDI, full KOOS/HOOS, PROMIS are NOT evidenced** — reclassify any such mention from `[VP]`/confirmed to **`[P]` our proposal** (licensable instruments we may choose), not a Hinge fact.
- **Source:** J Pain Res 2022 (Dove 79727), Frontiers 2021 (69).
- **Affected:** `09_CLINICAL_ASSESSMENT_RESEARCH`, `59_CLINICAL_PROGRAMME_DATA_MODEL`, `52_MOCK_PATIENT_DATA_SPEC`, `35`, `61_MASTER_IMPLEMENTATION_BACKLOG`, `18_COMPETITIVE_ANALYSIS`, `54`, `RESEARCH/12-proprietary-replacements`, `RESEARCH/13-research-roadmap`.
- **Action:** tag the evidenced set `[VP]`; tag all others `[P] (our choice, not confirmed Hinge)`.

## R5 — AI assistant naming (two surfaces)
- **Original:** a single "Robin AI assistant."
- **Corrected:** **Two distinct AI surfaces** — **Robin** = patient-facing assistant (consumer name); **"Care Team Assistant"** = clinician-facing GenAI automating messages/aggregation/profile review (FY2025 10-K naming). "Robin"/"Movement Analysis" do not appear in the 10-K portions read (marketing vs SEC naming).
- **Source:** 10-K (68/69); deliverable 70.
- **Affected:** `15_AI_ASSISTANT` (Wave 5, if present), `MASTER_FEATURE_MATRIX.md` M7 ✅, `70` ✅.
- **Action:** split into patient-facing + clinician-facing specs (done in 70).

## R6 — Member / scale figures
- **Original:** "2M members" used ambiguously (and "2M+ members / 100M+ sessions").
- **Corrected:** Distinguish three different numbers: **>1.5M members treated** (10-K, inception→2025); **~25M contracted/eligible lives** (~22M self-insured +~3M); **100M+ sessions** (dataset marketing). "Members" in the 10-Q = "an eligible life who has engaged … at any point." **3,270 clients** (Q3-2026).
- **Source:** 10-K, 10-Q, IR (68/69).
- **Affected:** `45`, `32_SCREEN_EVIDENCE_ATLAS`, `03`, `MASTER_FEATURE_MATRIX.md`, `15_BACKEND` (if present).
- **Action:** label each figure with its exact denominator.

## R7 — GraphQL operation count
- **Original:** "446 server GraphQL ops" vs "281 distinct ops" appear in different deliverables.
- **Corrected:** **281 distinct operations** is canonical; **446 counted Lazy/Suspense duplicate variants** (prior reconciliation, re-affirmed). Use 281.
- **Source:** `56_GRAPHQL_CAPABILITY_CATALOGUE.json`; APK bytecode.
- **Affected:** `47`–`50` (membership/capability maps), `56`, `48_CLIENT_VS_SERVER_CAPABILITY_MAP`.
- **Action:** standardize on 281; footnote the 446 provenance.

## R8 — Deliverable numbering
- **Original:** "66 deliverables" vs "68 deliverables" quoted inconsistently.
- **Corrected:** **70 entries = 69 numbered (00–68, contiguous) + 1 unnumbered** (`VISUAL_RESEARCH_CAPABILITIES.md`). "66" = highest label pre-session; "68" = pre-session file count. Now max label **71**; next = **72**. Cite by label; say "N entries" when counting.
- **Source:** directory audit (00_INDEX ✅).
- **Affected:** `00_INDEX` ✅, `39_RESEARCH_CHECKPOINT`, `60`.
- **Action:** use the canonical rule in 00_INDEX.

## R9 — Enso regulatory status
- **Original:** "FDA-cleared" (unspecified pathway) in various places.
- **Corrected:** **FDA 510(k) cleared; no PMA** (FY2025 10-K). Enso for Migraine is a distinct device/indication. "Subject to extensive government regulation."
- **Source:** 10-K; product pages (68/69).
- **Affected:** `MASTER_FEATURE_MATRIX.md` M9, Enso-related deliverables.
- **Action:** specify "510(k)" and keep our-own-device clearance as independent `[P]`.

## R10 — Patent count (confirmation, no conflict)
- **Original:** "40 issued / 88 pending" (from investor deck).
- **Corrected:** **Confirmed** verbatim in FY2025 10-K ("40 issued patents and 88 pending … for TrueMotion", as of 31-Dec-2025); patents begin expiring **Jul 2033**. No change — upgrade confidence to primary-source `[VP]`.
- **Affected:** `02_PATENT_PORTFOLIO_ANALYSIS`, matrix IP note.

## R11 — Financial metrics status
- **Original:** revenue/ARR/retention = `[U]`.
- **Corrected:** **Resolved for current period** `[VP]`: Q3-2026 rev $235M (+52%), FY guide $880M, gross margin 87%, net income $57.4M, FCF $113M, LTM billings $960.3M. **NRR + segment split still `[U]`.**
- **Source:** 8-K/10-Q Q3-2026 (69).
- **Affected:** `15_BACKEND`/commercial deliverables, `66_PARALLEL_DEVELOPMENT_PLAN`, `55_FINAL_PRODUCT_READINESS_MATRIX`.

## R12 — Research completion status
- **Original:** `60_FINAL_RESEARCH_COMPLETENESS_AUDIT` / `55_FINAL_PRODUCT_READINESS_MATRIX` imply research is "final/complete."
- **Corrected:** **NOT complete.** Resolved since: landmark count, financials, clinical instruments, care model, AI naming. **Still proprietary/unknown:** TrueMotion weights + model name, exercise-specific CV state machines, exact form-correction algorithms, HingeScore formula, automated progression algorithm, Robin/Care-Team-Assistant prompts+guardrails+tool scope, NRR/segment financials, member-only runtime behaviours (need authorized access).
- **Action:** treat 55/60 as point-in-time; this register + the Master PRD (P5) are the current state.

## R13 — "Symmetry" movement metric
- **Original:** flagged unverified in matrix.
- **Corrected:** **Still absent** from all public sources read. Confirmed functional metrics: **Range of Motion, Strength, Endurance, Balance** (not symmetry). Keep flagged, do not adopt as a Hinge metric.
- **Affected:** matrix M3 ✅, `06`, `13_MOVEMENT_ANALYSIS`-type deliverables.

## R14 — Duplicate / overlapping research
- **Original:** screen inventories exist in `04_PUBLIC_SCREEN_INVENTORY`, `32_SCREEN_EVIDENCE_ATLAS`, `VISUAL_RESEARCH_CAPABILITIES.md`, and now `68 §1`.
- **Corrected:** **`68 §1` (from the user manual) is the most complete screen source** for the camera/playlist flow; the others are earlier/partial. Deduplicate into the Master PRD screen inventory (P5); keep older ones as historical.
- **Action:** Master PRD screen inventory supersedes; cite 68 §1 as primary.

---

## Summary of reclassifications
| Item | Was | Now |
|---|---|---|
| Reference points | 87 (current) | >100 (FY25 10-K); 87 = 2021 wrnch |
| Landmark count | Unknown | Resolved >100 (weights still Unknown) |
| Surgery figures | relative only | relative + absolute; intention vs incidence |
| PRO instruments | NPRS/ODI/PROMIS assumed | only VAS/PHQ/GAD/RMDQ-11/-PS/SPADI/sf-NPAD evidenced |
| AI assistant | Robin only | Robin (patient) + Care Team Assistant (clinician) |
| Members | "2M" ambiguous | >1.5M treated / ~25M lives / 100M+ sessions |
| GraphQL ops | 446 vs 281 | 281 canonical |
| Financials | Unknown | Q3-2026 resolved (NRR/segments still Unknown) |
| Completion | "final" | point-in-time; proprietary unknowns remain |

**Research completion verdict:** evidence base is now strong and internally reconciled, but **research is NOT complete** and **exact feature parity is NOT claimed** — proprietary model weights, CV state machines, clinical thresholds, correction algorithms, HingeScore, progression logic, and member-only runtime behaviours remain unavailable without authorized access.
