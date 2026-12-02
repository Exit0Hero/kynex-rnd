# 42 — Screen-by-Screen Product Spec (4 primary modules)

**PROPOSED** independent specs for our app, informed by evidence (pixel-inspected Hinge screens [P], docs). We do not replicate Hinge's IA/branding. Each module: hierarchy · features · components · interactions · data · loading/empty/error · a11y · backend · acceptance. Wireframes marked **[PROP-wireframe]**.

## Evidence basis
Hinge reference (not copied): Home, My Care (chat/video/Robin), Progress (HingeScore/ROM/pain), Library (sessions/favorites) — [32], [40], [43]. Our MVP tabs differ (Home · Train · Progress · More).

## 1. HOME
- **Features:** today's session CTA, weekly-goal ring, streak, quick pain log, device card (if connected).
- **Components:** greeting, goal ring (N/goal), playlist card (title, duration, Start), optional device card, bottom nav.
- **Interactions:** Start→session; pain log→capture; profile/messages.
- **Data:** user, today's plan, goal/streak, last pain. **Backend:** plan service, tracking.
- **States:** loading=skeleton cards; empty=first-session onboarding CTA; error=retry + cached plan (offline).
- **A11y:** labeled ring ("1 of 3 sessions"), large touch, screen-reader order.
- **Acceptance:** ([34]) plan renders, Start works, offline shows cached plan.
[PROP-wireframe] `[greeting][goal ring] [Today: playlist card → Start] [device card] [tabs]`

## 2. TRAIN / SESSION (our "My Care" is separate; see below)
- **Features:** session preview (level, equipment, exercise list), per-exercise camera session (pose+reps+ROM+cues), check-in.
- **Components:** preview list, camera view + skeleton overlay, rep/ROM HUD, points, pause, next, pain/difficulty check-in. (PoseFit scaffolds this.)
- **Interactions:** per [41] state machine (our definitions, not inferred).
- **Data:** exercise defs (08), pose stream, session results. **Backend:** catalog, session write (offline-queued).
- **States:** loading=model/camera init; empty=no plan; error=camera-denied/no-device/pose-error (from PoseFit).
- **A11y:** camera-free mode (timed/guided), audio cues, captions.
- **Acceptance:** reps ±1/10, ≥15fps, recover on background ([25],[34]).

## 3. MY CARE (coaching)
- **Features:** chat with care team, schedule/join video visit, AI assistant (our Robin-equiv, [15]).
- **Components:** chat list/thread, appointment list, video call UI (mic/cam/flip/end), assistant chat (thumbs feedback, escalation).
- **Interactions:** send message; book/join call; ask assistant → answer or escalate to human.
- **Data:** threads, appointments, assistant context. **Backend:** chat vendor (Stream/other), video SDK, assistant service.
- **States:** loading=thread skeleton; empty="no messages yet"; error=send-failed retry, call-reconnect.
- **A11y:** captions in video; screen-reader chat; assistant refuses diagnosis.
- **Acceptance:** send/receive, call stable, assistant escalates + audit-logs ([34],[15]).

## 4. PROGRESS
- **Features:** ROM-over-time (°), pain trendline, adherence/streaks, our progress index (bands), session history.
- **Components:** charts, metric cards, index with band + detail.
- **Interactions:** tap metric→detail; export data (DPDP).
- **Data:** measurements, index ([14]). **Backend:** tracking/analytics.
- **States:** loading=chart skeleton; empty="complete a session to see progress"; error=retry.
- **A11y:** chart data tables for screen readers; non-color-only encoding.
- **Acceptance:** charts render, index reproducible, export works.

## 5. LIBRARY / MORE
- **Features:** exercise/content library by region, favorites, educational articles, settings (reminders, account, consent, data rights).
- **States/A11y/Acceptance:** standard list + search; empty/error; labeled; data export/delete present (DPDP).

## Cross-cutting
Offline sync ([RESEARCH/04]); security/privacy ([22]); every control's behavior is **our spec** + tested, never inferred from Hinge visuals.
