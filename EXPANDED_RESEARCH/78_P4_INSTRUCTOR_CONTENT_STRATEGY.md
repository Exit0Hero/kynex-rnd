# 78 — P4 Human Instructor Content Strategy

**2026-12-02 · Part-4.** Complete exercise-content production framework. **Real human instructors only — no 3D characters or animated instructors, ever.** Covers catalogue, standards, approvals, rights, CV compatibility, multilingual, and CMS.

## 1. Exercise catalogue
- Target v1: **~150–250 exercises** across the 10 body regions + acute/chronic/prevention/pelvic/balance/migraine(software-only)/pre-post-surgery, each with easier/harder variants (Hinge cites "220+ new exercises" / "480+ PT hours" as scale context, 68).
- Each catalogue entry = a record (DB `Exercise`/`ExerciseConfig`, EXI schema 77): name, region, category, start position, equipment, clinical objective, movement description, variations, **CV config**, instructor-video refs (per language), captions, approval status.
- Build the catalogue **clinician-first** (physiotherapist-authored), not reverse-engineered from Hinge; our own original list.

## 2. Clinical classification
- Tag each exercise: body region · category (mobility/strength/stability/neuromuscular/balance/nerve-glide/post-surgical) · acuity (acute/chronic/prevention) · difficulty tier · contraindication flags · target functional metric (ROM/strength/endurance/balance) · evidenced-instrument linkage where relevant (69).
- Classification is **physiotherapist-owned**, versioned, and drives CPE selection (77 CPE).

## 3. Human-instructor video standards
- Real physiotherapists/certified instructors; diverse representation (age/body type/ability — older-adult-inclusive).
- Each exercise: **demo view(s)** matched to the camera angle patients use (so the on-screen instructor mirrors the patient's own framing), plus **instruction** and **modification** clips (per the app player, 77 EXI).
- Consistent framing, neutral background, clear full-body visibility (reinforces the camera-setup coaching, 77 CV).

## 4. Filming requirements
- Resolution ≥1080p (4K master), 30/60 fps, even lighting, neutral seamless background, multiple angles (front + side) for CV-relevant movements, slate per take (exercise id/variant/angle/language).
- Deliverables per exercise: master + web/mobile encodes (HLS/DASH, multiple bitrates for CDN), poster frame, duration metadata.
- Studio + remote-capable kit; shot list generated from the catalogue; QC checklist before acceptance.

## 5. Voice guidance
- Scripted cues per exercise (setup, pacing, form, safety, encouragement) written by physios; recorded VO or high-quality TTS; synchronized to video timeline.
- Must not instruct pushing through pain (ties to AI safety stance, 67/70).

## 6. Multilingual support
- Launch languages EN + HI (then expand). Each video: localized VO track(s) + localized captions; script translation reviewed by bilingual clinician.
- Content model stores per-language VO + caption tracks keyed to one canonical video (avoid re-shooting per language).

## 7. Captions & accessibility
- Closed captions (toggle, per app) for all video + VO; WCAG 2.1 AA; audio-only and captions-only usable paths; high-contrast; large-text friendly; no reliance on color alone.

## 8. Clinical approvals
- Every exercise + its video + script passes a **licensed physiotherapist approval gate** before publish (status tracked on the catalogue record; approver + date + version recorded).
- Clinical governance board owns the catalogue; changes re-trigger approval (version-controlled content).

## 9. Commercial usage rights
- **Original production:** full ownership + perpetual, worldwide, multi-tenant, sublicensable commercial rights (we sell to multiple healthcare orgs) — instructor contracts assign/perpetually license likeness + performance; model/talent releases; music licensed or original.
- **Licensing route:** license existing clinically-appropriate human exercise libraries (e.g. physiotherapy content providers) to accelerate — but **only with redistribution/sublicensing rights for a commercial multi-tenant product**, CV-angle suitability, and clinician re-approval. Many stock/clinical libraries forbid sublicensing or multi-tenant resale → verify per asset.
- **IP hygiene:** no Hinge/third-party footage; clean-room catalogue; rights register per asset.

## 10. License vs produce — recommendation
| | License existing | Produce original |
|---|---|---|
| Speed | faster (if rights clear) | slower (shoots+approvals) |
| Rights for commercial multi-tenant resale | **often blocked** — must verify | **full, owned** |
| CV-angle suitability | variable (may not match patient framing) | **designed for it** |
| Brand/UX ambition (exceed Hinge) | limited | **full control** |
| Clinical control | partial | **full** |
**Recommendation:** **hybrid** — license to seed a *starter* set *only where sublicensing + CV-suitability + clinical fit are confirmed*, while **producing our own canonical library** (the durable, fully-owned asset) for the core catalogue. Do not build the commercial product on license terms that forbid resale/multi-tenant use. Content is **calendar-bound** (shoots + approvals) — a critical-path item (75/79), reducible by licensing only within rights limits.

## 11. Progressions & regressions
- Each exercise has ordered easier/harder variants; CPE (77) steps along them under clinical rules + pain-gating. Variants are first-class catalogue entries with their own video + CV config.

## 12. Content management system
- CMS (headless) holds catalogue records, video assets (→ CDN), VO/caption tracks, scripts, approval status, versions, per-language variants; drives **server-driven** exercise config (no app release to add/update an exercise, 77 EXI).
- Roles: content author, physio approver, localizer; audit + versioning; preview/staging before publish.

## Acceptance (content)
Each exercise is *publishable* only when: clinician-approved, CV-config validated (full-body framing + thresholds), ≥1 language VO+captions complete, rights cleared in the rights register, and encodes + poster present. **No avatar/animated instructor content is ever acceptable.**
