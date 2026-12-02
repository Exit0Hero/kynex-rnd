# 23 — Clinical Validation Plan (PROPOSED)

How we would establish that our measurements and any clinical claims are valid — because **research + engineering tests are NOT clinical validation**. Gated by regulatory scope ([RESEARCH/14], 24) and clinician governance ([37]).

## Scope decision first
Wellness/education MVP (no diagnostic/treatment claims) needs validation of *measurement accuracy* + *safety*, not clinical-efficacy claims. A SaMD/clinical-claim product needs efficacy evidence + regulatory submission. Recommend wellness-scoped launch; validate before escalating claims.

## Validation tiers
1. **Technical/measurement validity** (engineering + sample study):
   - Joint-angle/ROM accuracy vs goniometer + optical mocap on a consented sample; report MAE (°), bias, test-retest ICC. Acceptance bands clinician-ratified (methodology MDC/MCID, [11]).
   - Rep-count accuracy vs human count.
   - Across body types, clothing, lighting, camera angle, seated/standing/lying ([25]).
2. **Safety validity:** red-flag screening sensitivity; "stop if pain" behavior; no harmful guidance (clinician review of all cues).
3. **Usability/accessibility:** task success, comprehension of guidance, WCAG conformance.
4. **Clinical efficacy (only if we make clinical claims):** prospective study (e.g. pain/function outcomes over 12 weeks) with validated PROs (09); comparison/control; pre-registration; independent analysis. This is the bar Hinge meets (JMIR 2018/2020, etc.) — expensive, slow, and gated on regulatory strategy.

## Evidence base to build on (reference)
Hinge's published studies (RESEARCH/10) and PEDro (09) inform our outcome measures and benchmarks — as *references*, not our validation.

## Governance & ethics
- IRB/ethics approval for any human study; informed consent; data governance (DPDP/HIPAA/GDPR).
- Clinician sign-off register ([37]) complete before any clinical claim.
- Regulatory counsel confirms SaMD vs wellness and the required evidence (CDSCO/FDA; [RESEARCH/14], 24).

## Hard rule
No clinical or therapeutic claim ships without tier-4 evidence + regulatory clearance. Measurement/safety validation (tiers 1–3) gates even the wellness MVP's quantitative features (ROM/score shown to users carry an explicit non-diagnostic disclaimer until validated).
