# 14 — India-First Clinical, Privacy, Security & Regulatory Assessment

Scope: what an **independent** movement-coaching app must satisfy to operate in India. **This is research, not legal advice** — confirm with Indian regulatory counsel before launch. Sources are public [V-pub]; several points are explicitly **[U]** pending the current rule text.

## 14.1 Privacy — DPDP Act 2023 + DPDP Rules 2025 [V-pub]
- **No separate "health data" category** in the Act; health data is handled under the general regime (the 2025 Rules elaborate). One secondary source claims a sensitive category — treat as **[U]** until confirmed against the official Rules.
- **Consent:** must be free, specific, informed, unambiguous, by clear affirmative action, in plain language. Blanket/implied consent is not reliable for patient data.
- **Data-principal rights:** access, correction, erasure, and **withdraw consent** — our app must implement all (Settings → data export/delete).
- **Breach duties:** security safeguards + breach notification apply.
- **Children:** special handling; verifiable parental consent where applicable.
- **Design implications:** granular consent at onboarding; purpose limitation; data-minimization; in-app rights fulfillment; a documented processing record.

## 14.2 Medical-device regulation — CDSCO / MDR 2017 (SaMD/MDSW) [V-pub] / [U status]
- **SaMD is regulated under the Medical Devices Rules, 2017** when the software meets the device definition. **General wellness apps are out of scope.**
- **The core question for us [U→decision]:** is our app "general wellness/fitness coaching" (out of scope) or does it make a **therapeutic/clinical claim** (→ SaMD, risk class A–D)? Rep/ROM "guidance" without clinical claims leans wellness; pain-treatment or PT claims lean SaMD.
- **CDSCO MDSW guidance status is unsettled:** draft dated Oct 21 2025; some sources cite a 2026 finalization (CDSCO/MD/GD/MDSW/01/2026). **Confirm the live version [U].**
- **If SaMD:** expect ISO 13485 (QMS), ISO 14971 (risk), IEC 62304 (software lifecycle); novel-software prior-permission route (Forms MD-26/MD-27) for no-predicate software.
- **Strategy:** scope the MVP as wellness/education (no therapeutic claims, strong disclaimers) to stay out of SaMD initially; treat any clinical claim as a deliberate gate into CDSCO.

## 14.3 Telemedicine (if we add coaching/video) — Telemedicine Practice Guidelines 2020 [V-pub]
- Apply to **RMPs registered under the IMC Act 1956** (allopathic). Cover text/audio/video. **Exclude consultations outside India's jurisdiction.**
- Documentation rules apply regardless of mode; some actions require a live **video** consult.
- **Physiotherapist status is [U]** under these guidelines (they target RMPs). If our coaches are physiotherapists, verify the applicable professional framework separately.
- **Implication:** any India telehealth/coaching must use India-registered, appropriately-licensed practitioners, with records and consent per the guidelines.

## 14.4 ABDM (Ayushman Bharat Digital Mission) [U]
- Whether to integrate ABDM (ABHA IDs, health-record interoperability) is **[U]** and optional; relevant if we exchange health records. Confirm standards if pursued.

## 14.5 Security baseline (independent of the above)
- Encryption in transit (TLS) and at rest; secrets management; least-privilege backend; audit logging; PHI segregation; secure auth (OIDC + MFA option); mobile hardening (no secrets in bundle — note Hinge ships only public endpoints in its bundle, a good pattern).

## 14.6 Readiness verdict (India-first)
| Area | Verdict |
|---|---|
| Privacy (DPDP) | Implementable now; build consent + rights in from day one |
| Wellness-scoped MVP (no clinical claims) | **Lowest-friction path**; likely outside SaMD |
| Clinical-claim product (SaMD) | Significant: QMS + CDSCO pathway + validation — gate deliberately |
| Telemedicine/coaching | Needs India-licensed practitioners + guideline compliance |
| Open items [U] | DPDP health specifics; CDSCO MDSW live status; physio scope; ABDM |

**Recommendation:** launch an India-first **wellness-and-education-scoped** MVP (movement coaching, no diagnosis/treatment claims, strong disclaimers, DPDP-compliant consent), and treat clinical claims, telemedicine, and devices as separately-gated expansions with counsel + validation.
