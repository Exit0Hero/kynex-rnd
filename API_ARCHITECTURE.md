# API_ARCHITECTURE.md — Hinge Health Android

Evidence from Hermes bytecode string table (read-only). No traffic was intercepted; no certificate pinning was touched. Tags: **[V]** string literal present in binary, **[I]** inferred, **[U]** undetermined.

## Transport
- **GraphQL over HTTPS via Apollo Client.** `ApolloClient` and `/graphql` literals present; "GraphQL" appears 70+ times. **[V]**
- Primary endpoint: **`https://phoenix-bff.hingehealth.com/graphql`** (a backend-for-frontend). **[V host] [I path]**
- Auth header: `Authorization: Bearer <token>` literals present. **[V]**
- Networking native layer: OkHttp (`okhttp3/internal/publicsuffix/*` resources in APK). **[V]**

## Authentication — Auth0 OAuth2
- `auth0` / `Auth0` literals, `client_id`, `grant_type`, `refresh_token`, `Bearer` present. **[V]**
- Login via custom domain `xmlogin.hingehealth.com`; redirect handled by `com.auth0.android.provider.RedirectActivity` (PKCE authorization-code flow). **[V manifest] [I flow]**
- Auth state strings: `UserIsAuthenticated`, `UserHasInvalidCredentials`, `PhoenixBffAuthenticationFailed`, `requireLocalAuthentication` (biometric gate — `USE_BIOMETRIC`/`USE_FINGERPRINT`). **[V]**

## Sign-in phone verification (your blocker #1) **[V operation names]**
Observed GraphQL/operation literals:
- `UserPhoneVerificationEligibleQuery` / `useUserPhoneVerificationEligibleLazyQuery` / `UserPhoneVerificationEligibleDocument`
- `verifyMobileNumber`, `verifyMobileNumberModal`
- `postBffValidateOtp`, `ValidateOtpEligibility`

**Interpretation [I]:** the app first asks the BFF whether a phone number is *eligible* for verification (i.e., resolvable to a member record), then sends/validates an OTP. A number not tied to a provisioned member (e.g., a non-US number with no sponsor record) returns not-eligible, so OTP verification cannot proceed. This is a **server-side membership gate**, not a client bug.

## Registration insurance eligibility (your blocker #2) **[V operation names]**
Observed literals:
- `UserInsuranceEligibilityQuery` (with `…QueryStarted/Succeeded/Failed` analytics events)
- `shouldRunInsuranceEligibilityCheck`, `seShouldRunInsuranceEligibilityCheck`
- `getUserEligibleForInsuranceCoverage`, `setUserInsuranceEligibilityStatus`, `getUserInsuranceEligibilityStatus`
- `EligibleProviders`, `CallEligibleProviders`, `translateEligibleProvider`
- `registrationError`

**Interpretation [I]:** the first name / last name / DOB / ZIP fields are submitted to `UserInsuranceEligibilityQuery` on the BFF, which matches them against partner-supplied member/insurance rosters. No matching record → `UserInsuranceEligibilityQueryFailed` → the "We couldn't find a match" message. This is an **eligibility rejection**, consistent with the Phase-4 logcat (app online, no network/TLS error, no crash).

## Other confirmed service integrations **[V]**
| Area | Evidence |
|---|---|
| Content / deep links | `open.hingehealth.com/my-care`, `/library/articles/*` |
| Scheduling | `my.hingehealth.com/bookings/{schedule,coach_schedule}`; `scheduleVideoVisit` |
| Community | `linksv2.hingehealth.com/api/v2/moderation/*`, `discourse.hingehealth.com` |
| Documents | `basilisk-atlas-hinge-stage.hingehealth.com/document/primary` (staging host string) |
| Analytics/telemetry | Datadog RUM, Sentry, Instabug, Iterable (see [DEPENDENCIES.md](DEPENDENCIES.md)) |

## Confirmed vs inferred endpoints
- **Confirmed hosts [V]:** every host in the table above is a literal in the binary.
- **Inferred [I]:** exact GraphQL operation request/response schemas, full REST paths, and which downstream microservices the BFF calls. The BFF pattern hides those behind one `/graphql`.
- **Undetermined [U]:** no API keys, tokens, or secrets were extracted (and none should be relied upon). Request/response bodies were not captured.
