# 95 — Preliminary Patent Landscape & Legal-Review Requirements (Final Deliverable 5)

**2026-12-02.** ⚠️ **PRELIMINARY, NON-LEGAL, AI-GENERATED, public-sources-only. NOT a freedom-to-operate (FTO) opinion, NOT clearance, NOT legal advice. Every overlap statement is a HYPOTHESIS for qualified patent counsel.** This is an **evidence package for counsel**, per directive (Priority 4).

## Key patents located (public search)
**Hinge Health** (CV portfolio largely from the 2021 wrnch acquisition):
- **H1 US 12,329,515 B2** — camera → NN outputs pose → encode → send to 2nd apparatus for health-status analysis.
- **H2 US 12,373,983 / H3 US 11,875,529** — 3D joint estimation from 2D + heatmaps (CNN).
- **H4 US 12,141,916** — markerless hand capture (multi-engine). **H5 US 12,249,074** — human pose from image. **H6 US 12,249,015** — joint rotation via **inverse kinematics + NN**. **H7 US 12,008,772** — cross-view skeleton matching.
- (~40 issued / 88 pending claimed; full list **not enumerable** — Justia 403.)

**Sword Health:**
- **S1 US 12,456,204 B1** — CV full-body motion tracking during exercise, but claims appear to require **TWO image sensors + HDR + depth** (tied to "Thrive Pad").
- S2–S9: **IMU / wearable-sensor** tech (strap/antenna/drift) — a **different domain** (and we build **no wearables**). ~45-patent count **unverified** (429).

**Other (broad field):**
- **O1 US 12,420,145 (ROM Technologies / Novus)** — AI/ML **alignment plans** keyed to user + **target location within camera field of view**; **priority 2019** (earlier than Hinge/Sword CV). **ROM Technologies is an aggressively-litigating rehab patent holder.**
- **O3 US 11,351,419** ("Smart gym") — **rep counting from joint-angle/elbow-angle thresholds** (most on-point for rep counting).

## Architecture-mapping hypotheses (FOR COUNSEL — not conclusions)
| Our area | Potentially relevant | Design-around / licensing question (counsel to examine) |
|---|---|---|
| **A. Single-camera pose for form feedback** | Hinge H1/H5; Sword S1; ROM O1 | Our **single-RGB** input may fall **outside S1** (which needs 2 sensors + depth) — confirm. H1's **two-apparatus** split vs our on-device-only — examine. |
| **B. Rep counting from joint-angle transitions** | O3 (on-point); H6 adjacent | Strong **academic prior art** (RepNet, PoseRAC, viewpoint-invariant counting) for invalidity/design-around; avoid per-exercise "known joint movement" templating. |
| **C. Adaptive prescription from movement + pain** | **ROM O1 + ROM portfolio (highest risk)**; H1 health-analysis | **HIGHEST-RISK area** — pull ROM's full family/continuations; distinguish O1's narrow "align user to camera FOV" from general prescription. |
| **D. Real-time corrective cues** | Sword S1; Hinge H1; O3 | Likely generic if the tracking method (A) is cleared; check dependent claims for cue/timing limitations. |
| **E. ROM scoring from camera** | Hinge **H6 (IK+NN)**; H2/H3 | **Our `analysis.py` computes angles by DIRECT VECTOR GEOMETRY, not inverse kinematics** → a **non-IK geometric method may design around H6** — counsel to confirm. |

## Favorable signals (to be confirmed by counsel — NOT relied upon)
1. **No wearables** → Sword's large IMU portfolio (S2–S9) is largely irrelevant to us.
2. **Single-RGB** → may sit outside Sword S1's two-sensor+depth claims.
3. **Vector-geometry ROM (not IK)** → potential design-around of Hinge H6.
4. **Rep counting** has deep public prior art → invalidity/design-around leverage.

## Highest-risk signals
- **ROM Technologies/Novus** adaptive-prescription + camera-alignment (O1, 2019 priority, litigious) — our **camera-setup gate** (77 CV-003) "aligns user within the camera view," which O1 explicitly claims → **priority area for counsel.**
- Hinge's broad pose-from-camera claims (H1/H5) — validity/§101 + prior-art questions counsel may leverage.

## What counsel must do (this is NOT done here)
1. Pull full independent + dependent claims for **S1, H1, H6, O1** and map element-by-element to our real architecture.
2. Enumerate full Hinge / Sword / **ROM Technologies** families incl. pending continuations (USPTO Patent Public Search / commercial tools).
3. Prioritize **design-around in Areas B & C**; assemble prior-art set for Areas B & E.
4. Resolve assignee/standing anomalies (ROM↔Novus); search Kemtai/Physitrack/VALD/Laina under entity variants.
5. Formal **FTO + validity** analysis before any production commitment.

## Could not access (limitations)
Full Hinge portfolio (Justia 403), Sword 45-patent count + 3 newest (429), full verbatim independent claims (quote caps), competitor patents (Kemtai/Physitrack/VALD/Laina — none located), Google/Apple rehab-specific pose patents. **No validity, prosecution-history, priority-chain, foreign-family, standing, or litigation analysis performed.**

**Classification: INDEPENDENT PROPOSAL / preliminary evidence package. Requires qualified patent counsel before any reliance.**
