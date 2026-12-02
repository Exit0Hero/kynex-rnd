# 20 — Database Schema (PROPOSED)

Our original relational schema (Postgres). Covers the capability domains ([56],[48]) independently. PROPOSED; clinical tables gated by [37].

## Core tables (abbrev)
```
users(id, created_at, status, auth_subject)
profiles(user_id, first_name, last_name, dob, locale, region, pronouns)
consents(id, user_id, type, granted, version, ts)                 -- DPDP rights
entitlements(id, user_id, kind(sponsor|subscription|invite), status, valid_from/to)
programs(id, key, version, status)                                 -- config (58/59)
care_plans(id, user_id, program_id, program_version, created_at, status)
plan_items(id, care_plan_id, exercise_id, targets_json, order)
exercises(id, name, region, category, level, equipment, contraindication_flags, media_ref, clinician_approved)
assessments(id, user_id, instrument, version, ts)
assessment_responses(id, assessment_id, item_key, value, score)
sessions(id, user_id, playlist_id, started_at, ended_at, status)
session_sets(id, session_id, exercise_id, rep_index, rom_deg, duration_ms, form_flags_json, confidence)
pain_logs(id, user_id, ts, score_0_10, region)
progress_index(id, user_id, ts, index_value, band, inputs_json)
appointments(id, user_id, type, scheduled_at, provider_id, status)
conversations(id, user_id, channel_ref)  messages(id, conversation_id, sender, body_ref, ts)
assistant_turns(id, user_id, ts, user_msg_ref, assistant_msg_ref, escalated, audit_json)  -- 15
devices(id, user_id, type, paired_at)  device_sessions(id, device_id, started_at, duration, params_json)  -- no stim logic
achievements(id, user_id, key, awarded_at)  incentives(id, user_id, key, claimed_at, order_ref)
reminders(id, user_id, schedule, type, enabled)
content_items(id, type, region, version, clinical_review)
audit_log(id, actor, action, entity, entity_id, before_json, after_json, ts)
config_versions(id, entity, entity_id, version, author, approved_by, published_at)
```

## Principles
- **PII/health separated + encrypted at rest**; field-level encryption for sensitive columns; keys in KMS.
- **Consent + data-subject rights**: export + delete (cascade/anonymize) for DPDP/GDPR.
- **Versioning**: care_plans pinned to program_version; config immutable history.
- **Auditability**: audit_log for clinical/admin changes.
- **Residency**: India-region deployment option (DPDP).
- **Offline**: client mirrors a subset (SQLite) with a sync/outbox table; server idempotency keys.

## Indices/constraints
FKs throughout; indexes on (user_id, ts) for logs/sessions; soft-delete + anonymize for erasure.

## Boundaries
Original schema; informed by domain coverage, not Hinge's DB (which is unknown). Security controls in [22].
