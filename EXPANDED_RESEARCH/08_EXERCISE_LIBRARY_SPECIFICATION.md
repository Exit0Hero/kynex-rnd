# 08 — Exercise Library Specification (PROPOSED)

The data model + authoring process for OUR independent exercise library. Structured schema in [31_EXERCISE_CATALOGUE.json](31_EXERCISE_CATALOGUE.json). All content clinician-authored ([37]); we reuse no Hinge media/descriptions.

## Data model (per exercise)
See 31's `exercise_field_template`: id, name, region, category (Flexibility/Mobility/Strength/Balance), equipment, start/end position, movement sequence, camera placement + view angle, **pose_landmarks_required (MediaPipe-33)**, primary_joint_angle (vertex/a/c + target ROM), secondary checks, rep-or-hold, tempo, quality indicators, feedback cues, difficulty levels, modifications, completion criteria, patient interaction, contraindications, clinical_review_required.

## Coverage plan (regions, per Part D)
neck, shoulder, elbow, wrist/hand, thoracic spine, lower back, hip, knee, ankle/foot, balance/fall-prevention, general mobility, post-surgical. Each region: a clinician-authored set across Flexibility/Mobility/Strength/Balance, mapped to difficulty levels + variants (for progression, 13).

## Authoring pipeline
1. Clinician selects movements per region/condition (informed by evidence: PEDro, guidelines — 09).
2. For each: author instructions, safe form, cues, contraindications; set ROM/rep/tempo targets.
3. Film **our own** demonstration media (consented); no Hinge/competitor assets.
4. Map required MediaPipe landmarks + primary joint-angle for CV (10,11,12).
5. Define level variants + modifications (chair/standing/supine, easier/harder).
6. Clinician sign-off ([37]); version + audit.

## Media & storage
Our video CDN; captions/audio cues for accessibility; offline-cached for sessions ([RESEARCH/04]).

## Metadata for engine
Tags consumed by the progression engine (13): region, category, level, equipment, contraindication flags, target metrics.

## Class separation (per 44)
- Class A (Hinge in-app) + Class B (Hinge recommended) are **reference only** — they tell us which standard movements exist, not content to copy. These movements are largely public-domain physiotherapy exercises; our instructions/media/thresholds are original + clinician-authored.
- Class C = our library (this spec).

## Status
Schema ready; **content is PROPOSED and unwritten** pending clinician authoring. No thresholds invented.
