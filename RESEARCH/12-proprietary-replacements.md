# 12 — Proprietary Capabilities & Independent Replacements

Each Hinge capability that is proprietary, licensed, defunct, or clinically owned, and the independent, publicly-available or self-built alternative for our app. We copy **no** source, model, schema, content, or branding.

| # | Hinge proprietary capability | Evidence | Replacement (independent) | Risk/notes |
|---|---|---|---|---|
| R1 | **wrnch** pose engine (CV form feedback) | [V] `react-native-wrnch` | **MediaPipe Pose Landmarker** (Apache-2.0) behind our `PoseProvider` | wrnch is defunct; MediaPipe is maintained. PoseFit already wires it |
| R2 | Rep-count / ROM / form-scoring algorithms | [V] `repCount` (names); [U] logic | **Our own** joint-angle FSM + ROM from angle extrema + per-exercise rules | Must be independently derived + clinically validated |
| R3 | Care-plan / recommendation / progression engine | [I]/[U] | **Our own** rules-based prescription v1; ML later | Needs clinician-authored rules |
| R4 | Assessment battery (questions, scoring, branching) | [V] names; [U] items | **Our own** validated instruments (e.g. public PROs: NPRS/VAS, Oswestry, KOOS where licensing allows) | Verify each instrument's license |
| R5 | Exercise content library (videos, articles) | [V-pub] | **Our own** filmed/authored content + CMS | Do not reuse Hinge media |
| R6 | **Enso** TENS device + BLE protocol | [V] `EnsoDevice`; [U] GATT | Only if we ship hardware; else **phone-camera only**; generic BLE layer | Hardware = regulated device |
| R7 | Insurance-eligibility / member rosters | [V] | **Our own** entitlement model (invite/subscription/sponsor) + local mock ([06](06-mock-auth-eligibility-design.md)) | Not insurance-roster based |
| R8 | "Robin" AI assistant | [V-pub] | **Our own** assistant (scoped LLM over our content) with strict clinical guardrails | High safety bar; no medical advice |
| R9 | Coach chat (Stream), video visits | [V] Stream | License a vendor (Stream/Daily/Twilio) **or** self-host — our choice, not Hinge's config | Vendor contracts |
| R10 | Auth0 tenant / login config | [V] | Our own IdP (any OIDC provider) | Config is ours |
| R11 | Branding, copy, "Hinge Health" marks, screen designs | [V]/[V-pub] | **Original** brand, copy, and UX | Hard IP boundary |

## Build-vs-buy summary
- **Build ourselves (core differentiator):** pose→reps→form logic (R2), prescription engine (R3), assessments (R4), content (R5).
- **Use maintained OSS:** MediaPipe (R1).
- **Buy/license (commodity):** chat/video (R9), IdP (R10), observability/flags.
- **Defer/skip:** Enso hardware (R6) unless hardware is in scope.
