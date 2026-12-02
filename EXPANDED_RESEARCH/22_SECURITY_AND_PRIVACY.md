# 22 — Security & Privacy (PROPOSED)

Security/privacy design for our independent app, India-first (DPDP) with GDPR/HIPAA-readiness. Extends [RESEARCH/14]. PROPOSED; legal review required.

## Privacy (DPDP Act 2023 + Rules 2025 — India-first)
- **Granular consent** at onboarding (free, specific, informed, unambiguous, plain language); separate consents for health data, analytics, camera.
- **Data-subject rights in-app:** access/export, correction, **erasure**, **withdraw consent** ([20] consents, export/delete).
- **Purpose limitation + data minimization**; no PII to third parties without consent.
- **Breach notification** process; records of processing.
- **Residency:** India-region storage option.
- GDPR/HIPAA-readiness for other markets (DPA, BAA with vendors).

## Security controls
| Area | Control |
|---|---|
| Transport | TLS 1.2+; cert management; (app) consider pinning |
| At rest | DB encryption + field-level for PII/health; KMS-managed keys |
| Auth | OIDC, short-lived JWT + refresh, MFA option, biometric unlock (client) |
| Authorization | least-privilege, per-user data scoping, RBAC for clinician/admin console |
| Mobile | no secrets in bundle (Hinge ships only public endpoints — good pattern); secure storage (Keystore/Keychain); jailbreak/root awareness |
| Camera data | **processed on-device; video not recorded/transmitted** (competitor + privacy norm) — key selling point |
| Backend | input validation, rate limiting, WAF, dependency/SBOM scanning ([36]), secrets manager |
| Audit | audit_log for clinical/admin/data actions; tamper-evident |
| AI assistant | prompt-injection defenses, PII redaction in logs, clinical guardrails ([15]) |
| Vendors | chat/video/analytics under DPA/BAA; data-flow mapped |

## Camera/biometric specifics
- On-device pose inference; landmarks are not biometric identifiers but treat as sensitive; explicit camera consent; no raw video leaves device by default.
- Clear UI when camera is active.

## Observability without over-collection
Consented analytics; error monitoring with PII scrubbing; separate clinical audit from product analytics.

## Gates
Pen-test + privacy review before launch; DPDP compliance sign-off; vendor agreements; [23] safety. Regulatory scope (wellness vs SaMD) sets additional obligations ([RESEARCH/14], 24).
