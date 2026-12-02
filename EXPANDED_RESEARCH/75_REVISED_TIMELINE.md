# 75 — Revised Development Timeline

**2026-12-02 · Priority-2.** Recalculates the prior ~540-day (~18-month single-stream) estimate. Units: **PD = person-days**; **cal = single-stream calendar days**. The headline is NOT one number — it's **engineering effort (compressible) vs the production floor (not compressible)**.

## Assumptions applied
No Enso/wearable/device-regulatory (removed). Reuse: **PoseFit native substrate** (U12-verified CV path, design system, persistence) + **Kynex as requirements/UX/schema reference** (74 — low code reuse, moderate design reuse). **Licensed CV model** (MediaPipe). **AI-assisted dev** (Claude Code/Codex) accelerates boilerplate-heavy code. **Commercial LLM APIs** (no model training). **Managed cloud**. **Parallel workstreams**. **Existing research + Master PRD (73)** removes most discovery.

**What AI/headcount CANNOT accelerate (hard floors):** clinical validation (real patients, time-bound), instructor-video production/approval (studio+talent+physio review, or licensing lead time), security/HIPAA-SOC2 certification (audit cycles), real-world CV accuracy validation (physical ground-truth capture), and beta→production hardening in market.

## Per-module estimates

| Module | From-scratch (cal) | With reuse+AI (cal) | Eng PD | Clinical PD | On critical path? |
|---|---|---|---|---|---|
| Auth/onboarding (ONB) | 25 | 10 | 15 | 2 | no |
| Assessment (ASSESS) | 30 | 15 | 18 | 8 | partial |
| **Personalization engine (PLAN)** | 60 | **45** | 50 | **25** | **yes (clinical rules+validation)** |
| Exercise player (EX) | 40 | 20 | 28 | 5 | no |
| **CV engine (native)** | 70 | **30** | 45 | 6 | partial (accuracy validation) |
| Movement analysis + recovery score | 35 | 25 | 25 | 12 | yes (validation) |
| Robin (patient AI) | 35 | 20 | 24 | 6 (safety) | partial |
| Care Team Assistant (clinician AI) | 30 | 18 | 22 | 5 | no |
| Behavioural/coaching (COACH) | 25 | 12 | 16 | 3 | no |
| Care team (messaging/video/booking) | 45 | 25 | 32 | 4 | no |
| Programme config (PROG) | 25 | 12 | 14 | 6 | no |
| Membership/entitlement (ENT) | 40 | 22 | 28 | 0 | no |
| Backend/infra/DB | 50 | 25 | 40 | 0 | yes (foundation gate) |
| Clinician portal | 40 | 22 | 30 | 4 | no |
| Enterprise portal | 30 | 18 | 22 | 0 | no |
| Security/privacy arch + **cert** | 40 | 30 | 30 | 0 | **yes (audit cycle, not AI-accelerable)** |
| **Instructor-video content** | 90 | **45** (licensing) | 10 (eng) | 20 (physio approval) | **yes (calendar-bound)** |
| **Clinical validation programme** | 120 | **120** | 10 | **60** | **yes — the dominant floor** |

**Engineering PD total (with reuse+AI): ≈ 460 PD.** **Clinical PD total: ≈ 170 PD.**

## The 10 required fields — how they're covered
1. **From-scratch duration** / 2. **with-reuse duration** / 3. **eng PD** / 4. **clinical PD** — table above.
5. **Dependencies:** Backend/DB + auth are the foundation gate (everything depends on them → build first). CV depends on PoseFit substrate (ready). Personalization depends on assessment + CV measurements. Portals depend on backend. Validation depends on a working end-to-end build + content.
6. **Testing:** each module +25–40% of its build for unit/integration/E2E; AI-assisted test generation helps. CV + personalization need the largest test surface.
7. **Validation:** CV accuracy (vs goniometer/mocap, MDC/MCID — 69), recovery-score validation, personalization safety review, outcome study — **these are calendar-bound, not PD-bound.**
8. **Acceleration opportunities:** AI coding on CRUD/API/UI/portals (big win); managed cloud (infra win); LLM APIs (no training); content **licensing** vs original production (biggest content win); parallel streams.
9. **Minimum realistic duration:** see critical path below — **not below ~9 months to production-grade** regardless of headcount.
10. **Production acceptance criteria (per module):** typed + tested (CI green), security-reviewed, accessibility AA, and for clinical modules **clinician sign-off + validation evidence**; CV must hit pre-set MDC/MCID accuracy on a held-out device set; AI modules must pass the deliverable-67 suite at 0 Critical/High.

## Critical path (the real constraint)
```
Backend/DB foundation (25) → CV + player + assessment (parallel, ~30) →
Personalization engine + measurement (45, clinical-gated) →
end-to-end build → [Clinical validation 120 + Instructor content 45 + Security cert 30, overlapping] →
beta hardening in market → production
```
**Dominant floor = clinical validation (~120 cal) + content (~45) + certification (~30)**, which overlap but cannot be collapsed by adding developers or AI. Engineering can finish a feature-complete build in **~4–6 months** with a parallel team, but **production-grade acceptance** is floored by validation/content/certification/beta at **~9–15 months** depending on team size and whether content is licensed vs produced.

## Revised headline vs the 540-day baseline
- **Engineering build effort** drops materially (no Enso, reuse, AI assist): feature-complete engineering ≈ **4–6 months** wall-clock with a parallel team (vs the old ~18-month single-stream framing).
- **BUT production-grade, commercially-sellable, clinically-validated** is **NOT** 4–6 months — the **~9–15-month floor** from validation + content + certification + beta stands. Adding developers/AI does **not** move this floor. (Detailed headcount scenarios: deliverable 76, P5.)
- **Do not confuse a feature-complete prototype with a commercially deployable healthcare product** — the gap between them is exactly the non-accelerable floor above.
