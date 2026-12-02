# 06 — Local Mock Auth & Eligibility Environment (Phase B, design only)

**Purpose:** a completely **local** stand-in so our independent app can be built and tested **without ever calling Hinge Health's backend**. It imitates the *shape* of an auth+eligibility flow (a common SaaS pattern), not Hinge's proprietary logic, data, or endpoints. Nothing here connects to `*.hingehealth.com`.

**Status:** DESIGN. Not built (PoseFit paused; implementation awaits blueprint review).

## Principles
- Runs on `localhost` only; no external network.
- Issues **self-signed mock JWTs** for our own app; never real credentials.
- Eligibility matches against a **local seed file** of fictional members we author.
- Clearly namespaced (`mock-*`) so it can never be confused with production.

## Components
```
mock-server/            (local only; e.g. Node + Express or GraphQL Yoga, or MSW in-app)
  seed/members.json     fictional roster: {firstName,lastName,dob,zip,phone,memberId}
  auth/                 POST /mock/otp/request, /mock/otp/verify -> mock JWT
  eligibility/          POST /mock/eligibility  -> {status: matched|no_match}
  graphql               mirrors OUR schema (not Hinge's) for care plan, sessions, etc.
```

## Mock flows
| Flow | Mock behavior |
|---|---|
| Registration eligibility | Compare submitted name/DOB/ZIP to `seed/members.json`; return `matched` or `no_match`. Deterministic, offline. |
| Phone verify | `/mock/otp/request` logs a fixed code (e.g. `000000`) to console; `/mock/otp/verify` checks it; returns mock JWT. |
| Session/token | Mock JWT (HS256, local secret) with short expiry + refresh; our client treats it like any bearer token. |
| Data API | Serves our own GraphQL/REST schema with seeded fixtures (care plan, playlists, pain logs). |

## Why this is safe & in-bounds
- No request ever leaves the machine; no Hinge endpoint, credential, or member record is involved.
- Seed data is fictional and authored by us.
- It validates our client's auth/eligibility/offline handling independently of any third party.

## Test uses
- Drive our app's "no match" vs "matched" UI without a real sponsor.
- Exercise token refresh, expiry, and offline-queue replay.
- Deterministic E2E/integration tests (seed is fixed).
