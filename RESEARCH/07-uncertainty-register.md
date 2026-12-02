# 07 — Uncertainty Register (Phase C)

Consolidated **[U] UNKNOWNS** and exactly what authorized access would resolve each. Nothing here is treated as known. Inferred items are flagged where they could be mistaken for verified.

| # | Unknown | Why unresolved | What would resolve it (authorized) |
|---|---|---|---|
| U1 | Real content/layout/behavior of every post-auth screen | Membership gate; never reached | A sponsored member account (or Hinge-provided demo/sandbox) + on-device walkthrough |
| U2 | GraphQL schema (SDL), operation inputs/outputs | BFF hides schema; no traffic captured | Hinge API docs, or authorized introspection on a sandbox |
| U3 | Insurance-eligibility matching & scoring logic | Server-side | Hinge product/clinical documentation |
| U4 | Pose model, rep-detection & ROM algorithms, form scoring | Proprietary wrnch engine; bytecode strings only | Hinge/wrnch technical docs; our own must be independently built |
| U5 | Care-plan / recommendation / progression algorithm | Server-side | Clinical/algorithm documentation |
| U6 | Assessment questions, scoring, branching | Gated screens | Authorized account + clinical spec |
| U7 | Enso BLE GATT profile & session protocol | Proprietary hardware; no device | Hinge hardware/SDK docs (if any) |
| U8 | Clinical messaging/video workflows & provider matching | Gated; Stream/video internals | Authorized account + Stream config docs |
| U9 | Data schemas, retention, encryption key mgmt, sync conflict rules | Server + encrypted local store | Hinge data/privacy documentation |
| U10 | Incentive rules, eligibility, fulfillment | Server-side | Program documentation |
| U11 | Measured a11y conformance, FPS/memory/battery | No installed logged-in build on device | Build + instrument on real devices |
| U12 | Whether VisionCamera v4 builds on RN 0.88 (our app) | No Android toolchain / build run | A real Android build (local SDK or EAS) |

## Inferred-but-not-verified (do not present as fact)
- Navigation tab↔screen mapping (01); offline queue+sync mechanics (04); onboarding branching (03); that Stream powers coach chat (strong [I], not [V] via live traffic).

## Hard rule
Inferred screens, backend behavior, proprietary algorithms, and clinical workflows are **not** verified and are labeled **[I]**/**[U]** throughout. Our independent app must derive all algorithms and schemas from first principles + public CV/clinical references, never from Hinge internals.
