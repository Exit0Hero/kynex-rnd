# 28 — Development Roadmap

Phased, gate-driven. Each phase lists scope, prerequisites (gates), and exit criteria. All estimates are rough and assume clinician + legal resources. Development starts only after review ([55] re-score).

## Phase 0 — Gates (before any build)
- **Clinical scope decision** (wellness vs SaMD; recommend wellness-first, [RESEARCH/14]).
- **Patent FTO** on rep/form/scoring ([24] IPR1) + instrument/dataset licensing ([36]).
- **U12 native build** proven (VisionCamera v4/RN0.88) or stack adjusted.
- **Clinician lead onboarded**; sign-off register opened ([37]).
Exit: go/no-go with scope + budget.

## Phase 1 — MVP (wellness-scoped, India-first) ~6–10 wks eng (after Phase 0)
Auth+entitlement, onboarding+baseline (licensed PROs), our exercise catalog (seed regions), **camera session: pose+reps+ROM+basic form cues** (PoseFit), pain log, progress + our index (non-clinical-claim), notifications, accessibility, minimal backend (19/20), DPDP consent/rights, local research simulator ([51]) for dev/test.
Gates: clinician-authored catalog + thresholds; validation tier 1–3 ([23]).

## Phase 2 — Care + content + config ~8–12 wks
Coaching chat + video (telehealth-compliant), clinician console ([16]), educational library, dynamic config/server-driven UI ([58]), offline sync, achievements/incentives, observability, AI assistant v1 (guardrailed, [15]).

## Phase 3 — Specialist programs + scale (each separately gated)
Pelvic / pregnancy / perisurgical programs (specialist clinician + regulatory), prevention/maintenance, ML personalization (post-validation), additional regions, iOS parity, markets beyond India.

## Phase 4 — Device (only if in scope)
Integrate a *cleared* TENS device (not self-built); regulated path.

## Cross-cutting (every phase)
Clinician sign-off before shipping any clinical rule; SBOM/license CI; security/privacy reviews; validation before any clinical claim; patent re-check for new CV/scoring features.

## Critical path / long poles
1. Clinical authorship + validation (not engineering) — the dominant constraint.
2. Regulatory scope + telemedicine compliance.
3. Patent FTO.
4. Native CV build viability (U12).
