# 02 — Patent Portfolio Analysis

Source: Google Patents pages for the 8 supplied publications (read 2026-12-01). Deck states **40 issued + 88 pending patents** (as of 12/31/25) — the 8 here are a sample, not the whole portfolio. **Claim text was truncated on every page**, so claim-level statements are INFERRED from abstracts/specs/figures and the fetch agent's extraction; they must be verified on USPTO/Espacenet before any legal reliance. All assignee = **Hinge Health Inc** (none list wrnch, though wrnch founder P. Kruszewski is a named inventor on the synthetic-data family).

Legend: V verified from page metadata; I inferred; U unknown.

## Family A — Personalized exercise therapy (selection & ordering)
**P1 US20260166381A1** · priority 2023-08-21 · pending · US [V]
- **Purpose [V]:** personalize an exercise series from user inputs (pain region, functional task, ability level) rather than a fixed playlist.
- **Architecture [I]:** pose-estimating module (NN skeletal frames), analysis module (performance scores, pose-vs-template comparison), personalization module, GUI module; exercise DB keyed by focus area/family/muscle chain/difficulty; heuristic state-transition conditions; optional wearable accelerometers; server/cloud.
- **Figures [V]:** FIGS 1–11 (playlist baseline, network env, device, DB selection by 3 inputs, feedback loop updating the series, client/server flows).
- **Family [V/I]:** PCT/US2024/043247; prov. 63/520,807; related WO2025042999A1, EP4766322A1, AU2024328995A1.
- **Relevance:** our **progression/prescription engine** (13) and exercise DB (08).

## Family B — Real-time pose feedback on exercises (THE core CV-feedback family)
**P2 US20250367532A1 · P5 EP4669201A2 · P6 WO2024177994A2** · priority 2023-02-21 [V]
- Inventors incl. **Colin Brown, Sacha Terzian** (also the engineering-blog authors) [V].
- **Purpose [V]:** motion-monitoring platform estimates pose in real time from camera frames and gives personalized feedback on exercise performance.
- **Methods [I]:** 2D & 3D pose estimators → skeletal key points; **six-state machine** recognizing exercise stages (e.g. clamshell, squat); **template matching against a physiotherapist's expert video** using statistical distance (e.g. Euclidean) to pick closest state; **repetition counting** named as a target; feedback prioritizer/message generator; CV engines referenced generically (OpenPose/MediaPipe/Kinect).
- **Figures [V]:** FIG 4 stage recognition, FIG 6 clamshell/squat states, FIG 7 six-state schema, FIG 8 RGB→pose alignment, FIG 9 template capture from expert video, FIG 10 poses matched to squat template.
- **Status [V]:** US pending; EP pending; PCT ceased (normal after national-phase entry).
- **Relevance:** **highest IP-overlap with our planned rep-counting + form-feedback (10,12).** Our FSM rep counter + per-exercise rules land near this family — FTO review required.

## Family C — CV posture assessment
**P3 US20260004605A1 · P7 WO2024226438A1** · priority 2023-04-25 [V]
- **Purpose [V/I]:** estimate pose over a session (e.g. desk) → compute **posture indicators** (forward gaze, relaxed arms, posture change) by deviation from a neutral position via heuristic rules → tally significant deviations → posture score + feedback.
- **Figures [V]:** FIGS 6A–6I UI screens (camera placement, feed, timer, pause, feedback).
- **Related [V]:** incorporates prov. 63/370,467 "Hand Presence Detection for Hand Pose Estimation".
- **Relevance:** adjacent to our **movement-quality/scoring (12,14)**; posture-specific, lower overlap with exercise reps.

## Family D — Semi-synthetic training data for pose
**P4 US20260120315A1 · P8 EP4758583A2** · priority 2023-08-10 [V]
- Inventors incl. **Paul Anthony Kruszewski (wrnch founder)** [V].
- **Purpose [V]:** generate synthetic labeled pose training data from **volumetric video** (textured meshes) rendered in randomized virtual studios (varying light, camera angle, background, clothing, occluding objects); triangulate confidence-weighted 3D skeletons; output 2D-render + skeleton pairs.
- **Figures [V]:** FIG 5 virtual multi-camera studio, FIG 8 generated training renderings.
- **Relevance:** their **data pipeline** (how they achieve robustness/out-of-frame accuracy). We would instead use public datasets + our own consented capture (07) — lower direct overlap, but informs our data strategy.

## Portfolio shape (observed)
Four themes: **(A) prescription, (B) real-time exercise feedback incl. reps+scoring, (C) posture, (D) synthetic data**. The deck's 40+88 count implies far more filings (e.g. HingeScore, concurrent-inference/interpolator, server-driven UI, Enso) not in this sample — a full assignee search ("Hinge Health Inc") on USPTO/Espacenet/Patentscope is a Wave-2 task.

## Embodiment vs confirmed production (critical distinction)
Patents describe **embodiments**, not necessarily shipped behavior. Confirmed production (from blogs/app): on-device 2D+3D pipeline, interpolator, state-machine feedback, rep counting, Movement Analysis (ROM/strength/endurance/balance), HingeScore. **Patent figures (e.g. desk-posture UI, expert-video template capture) are NOT evidence the current app does exactly that.** Do not represent embodiments as production facts.

→ IP risk register in [24_PATENT_AND_LICENSING_RISKS.md](24_PATENT_AND_LICENSING_RISKS.md).
