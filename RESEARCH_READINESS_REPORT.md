# RESEARCH READINESS REPORT — Independent MSK / Movement-Coaching App

Research completeness audit for building an independent app with functionality comparable to Hinge Health's patient experience. **No PoseFit changes and no feature implementation were done for this report.** No membership-protected services were accessed.

- **Evidence tags:** **[V]** verified (my device/APK), **[V-pub]** verified via authorized public source, **[I]** inferred, **[U]** unknown.
- **Readiness:** 🟢 Ready to build · 🟡 Partial (design/validation needed) · 🔴 Needs research first.
- Full detail: [RESEARCH/00-INDEX.md](RESEARCH/00-INDEX.md) and docs 01–14.

## 1. Consolidated capability & readiness matrix
| Cap | Capability | Understanding | Readiness | Build approach | Priority | Refs |
|---|---|---|---|---|---|---|
| C1 | Registration & entitlement | [V] client flow; [U] server match | 🟢 (our own model) | Our entitlement + local mock | P0 | [02](RESEARCH/02-auth-eligibility.md),[06](RESEARCH/06-mock-auth-eligibility-design.md) |
| C2 | Authentication (OIDC+OTP+biometric) | [V] | 🟢 | Standard OIDC | P0 | [02](RESEARCH/02-auth-eligibility.md) |
| C3 | Onboarding + baseline assessment | [V] names, [V-pub] ~10-min eval | 🟡 | Licensable PRO instruments + clinician | P0 | [03](RESEARCH/03-features.md),[10](RESEARCH/10-additional-public-sources.md) |
| C4 | Care-plan creation | [V] names, [V-pub]; [U] algorithm | 🟡 | Rules-based v1 | P0/P1 | [03](RESEARCH/03-features.md) |
| C5 | Exercise sessions (video playlists) | [V]/[V-pub] | 🟡 | Our content + player | P0 | [03](RESEARCH/03-features.md),[10](RESEARCH/10-additional-public-sources.md) |
| C6 | Camera pose estimation | [V] (wrnch→replace) | 🟢 | MediaPipe (PoseFit scaffolds) | P0 | [03](RESEARCH/03-features.md),[12](RESEARCH/12-proprietary-replacements.md) |
| C7 | Rep counting + ROM + form cues | [V] names; [U] algorithm | 🟡 | Our joint-angle FSM (+validate) | P0 | [03](RESEARCH/03-features.md),[12](RESEARCH/12-proprietary-replacements.md) |
| C8 | Recommendations / progression | [I]/[U] | 🔴 | Clinician-authored rules | P1 | [03](RESEARCH/03-features.md),[07](RESEARCH/07-uncertainty-register.md) |
| C9 | Pain / mobility / symptom tracking | [V]/[V-pub] | 🟢 | Sliders+logs+charts | P0 | [03](RESEARCH/03-features.md) |
| C10 | Progress & streaks | [V] | 🟢 | SQLite aggregates | P1 | [03](RESEARCH/03-features.md) |
| C11 | Coaching chat | [V] Stream; [U] workflow | 🟡 | Vendor SDK or self-host | P1 | [03](RESEARCH/03-features.md) |
| C12 | Appointments + video visits | [V]/[V-pub]; [U] workflow | 🟡 | Video SDK + India telehealth rules | P1 | [03](RESEARCH/03-features.md),[14](RESEARCH/14-india-regulatory.md) |
| C13 | AI assistant ("Robin" analog) | [V-pub]; [U] impl | 🔴 | Scoped LLM + strict guardrails | P2 | [10](RESEARCH/10-additional-public-sources.md),[12](RESEARCH/12-proprietary-replacements.md) |
| C14 | Educational content library | [V]/[V-pub] | 🟡 | Our CMS + content | P1 | [03](RESEARCH/03-features.md) |
| C15 | Community forum | [V] Discourse | 🟡 | Optional; moderation | P2 | [03](RESEARCH/03-features.md) |
| C16 | Connected device (Enso BLE) | [V] names; [U] protocol | 🔴 | Skip unless hardware in scope | P2 | [03](RESEARCH/03-features.md),[12](RESEARCH/12-proprietary-replacements.md) |
| C17 | Notifications / reminders | [V] | 🟢 | Notifee + push | P0 | [03](RESEARCH/03-features.md) |
| C18 | Achievements / incentives | [V] | 🟡 | Our gamification | P1 | [03](RESEARCH/03-features.md) |
| C19 | Accessibility | [V] | 🟢 | Build in day one | P0 | [05](RESEARCH/05-accessibility-perf-ux.md) |
| C20 | Offline + sync | [V]/[I] | 🟡 | Apollo/SQLite + write queue | P1 | [04](RESEARCH/04-backend-data-storage.md) |
| C21 | Backend GraphQL BFF + data model | [V] pattern; [U] schema | 🟡 | Our own schema | P0/P1 | [04](RESEARCH/04-backend-data-storage.md) |
| C22 | Observability + feature flags | [V] | 🟢 | Sentry + flags vendor | P1 | [05](RESEARCH/05-accessibility-perf-ux.md) |

