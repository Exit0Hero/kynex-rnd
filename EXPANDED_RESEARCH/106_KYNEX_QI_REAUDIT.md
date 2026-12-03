# 106 — Kynex (QI Spine) Re-Audit — kynex-qi.replit.app

**2026-12-03.** Fresh, independent **functional** audit of the upgraded Kynex build at `https://kynex-qi.replit.app/`, done live with Playwright (navigated, clicked, typed, inspected network + console — not a button-existence check). Compared against our prior Kynex audit (74/80, root-cause 72) and the Hinge/spec research (00–105). Authorized public demo (auto-seeded demo patient "Joel Davis", no login, no auth bypass). **No patient record was submitted and no setting was changed** (symptom form tested to the point of enablement, then cancelled). Screenshots captured locally (git-ignored as third-party UI).

## What this build is
A **patient-facing** PWA "Kynex by QI Spine" — a polished, coherent home-exercise rehab app with on-device camera rep-counting, a 3D-avatar exercise demo, pain/adherence tracking, education, visit booking, and clinic routing. It is clearly a **substantial rebuild** over the version we audited before (which had the 0-rep framing bug and a rough shell). It is **not** a clinician product and **not** an adaptive-care engine yet.

## Verified technical facts (from network + code, not marketing)
- **Pose engine:** **MediaPipe Pose Landmarker FULL**, self-hosted on-device (`/models/pose_landmarker_full.task` + `/mediapipe/wasm/vision_wasm_internal.wasm`). Single-RGB monocular — the **same approach, and the same unproven-absolute-ROM ceiling, we identified (85/92/102 G1).**
- **Demos:** **Three.js GLTF 3D avatars** (`/avatar/kynex-male.glb`, `avatar-*.js`, `THREE.GLTFLoader`) — **not** human video.
- **Privacy architecture:** stated and consistent — "The video stays on your phone. Only the counts and scores reach your physio." On-device CV, matches our privacy design.
- **Backend:** real API + auth (`/api/auth/me`, `/api/me/today`), voice-cue manifest (`/voice/manifest.json`), bilingual EN/हिंदी throughout.
- **Stability:** on the session/exercise screens the console throws **28 errors** — all from the avatar: the app's own CSP (`connect-src 'self'`) blocks the avatar's `blob:` texture fetches, so **the 3D model renders untextured** (`THREE.GLTFLoader: Couldn't load texture`). A real, visible functional defect, self-inflicted.

