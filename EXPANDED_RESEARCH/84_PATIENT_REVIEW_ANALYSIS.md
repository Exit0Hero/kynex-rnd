# 84 — Patient Review & Complaint Analysis + Outperformance Opportunities (W13)

**2026-12-02 · Phase II fresh research.** Public reviews only (App Store, Google Play aggregators, Trustpilot, ComplaintsBoard, JustUseApp, OnClarity). Tags: **VP** clearly-sourced (named reviewer + URL) · **ANEC** anecdotal/thin/third-party-analytic. Enso/hardware complaints excluded per scope.

## Rating landscape (the key framing)
- **App Store (US):** 4.9/5, ~180K ratings. **Google Play:** ~4.85–4.9, ~26–31K. **Trustpilot (UK):** **3.0/5**, 78 reviews — polarized **U-shape** (43% 5★ / 37% 1★).
- **Interpretation:** the ~4.9 app-store average is dominated by in-app prompts to engaged users; Trustpilot/ComplaintsBoard capture the dissatisfied tail. Complaint *themes* are robust (repeat named reviewers across independent sites), but true **population prevalence is unknown** — the high app-store average is the main counter-signal and the reason to **size every issue with real telemetry before over-building**.

## Recurring complaints (ranked frequency × severity)
| Rank | Theme | Sev | Evidence | Fix type |
|---|---|---|---|---|
| A | **Aggressive/unwanted communication & sales pressure** (most frequent) | High | VP (5+ named reviewers/quarter: "called 4 times to be removed", "harass me over text") | **process/consent** |
| B | **Surprise insurance billing without clear consent** | High | VP ("charge your insurance $250 a pop", "$1,800", "$1000 without letting you know") | **process/consent** |
| C | **Weak/reverting personalization** ("generic, repetitive", "stuck at level 40", silently reverts to easier/standing) | Med-High | VP | **product/R&D** |
| D | Coaching/PT responsiveness & individual attention (double-edged — also #1 praise) | Med-High | VP ("unavailable for weeks", "doesn't listen") | process/ops |
| E | App bugs/UI/login (network errors, no landscape, device support) | Med | VP + ANEC | engineering |
| F | **Camera/motion-tracking reliability** ("glitchy, counting incorrectly") | Med | **mostly ANEC/dated** (OnClarity ~4%; legacy-sensor quotes) — **instrument first** | product/R&D |
| G | Cancellation / data-deletion friction | High (when it occurs) | VP ("can't use devices anymore", account not deleted, no refund) | process |
| H | Onboarding-incentive bait-and-switch (promised mat/massage gun) | Low-Med | VP | process |
| I | Eligibility/coverage confusion | Low | VP | process |

## Praise themes — DO NOT regress
1. **Human care team / coaching + PT** (the dominant positive). 2. **Real pain relief & mobility outcomes.** 3. **At-home convenience.** 4. **$0 / low out-of-pocket for covered members** (the billing issue is *surprise*, not member cost). 5. **Exercise variety / program-hopping** for engaged users.

## Measurable outperformance opportunities (each testable)
| # | Opportunity (complaint) | Target metric | Lift |
|---|---|---|---|
| O1 | **Consent-first billing & cost transparency** (B,I) | 100% of billable events preceded by an acknowledged cost screen; "unexpected charge" tickets → ~0 | process |
| O2 | **Opt-out-respecting, low-pressure comms** (A — the top complaint) | <1% report repeat contact after opt-out; one-tap instantly-honored unsubscribe; outreach cadence cap | **process — cheapest, clearest differentiator** |
| O3 | **Genuinely adaptive personalization** (C,D) | >95% of difficulty/pain flags produce a *persisted* plan change with no silent revert; "why this exercise" rationale shown; no progression dead-ends | **product/R&D — validates our adaptive CPE** |
| O4 | **Camera-setup / tracking reliability SLO** (F) | first-attempt setup success >~90%, rep-miscount <Y% — **instrument the real rate FIRST** (evidence thin) | product/R&D (de-risked by our setup-gate, 77 CV-003) |
| O5 | **Faster coach-response SLA** (D) | published median + p90 time-to-first-coach-response (<24–48h) | ops |
| O6 | **Frictionless cancellation & data deletion** (G) | % self-served without a call; deletion completed within stated SLA (e.g. 72h); clear pro-rata refund | process |
| O7 | **App stability / login hardening** (E) | crash-free sessions, login-error rate, cold-load time; add landscape + current-device support | engineering |
| O8 | **Honest onboarding incentives** (H) | incentive-fulfillment = 100% | process |

## Strategic read
- **Several of Hinge's strongest complaints (A, B, G, H) are business-process/consent failures, not technology** — we can out-trust Hinge cheaply and measurably, independent of R&D. This is a real, low-risk differentiation lever.
- **The one big product/R&D opportunity with solid evidence is C (adaptive personalization)** — "generic, repetitive, reverts, dead-ends." This directly validates our **clinician-governed adaptive CPE** (77 CPE) as a genuine, user-demanded differentiator — provided we actually deliver persisted, explained adaptation.
- **Camera reliability (F)** is a *hypothesis*, not a proven gap — evidence is thin/dated. **Instrument before investing**; our setup-coaching gate (77 CV-003) addresses the most likely failure mode regardless.
- **Protect the praise moat:** human care team + real outcomes. Any automation (AI) must *augment*, not replace, the human relationship users value most.

## Evidence-quality flags (honest)
- Camera-failure prevalence + the "~5% login / ~4% camera / ~3% equipment" figures are **single-source third-party analytics (ANEC)** — treat as hypotheses, size with telemetry.
- **Reddit was unreachable** (crawler blocked) → first-hand forum sentiment UNVERIFIED; a manual Reddit pass (r/physicaltherapy, r/chronicpain, r/pelvicfloor) is recommended before roadmap commitment.
- App-store 4.9 vs Trustpilot 3.0 sampling gap means **theme-robust, prevalence-uncertain** — don't inflate complaint prevalence.