## 2. Understood well enough to implement now (🟢)
C1, C2, C6, C9, C17, C19, C22 — plus the pure CV logic scaffolding (already built + tested in PoseFit). These are standard patterns or capabilities we fully control.

## 3. Require further research before building (🟡/🔴)
- 🔴 **C8 progression, C13 AI assistant, C16 device** — algorithm/protocol/safety unknowns.
- 🟡 **C3/C4/C5/C7/C11/C12/C14/C20/C21** — need clinician-authored rules, licensable instruments, vendor selection, our own schema, or on-device validation. Plan: [RESEARCH/13-research-roadmap.md](RESEARCH/13-research-roadmap.md).

## 4. Proprietary items that MUST be replaced
wrnch→MediaPipe; rep/ROM/form logic→our own; care-plan engine→our rules; assessments→licensable PROs; content/branding→original; Enso/BLE→skip or generic; insurance rosters→our entitlement; Auth0/Stream→our choice. Detail: [RESEARCH/12-proprietary-replacements.md](RESEARCH/12-proprietary-replacements.md).

## 5. Critical unknowns (go/no-go sensitive)
1. **Clinical scope decision** — wellness-education vs SaMD clinical claim (drives CDSCO exposure). [14](RESEARCH/14-india-regulatory.md)
2. **Rep/ROM/form algorithm accuracy** — must be independently built *and validated* vs ground truth. [07](RESEARCH/07-uncertainty-register.md) U4
3. **Prescription/progression rules** — require clinical authorship. U3/U5
4. **India regulatory live status** — DPDP health specifics, CDSCO MDSW version, physio/telemedicine scope. [14](RESEARCH/14-india-regulatory.md)
5. **Our build's native viability (U12)** — *Partially resolved 2026-12-01.* Dependency/config/plugin/JS layers all **VERIFIED** (expo-doctor 20/20, `expo install --check` clean, `expo prebuild` succeeded, New Arch + Hermes on, model bundled with matching sha256, tsc/eslint/jest green). The **native gradle compile remains NOT TESTED** — an EAS cloud build was correctly configured and submitted (project linked, cloud keystore generated, archive uploaded, fingerprint computed) but **blocked by the free-plan monthly build quota (resets ~4h, 2026-12-01)**, not by any technical issue. VisionCamera 4.7.3 was *not* flagged incompatible with SDK 58. See [POSE_APP_PLAN.md](POSE_APP_PLAN.md) §U12.

## 6. Recommended development priorities
1. **Decision gate first:** fix clinical scope = **India-first wellness/education MVP, no diagnostic/treatment claims** (lowest regulatory friction; [14](RESEARCH/14-india-regulatory.md)).
2. **Resolve U12** with one real Android build (local SDK or EAS) before committing the PoseFit stack.
3. **P0 MVP:** C1/C2 (auth+mock), C3 (baseline w/ licensable PROs), C5 (our content), **C6+C7 (pose+reps, our algorithm + validation)**, C9 (pain log), C17 (reminders), C19 (a11y), C21 (minimal backend).
4. **P1:** C4 progression rules, C10 streaks, C11/C12 coaching+video (with India telehealth compliance), C14 content, C20 offline, C18 incentives, C22 observability.
5. **P2 (gated):** C13 AI assistant, C15 community, C16 device — each behind clinical/regulatory review.

## 7. Overall readiness verdict
**Research is sufficient to design and begin a wellness-scoped P0 MVP** with confidence, provided three gates are cleared first: (a) clinical-scope decision, (b) one native-build viability check (U12), (c) clinician sign-off on assessments + any guidance. The clinical/CV *algorithms* and *regulatory* path are the real long poles — not the app engineering. Do not treat 🟡/🔴 capabilities or any [I]/[U] finding as validated.

*Report compiled from RESEARCH/00–14 and the parent investigation docs. No speculative capability is presented as verified.*
