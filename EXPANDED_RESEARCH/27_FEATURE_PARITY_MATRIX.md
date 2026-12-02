# 27 — Feature Parity Matrix

Hinge capability → our planned equivalent → parity level → gating. Supersedes the seed in MASTER_FEATURE_MATRIX.md; readiness in [55]. Parity: ✅ full-planned · 🟡 partial · 🔴 out/deferred.

| Capability | Hinge (evidence) | Our equivalent | Parity | Gate |
|---|---|---|---|---|
| Auth/eligibility | insurance/phone [V] | OIDC + entitlement | ✅ | security |
| Onboarding + baseline | ~10min eval [V-pub] | our flow + PROs | 🟡 | clinician |
| Exercise therapy sessions | daily playlists [V-pub] | our catalog + player | 🟡 | content/clinician |
| Camera pose | TrueMotion (wrnch) [V] | MediaPipe | ✅ | U12 build |
| Rep counting | reps [V-pub] | our FSM | ✅ | clinician params |
| ROM | arc/degrees [V] | our ROM | 🟡 | validation |
| Movement quality | form cues [V-pub] | rules+learned | 🟡 | clinician/data |
| Progression | adaptive [V-pub] | rules engine | 🟡 | clinician |
| HingeScore | composite [V] | our index | 🟡 | methodology/validation |
| Pain/symptom tracking | sliders [V] | logs+charts | ✅ | — |
| Progress/streaks | Progress tab [V] | our progress | ✅ | — |
| Coaching chat | Stream [V] | vendor/mock | 🟡 | telehealth |
| Video visits | JWT, PiP [V] | vendor | 🟡 | telehealth |
| AI assistant | Robin multi-agent [V] | guardrailed assistant (15) | 🟡 | safety |
| Content library | articles [V] | our CMS | 🟡 | content review |
| Pelvic/pregnancy/perisurgical programs | exist [V] | PROPOSED modules | 🔴 (later) | specialist clinician/regulatory |
| Enso device | TENS [V] | mock BLE; no stim HW | 🔴 (out) | regulated |
| Notifications/reminders | [V] | our scheduler | ✅ | — |
| Achievements/incentives/kits | [V] | our gamification | 🟡 | — |
| Accessibility | [V] | WCAG 2.1 AA | ✅ | — |
| Offline/sync | [V] | cache+queue | 🟡 | — |
| Dynamic config/server-driven UI | [V] | our config service (58) | 🟡 | — |
| Backend (281 op domains) | [V names] | our BFF (19/20) | 🟡 | build |

## Summary
MVP-core (auth, pose, reps, pain, notifications, a11y) = ✅ planned. Clinical-dependent (onboarding, ROM, quality, progression, scoring) = 🟡 clinician/validation-gated. Specialist programs + device = 🔴 deferred/out. Full readiness in [55]; roadmap [28].
