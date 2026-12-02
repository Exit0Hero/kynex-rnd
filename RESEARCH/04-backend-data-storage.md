# 04 — Backend, Data Models & Offline (scope areas 13–14)

## 13. Backend architecture & API organization
- **[V]** Primary API is a **GraphQL backend-for-frontend (BFF)**: `phoenix-bff.hingehealth.com/graphql`, consumed via **Apollo Client** over OkHttp. Operation-name literals observed (e.g. `UserInsuranceEligibilityQuery`, `CarePlansQuery`, `UserPhoneVerificationEligibleQuery`).
- **[V]** Auxiliary hosts: `xmlogin` (Auth0), `open`/`my` (web content + bookings), `linksv2` (community moderation REST `/api/v2/moderation/*`), `discourse` (forum), `cdn` (assets). Staging on `.dev`/`.io`.
- **[I]** The BFF aggregates downstream microservices (care plans, eligibility, scheduling, content, messaging) behind one GraphQL endpoint; the client is deliberately kept thin. **Stream Chat** and **Split.io** talk to their own vendor backends.
- **[U]** Downstream service topology, GraphQL schema/SDL, REST surface beyond moderation, rate limits, auth scopes.

## API organization (inferred pattern) [I]
- Single GraphQL endpoint; operations grouped by domain (`User*`, `CarePlan*`, `*Eligibility*`, `*PhoneVerification*`, pathway/assessment queries).
- Analytics/telemetry are separate vendor pipelines (Datadog, Sentry, Instabug, Iterable, Mixpanel, Amplitude, Segment) — not part of the product API.

## 14. Data models, local storage & offline
- **[V]** Local DB: **quick-sqlite** (`libreact-native-quick-sqlite.so`); key-value via **AsyncStorage**; encrypted values via **Facebook Conceal** (`libconceal.so`). Symbols: `cache`, `queue`, `offline`, `persist`, `sync`.
- **[I]** Apollo normalized cache + SQLite persist enable **offline read** of care plan, playlists, and recent progress; a **queue** pattern buffers writes (e.g. completed sessions, pain logs) for later **sync** when online. Sensitive values (tokens, PII) stored encrypted.
- **[I] data entities (from domain symbols):** User/Member, Pathway/CarePlan, Assessment/Survey(+responses), ExercisePlaylist/ExerciseSession(+difficulty, reps, ROM), PainLog/SymptomLog, Appointment, ChatChannel/Message (Stream), Device/EnsoSession, Achievement/Streak/Incentive, ContentArticle/Module, Notification/Reminder.
- **[U]** Exact schemas, field types, retention, encryption key management, conflict-resolution on sync.

## Classification summary
- **[V]** GraphQL/Apollo/BFF, host roles, storage libraries.
- **[I]** aggregation pattern, offline queue+sync, entity list.
- **[U]** schemas, downstream services, sync semantics.
