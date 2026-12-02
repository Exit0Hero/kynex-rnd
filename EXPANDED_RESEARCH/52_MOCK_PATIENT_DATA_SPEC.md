# 52 — Mock Patient Data Spec (PROPOSED, fictional)

Fictional seed data for the research simulator ([51]). **All data invented by us; no real people, no PHI, no Hinge data.** Every record flagged `"simulated": true`.

## Entities (our schema)
```
mock_patient: { id, firstName, lastName (fictional), dob, zip, phone(555-xxxx),
                entitlement: matched|no_match, region_focus[], goals[], ability_level }
mock_assessment: { patientId, instrument (e.g. PROMIS-PF/NPRS – our licensed set),
                   responses[], baseline_scores{}, red_flags[] }
mock_care_plan: { patientId, pathway: acute|chronic, level, exercises[] (ref catalog 08) }
mock_playlist: { patientId, date, items[]: {exerciseId, targets} }
mock_session_record: { patientId, playlistId, reps[], rom_deg[], pain, difficulty, duration }
mock_pain_log: { patientId, date, score_0_10, region }
mock_progress: { patientId, series: {date, index, rom, pain, adherence} }
mock_message_thread: { patientId, careTeam, messages[] }
mock_appointment: { patientId, type, time, videoJwt (mock) }
mock_device: { patientId, type: enso_like, battery, sessions[] }  # state only, no stimulation
mock_achievement/incentive: { patientId, awarded[], claimed[] }
```

## Seed set (example volumes)
- 10–20 fictional patients spanning regions (back/knee/hip/shoulder/neck), entitlement matched + no_match, ability levels, with/without device.
- Deterministic (fixed seed) for reproducible tests.
- Exercises reference the clinician-authored catalog ([08]/[31]) — our content only.

## Privacy & safety
- Names/addresses fictional; phones in 555-reserved range; no real emails.
- No data resembles a real member; nothing sourced from Hinge.
- Simulator watermark + `simulated:true` on every payload.

## Use
Drives equivalence tests ([53]): matched vs no-match onboarding, plan generation, session flow, progression, scoring, messaging, assistant — all against **our** logic, offline.
