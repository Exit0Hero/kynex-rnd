# 09 — Independent Product Blueprint (Phase D)

A clean-room blueprint for our own movement-coaching app with comparable capability. **No** Hinge proprietary code, branding, content, schemas, or backend is reused. All algorithms/schemas are independently designed from public CV/clinical references.

> Draft for review. Do not implement until the research + this blueprint are reviewed.

## 1. Feature inventory & priorities
See [08-feature-inventory.md](08-feature-inventory.md). MVP = F1,F2,F3,F4,F5,F7,F14,F16.

## 2. Screen-by-screen spec (MVP)
- **Auth:** Welcome → Sign in / Sign up → (our) eligibility/entitlement → OTP (optional).
- **Onboarding:** Consent → Baseline survey (pain, goals, medical safety screen) → Movement/balance self-assessment → Plan preview.
- **Home:** Today's session, streak, quick pain log.
- **Session:** Exercise list → Player (video + live camera overlay) → per-set rep/ROM + form cues → Check-in (difficulty/pain).
- **Tracking:** Pain/mobility charts; session history.
- **Settings:** Reminders, accessibility, account, data export/delete.

## 3. UX navigation & journeys
Bottom tabs: Home · Train · Progress · More. Primary journey: Home → Train (camera session) → Check-in → Progress. Guided, step-based onboarding with skip/resume. Portrait; large-touch; screen-reader-first.

## 4. Technical architecture
- **Client:** React Native (New Arch) + TypeScript + Expo dev client (reuse PoseFit's engine-agnostic structure). Reanimated for UI; SVG/Skia for overlay.
- **Camera/CV:** `react-native-vision-camera` frame processors → **MediaPipe Pose Landmarker** behind our `PoseProvider` interface (already built in PoseFit). CV runs on-device.
- **State/data:** Apollo (or TanStack Query) + SQLite persist; write-queue for offline.
- **Backend:** our GraphQL (or REST) API; services: identity, catalog, plans, assessments, tracking, messaging, notifications. DB Postgres.
- **Cross-cutting:** feature flags, Sentry, analytics (consented).

## 5. Independent authentication & onboarding
Our own IdP (e.g. OIDC provider we control) issuing our tokens; entitlement model generic (invite/subscription/sponsor) — not Hinge's insurance-roster model. Local mock in [06](06-mock-auth-eligibility-design.md) for dev.

## 6. Exercise & rehabilitation engine
Catalog of exercises (our content): each has target joints, ROM targets, rep goals, contraindications. A **rules-based prescription** v1 (goal + baseline + difficulty → plan); progression by adherence + reported difficulty/pain. ML personalization only after clinical validation.

## 7. AI computer-vision architecture
MediaPipe 33-landmark pose → pure, testable layer: joint-angle FSM for reps (hysteresis + visibility gating), ROM from angle extremes, form rules per exercise. All original (PoseFit already implements the scaffolding + tests). CPU fallback mandatory.

## 8. Clinical safety & validation (gating requirement)
- Medical **safety screening** at onboarding; contraindication flags; "stop if pain" guidance; clear non-diagnostic disclaimers.
- Human clinician in the loop for any therapeutic claim; CV feedback is **guidance, not diagnosis**.
- Regulatory review (e.g. SaMD/FDA, HIPAA for PHI, GDPR/India DPDP) **before** shipping anything clinical. Document intended use.
- Validation: accuracy studies for rep/ROM vs ground truth; safety review of prescriptions.

## 9. Backend APIs & database schemas (illustrative, our own)
Entities: `user`, `entitlement`, `assessment`(+`response`), `exercise`, `plan`(+`plan_item`), `session`(+`set`: reps, rom, form_flags), `pain_log`, `appointment`, `message`, `achievement`, `reminder`, `content_item`. GraphQL ops grouped by domain. Schemas authored by us, not derived from Hinge.

## 10. Coaching & communication
Chat via a vendor SDK (Stream or similar) or self-hosted; scheduling + a video SDK (e.g. Daily/Twilio). Clinical messaging policies required.

## 11. Device integration
BLE abstraction layer; only pursue hardware if we ship a device. Otherwise phone-camera-only.

## 12. Testing & release strategy
- Unit tests for all pure CV/plan logic (PoseFit pattern); fixture-replay for pose streams.
- E2E against the local mock ([06](06-mock-auth-eligibility-design.md)).
- On-device CV accuracy + perf validation matrix (arm64 + low-end).
- CI: typecheck/lint/test; EAS dev builds; staged rollout via flags; OTA for JS.

## 13. Implementation phases (estimate)
- **P0 MVP (research→build):** auth(mock) + onboarding + session + pose/reps + pain log + reminders + a11y. ~6–10 wks eng after clinical sign-off of scope.
- **P1:** coaching chat, scheduling/video, content library, progress/streaks, offline sync, flags/observability. ~8–12 wks.
- **P2:** community, device integration, ML personalization — each gated on clinical/regulatory review.

## Boundaries (restated)
No copying of Hinge source, branding, protected content, schemas, or backend. Replace proprietary/defunct components (wrnch) with maintained public tech (MediaPipe). Clinical claims gated on real validation.