## Feature-by-feature classification
Legend: **NEW** newly implemented · **IMP** improved · **UNCH** unchanged · **PARTIAL** partially functional · **BROKEN** · **UNVERIFIED** (couldn't test without a real camera/subject).

| # | Area | Finding | Class |
|---|---|---|---|
| 1 | **CV rep-counting / setup gate** | Body-detection gate works ("Step into view → box turns green → counting starts"); documented angle logic (squat: 168°→100°, ≥110° full / ≥134° partial rep); self-labelled **"Camera counting: draft"** | **NEW/IMP** (engaged; accuracy UNVERIFIED) |
| 2 | **0-rep framing bug (prior #1 defect)** | **Resolved** — the explicit setup/box gate is exactly the fix our root-cause (72) prescribed | **NEW (resolved)** |
| 3 | **CV absolute accuracy** | Measures knee/joint angles in degrees; **no published accuracy**; they candidly state "it does not confirm that technique is correct" | **UNVERIFIED** (same ceiling as us) |
| 4 | **Exercise demonstration** | **3D avatar** placeholder; detail page says *"Instructor video: Video coming · No video yet. Until then, patients see the animated demo."* Avatar textures **broken** (CSP) | **PARTIAL/BROKEN**; human video **not done** |
| 5 | **Clinical personalization / adaptive** | Plans are **clinician/seed-assigned** ("set by Doctor One"); dose edit is explicitly **"next module"**; no adaptive logic | **UNCH** (manual, not adaptive) |
| 6 | **Patient-facing AI** | Physio chat is a **placeholder** ("opens in the next update", textbox disabled); no AI assistant/triage anywhere | **PARTIAL (not built)** |
| 7 | **Clinician-facing AI / dashboard** | No clinician UI; `/clinician` falls back to the patient home | **Absent** |
| 8 | **Assessments / recovery measurement** | Per-session **pain 0–10** trend + session count + a "Recovery Body" 3D engagement visual ("glows as your physio records recovery") | **NEW** (light; not a validated PRO battery) |
| 9 | **Education content** | Rich: ~26-exercise searchable bilingual library with structured detail pages (steps, "take care", what the camera measures) | **NEW/IMP** |
| 10 | **Engagement** | Streak, achievements/badges, Life Goal stages, "Kin" family-cheer concept (**Invite family disabled — coming soon**) | **NEW** (Kin **PARTIAL**) |
| 11 | **Care logistics** | Visit booking + history, "Urgent help", emergency "call 108", symptom report → clinic (form works; I did not submit) | **NEW** |
| 12 | **Account / trust** | Consent record, intake questionnaire, PIN/biometric lock, permission controls | **NEW** |
| 13 | **UX / navigation** | Clean, modern, calm, bilingual, mobile-first; large readable targets | **IMP (clear upgrade)** |
| 14 | **Mobile/perf/stability** | PWA; on-device WASM; but **28 console errors** on core screens (avatar textures) + Replit analytics CSP-blocked | **PARTIAL** (functional but noisy/defective) |

## Before → after (vs our prior audit 74/80, root-cause 72)
| Prior finding | Now |
|---|---|
| **0-rep bug = camera framing/setup gap** (#1 defect, 72) | **Fixed** — explicit body-in-box setup gate + "only complete reps count, you'll hear why" |
| Rough shell / limited screens | **Rebuilt** into a coherent multi-section app (Today/Progress/Care/Kin/Learn/Account/Visits) |
| "Runs/rejects ≠ accurate" (Caution A, 80) | **Still true, now acknowledged by them** ("does not confirm technique is correct"; counting "draft") |
| "Manual assignment ≠ adaptive engine" (Caution B, 80) | **Still true** — plans clinician/seed-set; adaptive = "next module" |
| CV = MediaPipe-family, single-RGB | **Confirmed** (Pose Landmarker Full, self-hosted, on-device) |

## Comparison to Hinge and to our spec (00–105)
- **vs Hinge:** Kynex QI is **narrower but honest**. Hinge has deeper CV IP, a documented PRO battery + MCIDs, a patient AI (Robin) and clinician workflows; Kynex QI has none of the AI/clinician layers yet and a lighter assessment set (pain + adherence). Both share the **unpublished-CV-accuracy** gap. Kynex QI's **on-device privacy** framing is clean.
- **vs our spec:** Kynex QI has now **independently implemented several things we specified** — the camera-setup gate (72), on-device privacy CV, bilingual EN/Hindi, consent/questionnaire, urgent-help/escalation. It **diverges** from us on demonstrations (**3D avatar vs our real-human-video principle**) — though notably **they too intend instructor video** (it's "coming"), so the avatar is their stopgap, not a committed philosophy. It **lacks** our proposed adaptive personalization, transparent recovery score, and patient/clinician AI — all still ahead for them, as for us.

## Remaining drawbacks (objective)
1. **Avatar textures broken** (CSP self-block) — untextured model on every session; 28 console errors. Real, fixable, but shipped.
2. **CV accuracy unproven** — angle thresholds + "draft" label; no reference-validated numbers (same gap as everyone).
3. **No adaptive personalization** — manual/seed plans only.
4. **No functional AI** — physio chat and any assistant are placeholders.
5. **No clinician product** — no dashboard; dose-editing not built.
6. **Thin assessment set** — pain + adherence; no validated multi-PRO battery or validated recovery score (the "Recovery Body" is motivational, not a measurement).
7. **Human instructor video not produced** (avatar placeholder).
8. **Kin / chat / dose-edit** all "coming soon" — several core loops are stubs.

## Product-maturity assessment (don't confuse polish with clinical maturity)
- **UX/engineering maturity: moderate-high and clearly improved** — coherent, bilingual, on-device, privacy-honest, with the prior blocking bug fixed.
- **Clinical/functional maturity: early.** The treatment loop is **demonstration + camera rep-counting + pain logging + clinic routing**. The clinically differentiating layers — adaptive care, validated measurement, AI, clinician tooling — are **absent or stubbed**, and the one novel measurement surface (CV) is self-labelled draft and unvalidated. **Visually ahead of its clinical substance**, which the app itself is refreshingly honest about.

## Does this change our retain / refactor / replace / rebuild strategy?
**Largely no — and it slightly strengthens the case for building our own, while removing any basis for claiming Kynex "doesn't work."** Specifics:
- **The upgrade invalidates our stalest criticisms.** The 0-rep bug is fixed and the shell is now a real app; we must stop citing those. Update 74/80's framing accordingly.
- **It confirms our hardest problem is the field's, not a Kynex defect.** They use the same single-RGB MediaPipe approach and also cannot publish accuracy — reinforcing that our **validated-CV-accuracy gate (G1)** is the real differentiator, not a workaround for a broken competitor.
- **Our differentiators remain intact and now sharper:** real-human instructor video (they only *plan* it), adaptive personalization (their "next module"), validated recovery measurement + transparent score, and patient/clinician AI (their placeholders). These are exactly our [CU]/[TFU] gates — convergent targets, not yet anyone's moat.
- **Strategy verdict unchanged: build our own (independent new architecture on the PoseFit substrate, per 72), not retain/refactor Kynex.** Kynex QI is a **useful domain reference and a moving benchmark**, not a base to extend (it's a third party's proprietary app; no source access). The upgrade raises the UX bar we must clear and shortens our "obvious lead" on basics (setup gate, privacy, bilingual), so those are now **table-stakes to match, not differentiators to claim.**

## Honest caveats on this audit
- Camera-dependent behaviour (actual rep accuracy, tracking stability under a real body, FPS on a phone) was **not** testable from an automated browser with no camera/subject — classed UNVERIFIED, not pass/fail.
- Findings are from the public demo seed; a clinician build may exist behind auth that this demo doesn't expose.
- No exaggeration intended: where Kynex is honest (draft labels, "video coming", privacy), it is credited; where it is broken (avatar textures) or absent (AI, adaptive, clinician tools), that is stated plainly.
