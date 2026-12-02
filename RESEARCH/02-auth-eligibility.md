# 02 — Registration, Authentication & Eligibility Architecture

## Authentication [V names] / [I flow]
- **Auth0 OAuth2** via custom domain `xmlogin.hingehealth.com`; `com.auth0.android.provider.RedirectActivity` handles the callback (PKCE authorization-code flow inferred). Tokens: `Authorization: Bearer`, `refresh_token`, `grant_type`, `client_id` literals.
- Session/biometric gate: `requireLocalAuthentication`, `USE_BIOMETRIC`, `ScreenLockModal`.
- Auth states: `UserIsAuthenticated`, `UserHasInvalidCredentials`, `PhoenixBffAuthenticationFailed`.

## Two distinct gates [V names] / [I semantics]
### Gate 1 — Phone-number verification (sign-in)
`UserPhoneVerificationEligibleQuery` → if the number resolves to a provisioned member, an OTP is sent/validated via `postBffValidateOtp` (`verifyMobileNumberModal`). A number not tied to a member record cannot proceed. **Server-enforced.**

### Gate 2 — Insurance eligibility (registration)
First name / last name / DOB / ZIP → `UserInsuranceEligibilityQuery` on `phoenix-bff.hingehealth.com`, gated by `shouldRunInsuranceEligibilityCheck`, matched against partner-supplied member/insurance rosters. No match → `UserInsuranceEligibilityQueryFailed` → "We couldn't find a match." **Server-enforced** (confirmed indirectly: logcat E7 showed the app online, no network/TLS error, no crash around the failure).

## Client-side vs server-enforced (the key distinction) [I, high confidence]
| Check | Where enforced | Evidence |
|---|---|---|
| Field presence/format (non-empty, DOB/ZIP format) | **Client** | standard form validation; cheap, local |
| Phone verifiability (is this a member?) | **Server** | `UserPhoneVerificationEligible*` query to BFF |
| OTP correctness | **Server** | `postBffValidateOtp` |
| Insurance/member match | **Server** | `UserInsuranceEligibilityQuery` to BFF |
| Token issuance / session | **Server (Auth0 + BFF)** | OAuth2 |

**Consequence:** the gates are authoritative server-side. The client cannot be edited to pass them, and doing so is out of scope. There is no individual-purchase or region path (public docs E8): access requires a US employer/health-plan sponsor, a covered family member, or Hinge Health Global via an employer.

## What can be studied WITHOUT registration [V]
- The entire pre-auth surface: splash, Auth0 login screen, registration WebView, phone-verify modal.
- The whole client *build* statically: screen names, libraries, deep links, feature symbols, native modules.
- Public help/marketing content.

## What CANNOT be studied without authorized access [U]
- Any post-auth screen's real content/behavior; actual GraphQL request/response schemas; server matching/scoring logic; clinical workflows.

## Phase B note
A **separate LOCAL mock** auth/eligibility environment (no calls to Hinge's backend) is designed in [06-mock-auth-eligibility-design.md](06-mock-auth-eligibility-design.md) to support prototyping our own independent app.
