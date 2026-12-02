# INVESTIGATION_LIMITATIONS.md — Hinge Health Android

Scope, methods, and the boundary between what was verified and what was not.

## Methods used (all read-only)
- `adb` read-only: `devices`, `pm list/path`, `dumpsys package`, `getprop`, `logcat --pid` (buffer never cleared).
- `adb pull` of the installed `base.apk` (copy only; the installed app was not modified).
- `rea inspect-artifact` — static ZIP/archive inventory (no execution).
- `unzip` of selected entries + text/string extraction from the Hermes bundle and native lib list.

## Explicitly NOT done (out of scope / prohibited)
- No authentication, phone, or insurance-eligibility bypass.
- No spoofed identity, phone number, or member record.
- No APK patching, repackaging, or re-signing.
- No access to any protected account or private health data.
- No traffic interception, MITM, or certificate-pinning defeat.
- No modification of app data, settings, or the installed app.
- `frida` (dynamic hooking) was installed as a transitive REA dependency but its native install script was auto-blocked and **not run**; no runtime instrumentation was performed.

## Hard limits on findings
1. **Hermes bytecode, not source.** Endpoints, operation names, and screen names come from the string table. Adjacent strings concatenate, so some literals shown in raw greps are artifacts; only clearly-formed tokens were treated as real. Control flow and logic were not decompiled.
2. **Backend-for-frontend hides the server.** A single `/graphql` on `phoenix-bff.hingehealth.com` fronts all downstream services. The matching/eligibility logic, scoring, and schemas live server-side and are **not discoverable** from the client. Treat all server behavior as inference.
3. **No request/response bodies.** No traffic was captured, so GraphQL variables/responses for the eligibility and phone queries are unknown — only the operation names are verified.
4. **Gated screens unreached.** Everything past registration/sign-in requires a verified member account. Those screens are verified to *exist* (names in the build) but their behavior is undetermined.
5. **CV/model internals.** The wrnch-based pose/rep logic is confirmed present but its model and parameters are not recoverable statically.
6. **Phase-4 logcat was partial.** The device disconnected (exit 255) before a confirmed submit; the capture showed the app was online with no network/TLS error and no crash, but did not capture the eligibility response itself (this release build does not log its API calls).

## Confidence summary
| Claim | Confidence |
|---|---|
| Package/version/stack/libs/hosts | **High [V]** — direct from device/APK |
| Registration failure = server-side eligibility rejection (not a client/network bug) | **High [I]** — converging evidence: online + no errors in logcat, `UserInsuranceEligibilityQueryFailed`/`registrationError` literals, and Hinge's public docs |
| Phone sign-in blocked by member-phone eligibility gate | **Medium-High [I]** — `UserPhoneVerificationEligibleQuery` + `postBffValidateOtp` literals |
| Exact server logic / schemas / CV model | **Not determinable [U]** |

## Root cause (both blockers) and the only supported path
The app is functioning correctly; it is gated by **membership**, not broken and not region-blocked at the network layer. Hinge Health is provided solely through a US employer/health-plan sponsor. Without a sponsoring plan, no name/DOB/ZIP will match and no phone number resolves to a member, so neither registration nor phone sign-in can complete. The only officially supported routes are: (a) a US employer/health plan that offers Hinge Health, (b) a covered family member's plan, or (c) **Hinge Health Global** via an employer — see the public eligibility docs. There is no individual-purchase or VPN-based path.
