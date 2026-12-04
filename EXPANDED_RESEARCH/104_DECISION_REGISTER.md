# 104 — Consolidated Decision Register (Priority 4)

**2026-12-03.** The single authoritative record of **what has been decided, on what evidence, and what is still open**, consolidating deliverables 00–102 (+ RESEARCH/, MASTER_FEATURE_MATRIX, MASTER_PRD). This supersedes scattered conclusions. Where two documents conflict, **this register wins and names the live source.** Historical documents are **retained, not deleted** — the "Superseded map" says which to stop citing.

**Evidence tags:** `VERIFIED` (authorized public evidence about Hinge/competitors) · `MEASURED` (our own experiment, real data) · `DEMO` (our code runs on synthetic/self-authored data) · `PROPOSED` (our design) · `UNPROVEN` (needs a gate) · `SUPERSEDED`.

## A. Authoritative decisions (live)
| # | Decision | Status | Basis (live source) |
|---|---|---|---|
| D1 | Build a software-only platform; **no Enso / wearable / hardware** | FIRM | scope change (74–75); PRD 73 |
| D2 | **Real human-instructor video**, not 3D avatars | FIRM | product principle; differentiates vs Sword (96) |
| D3 | Pose model = decided by **comparative testing**, not prior commitment. Default lean: **retain + improve MediaPipe** (Kynex's audited engine is mature, 108 §4); RTMPose/MoveNet only if a head-to-head goniometer study shows a meaningful validated advantage. Model-agnostic harness retained | **RE-OPENED** (109; user directive) | 93; 108 §4; `experiments/x1_cv/` |
| D4 | CV **rep-counting / real-time** is feasible; **absolute single-RGB ROM is UNPROVEN and at-risk vs MDC** | FIRM finding | 85/92; methodology DEMO (5/5 + pipeline self-test); device = UNMEASURED |
| D5 | Enter market at **Tier A (relative-progress, clinician-supervised)**; pursue absolute-CV + RCT for Tier B | RECOMMENDED | 98; 102 |
| D6 | Personalization = **explainable rules engine, clinician-in-the-loop, never autonomous** | FIRM | 86; engine `x4_shadow_mode`; governance 97 |
| D7 | Personalization safety approach is **DEMO only** (31/31 + 0/30k property + 87% mutation); clinical validity UNPROVEN | FIRM | 94; property/mutation results |
| D8 | **Do NOT compete head-on on conversational AI** (Sword Phoenix ahead); edge = evidence/transparency + human augmentation | FIRM strategy | 96; 99 |
| D9 | The evidence/transparency "triad" is a **contingent, non-exclusive roadmap, NOT a moat** | FIRM (corrected) | auditor 101; 99 |
| D10 | Published **AI-safety eval suite** (67) is a genuine transparency *method* but a demo, not a moat | FIRM | 101; S10 in 99 |
| D11 | Regulatory posture (SaMD vs relative) is a **foundational architecture decision, decide before build** | OPEN-GATE | 98; HI-8 |
| D12 | FTO requires **qualified counsel**; AI landscape (95) is **not** clearance | FIRM constraint | 95; 101; HI-6 |
| D13 | Production remains **PAUSED**; only isolated experiments authorized | FIRM | user directive; 102 |
| D14 | **Kynex collaboration = in ACTIVE DISCUSSION** (user in direct talks with the Kynex dev, who invited integration proposals). Evaluate as a **potential collaborative product conditional on a formal agreement** (109). Build differentiators (X4, recovery score, 107 AI spine) as **host-agnostic, API-reading, draft-only modules** meanwhile; **do not build inside their repo / no branches / no pushes until [LA] = a signed IP+collaboration agreement (Gate 0) exists** | CONDITIONAL (109; user-reported context) | repo is all-rights-reserved (`"private":true`, no LICENSE); read-only audit ≠ right to build in — agreement pending |
| D15 | Kynex is a **strong, source-verified foundation AND a potential collaborative host** (conditional on Gate 0), not a free-to-extend base and not merely a competitor. D2 (human video — convergent, Kynex also intends video) and D13 (pause) **not overridden**; D3 **re-opened** | CONDITIONAL | 108; 109; 106 |
| D16 | **Kynex is architecturally sound for progressive horizontal scaling to ~1M via INFRASTRUCTURE** (stateless app tier, `autoscale` target, `clinicId` on 10/13 schema files) — **not an application-foundation limit.** Scale is an infra programme, not a rebuild | VERIFIED [TF] (109 §2) | code: `auth/sessions.ts`, `.replit`, schema |

## B. Verified facts about the field (stable)
- Hinge: on-device TrueMotion 2D+3D, 40 issued/88 pending patents, documented PRO set + MCIDs; surgery **intention vs incidence** must never be conflated (69). `VERIFIED`
- Sword: rebranded Sword Inc.; acquiring Headspace (~$300M) + Kaia (~$285M); **Phoenix real-time voice AI** (ahead); CV leans on **Thrive Pad depth**; evidence overwhelmingly company-authored (96). `VERIFIED` (with "could not verify" list in 96)
- Field-wide: **nobody publishes patient-population CV accuracy**; no independent head-to-head RCT; recovery scores are proprietary/unvalidated (96/98). `VERIFIED`
- Competitive caution (auditor 101): Kaia brought its own phone CV; Sword's depth path may be an **accuracy advantage**; "no published accuracy" is a field norm, not a Sword-specific weakness. `VERIFIED`

## C. Our experimental results (honest, this programme)
| Experiment | Result | Tag | Not |
|---|---|---|---|
| X1 analysis methodology | 5/5 unit tests; end-to-end pipeline self-test passes (ROM 100.0°, reps 10/10; noise→MAE 2.32°, ICC 0.996) | `DEMO`/`SIMULATED` | NOT device/model accuracy — that needs HI-1 |
| X1 device accuracy | **not run** — template empty | `UNPROVEN` | no fabricated numbers anywhere |
| X4 rules engine | 31/31 scenarios, **0/30,000** property counterexamples, **87%** mutation score; found+fixed a real override-progress defect | `DEMO` | NOT clinical validation — needs HI-3/HI-4 |
| 67 AI-safety suite | naive 2/38 vs guarded 38/38 | `DEMO` | self-authored probes; not independently exercised |

## D. Open gates (full detail in readiness register 105)
CV device accuracy (R1) · personalization clinical validity (R2) · red-flag detection (R14) · FTO (R5) · regulatory posture (R3) · governance stand-up · recovery-score validity · independent RCT · low-end viability. **None closed.**

## E. Superseded / outdated map (retained for history — stop citing as current)
| Stop citing | Use instead | Why |
|---|---|---|
| 81's "research ready to close" optimism | 102 verdict | over-optimistic; corrected by auditor |
| 89 S6 "never regress = defect" metric | 94 / 99 | a safe explained regress is valid, not a defect |
| 91 interim per-axis verdict | **102** | 102 incorporates X1/X4 + auditor |
| 89 superiority matrix | **99** | 99 adds DEM/TFU/CU/UNS + auditor demotions |
| 90 unproven-capability register (standalone) | **100 + 105** | folded into risk + readiness registers |
| "13/13 shadow-mode" (early 94) | 94 current (**31/31** + property + mutation) | expanded + hardened |
| "method verified ⇒ accuracy narrowed" (early 92/99/100) | D4 above; S8=[UNS] | struck by auditor 101 |
| Enso / wearable content in pre-74 docs | D1 | scope removed |
| Any single-count "66 vs 68" numbering confusion | 71 reconciliation | resolved |
| 74/80 Kynex "0-rep bug" + "rough shell" criticisms | **106** re-audit | fixed in the upgraded build; setup-gate added, app rebuilt — stop citing these |
| Kynex basics (setup gate, on-device privacy, bilingual) as *our* differentiators | **106** | they now match these — table-stakes, not differentiators |
| Any drift toward "Kynex is a greenfield/base to integrate into" (107/108 drafts) | **108 §15 (D14/D15)** | corrected: no right to build in; reversal was code-admiration, not strategy — build host-agnostic |
| Financial figures in management-facing docs | separate financial model (not here) | directive: keep separate |

## F. Reading order for a new reviewer
1. **102** (verdict) → **100** (risks) → **105** (gates) → **103** (who's needed).
2. Evidence depth: **92/93** (CV), **94** (personalization), **96** (Sword), **98** (validation), **99** (advantages), **101** (auditor).
3. Build spec (when unpaused): **73** (PRD), **77** (eng specs), **97** (governance).
4. Everything else in `00_INDEX.md` is background/historical; see the superseded map before citing.

**Rule going forward (per directive):** no new document unless it carries **new evidence, experimental results, or operational instructions.** Analysis and opinion updates go into THIS register and 105, not new files.
