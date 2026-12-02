# 21 — Original UI/UX Spec (PROPOSED)

Our **original** UI/UX — not a reproduction of Hinge's artwork/branding/screens. Informed by observed patterns ([32],[40],[42]) but visually and structurally our own. PROPOSED; wireframes marked.

## Design principles
- Calm, accessible, movement-first; large touch targets; high contrast; motion used sparingly.
- Non-diagnostic tone; "stop if pain" always reachable; clear consent.
- Our own brand, palette, iconography, illustration — no Hinge assets/marks.

## Information architecture (ours)
Tabs: **Home · Train · Progress · More** (+ Care if coaching enabled). Differs from Hinge's Home/My Care/Progress/Library by intent.

## Key screens (original specs; see 42 for module detail)
- **Onboarding:** welcome → consent + safety screen → goals → baseline assessment → plan preview. Progressive, resumable.
- **Home:** today's session, streak, quick pain log.
- **Session:** preview (level/equipment/list) → camera session (our overlay style, our skeleton colors) + rep/ROM HUD + points → check-in. Camera-free mode available.
- **Progress:** our charts (ROM, pain, index with our bands), accessible data tables.
- **Care:** chat, appointments, assistant.
- **More:** library, favorites, settings (reminders, data rights, accessibility).

## Accessibility (WCAG 2.1 AA target)
- Screen-reader labels on every control; logical focus order; dynamic font scaling; non-color-only encodings; captions for video; camera-free alternative for motion-impaired users; haptic/audio cues.

## States (every screen)
Loading (skeletons), empty (actionable CTA), error (retry + offline), offline (cached + queued), permission-denied (camera), success/summary.

## Motion & feedback
Real-time skeleton overlay (our visual language), rep/ROM counters, gentle audio cues, celebratory (not pressuring) achievement moments; engagement never incentivizes pushing through pain.

## Wireframes
[PROP-wireframe] per module in [42_SCREEN_BY_SCREEN_PRODUCT_SPEC]; detailed visual design is a design-team deliverable (frontend-design), clearly PROPOSED.

## Boundaries
Original throughout; we reuse no Hinge screen layout, color, copy, or asset. Equivalent *function*, independent *form*.
