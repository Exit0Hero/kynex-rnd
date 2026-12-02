# 19 — Backend Architecture (PROPOSED)

Our independent backend, covering the capability domains mapped from the APK ([56], 281 ops) **without reproducing Hinge's private API contracts**. Original schemas/endpoints. PROPOSED.

## Shape
- **GraphQL BFF** (our own) over domain microservices (or a modular monolith for MVP). Clients (iOS/Android/web) hit one authenticated GraphQL endpoint.
- **Auth:** our OIDC provider (JWT access + refresh), MFA option, biometric unlock client-side.
- **Config service:** programmes/flags/content ([58]).

## Domain services (coverage vs capability map [48])
| Service | Covers | Ops (our design) |
|---|---|---|
| Identity/Account | sign-up, profile, entitlement, consent | accountGet/Update, consentSet |
| Assessment | questionnaires, PRO scoring, CV baseline | assessmentGet/Save, scoreGet |
| Program/CarePlan | programme, pathway, plan generation | programGet, carePlanGenerate/Get |
| Exercise/Catalog | catalog, playlists, media refs | exercisesGet, playlistGet |
| Session/Measurement | session records, reps, ROM, quality | sessionRecordCreate/Update, measurementSave |
| Progress/Scoring | trends, index | progressGet, indexCompute |
| Pain/Health log | symptom logs | painLogSave, healthLogGet |
| Care/Messaging | conversations (vendor), care team | conversationGet/Create |
| Scheduling/Video | appointments, video JWT (vendor) | appointmentGet/Create, videoTokenMint |
| AI Assistant | assistant turns, escalation, audit | assistantAsk (see 15) |
| Notifications | reminders, push | reminderCreate, notificationGet |
| Device | pairing, sessions (no stim logic) | deviceGet, deviceSessionSave |
| Config/Flags | programmes, flags, content ([58]) | configGet, flagsGet |

## Cross-cutting
- **Offline:** client cache + write queue; idempotent mutations; conflict resolution (last-write + server reconcile).
- **Eventing:** progress/session events → analytics (consented), care-team triggers.
- **Observability:** tracing, metrics, error monitoring (Sentry-class).
- **Data residency:** region-aware (India-first; DPDP → India storage option).

## Tech (candidate, permissive licenses)
Node/TypeScript or Go services; Postgres (20); Apollo/GraphQL; Redis cache; object store for media; vendor SDKs for chat/video. All commercial-OK ([36]).

## Boundaries
Endpoints/schemas are ours; the 281 Hinge op names informed only the *domain coverage checklist*, never a contract. DB schema [20]; security [22]; data model [59].
