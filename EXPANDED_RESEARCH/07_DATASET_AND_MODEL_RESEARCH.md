# 07 — Dataset & Model Research

Sources read 2026-12-01. **Commercial-use licensing is the gating field** for any data we train/validate on in a commercial product. Tags: V verified from the page, U unverified this pass.

## Dataset licensing (decisive)
| Dataset | Content | Correct/Incorrect? | Clinical labels | Ground truth | License | **Commercial use** |
|---|---|---|---|---|---|---|
| **UI-PRMD** | 10 rehab movements (squat, lunge, SLR, shoulder…), 10 subjects ×10 reps | **Yes** (`_inc` incorrect sets) | quality scores in reduced set (arXiv 1901.10435) | Vicon + Kinect v2 | **PDDL v1.0 (public domain)** [V] | **Yes** (public domain; PDDL text not fetched — confirm) |
| **AMASS** | 40h+, 300+ subj, 11k+ motions, SMPL params | No | No | optical mocap | Non-commercial research [V] | **NO** — also bans training models for commercial use [V] |
| **3DPW** | 60 in-the-wild videos, SMPL 3D | No | No | IMU + video | Non-commercial research [V] | **NO** [V] |
| **OpenCap (code)** | markerless multi-video → OpenSim kinematics | No | No | marker mocap (validation) | Apache-2.0 (code) [V] | Code yes; **depends on OpenPose/mmpose** (OpenPose non-commercial) [V] |
| **RepCount** (TransRAC) | 1,451 videos, ~19k cycle annotations | No (anomalies only) | No | human annotation | none stated; Part-A from YouTube | **Unclear** — YouTube redistribution + no license [V] |
| **COCO keypoints** | 17-kpt in-the-wild | No | No | human annotation | (known CC-BY-4.0 images; page unreadable) | likely yes w/ attribution [U this pass] |
| **Human3.6M** | 3.6M frames, 3D mocap | No | No | mocap | academic-only (known) | **NO/academic** [U page unreadable] |
| **KIMORE** | clinical rehab, clinician scores | Yes (clinical scores) | **Yes** | Kinect | not fetched (no URL) | [U] |

## Implications for our data strategy [PROPOSED]
1. **Training on non-commercial datasets (AMASS, 3DPW, Human3.6M) is prohibited for our commercial product.** We cannot ship a model trained on them. (AMASS is explicit: no training for commercial use.)
2. **UI-PRMD (public domain) is our most valuable off-the-shelf asset** — real rehab movements with **correct *and* incorrect** examples + quality scores. Usable to prototype/validate movement-quality scoring. Confirm PDDL commercial terms.
3. **KIMORE** (clinician-scored rehab) is high-value **if** its license permits — verify next pass.
4. **RepCount/TransRAC**: dataset license unclear + YouTube sourcing + Anti-996 code clause → treat as research-reference only, not production training.
5. **Primary path: our own consented, clinician-labeled capture** on target devices (phones, varied bodies/clothing/lighting/angles, seated/standing/lying), using permissive pose models for labels + clinician review. This is the only way to get commercial-clean, device-matched, rehab-specific data with correct/incorrect labels. See [23_CLINICAL_VALIDATION_PLAN] (Wave 4) and [37_CLINICIAN_REVIEW_REQUIREMENTS].
6. Skeleton-format mismatch: UI-PRMD (39 joints Vicon), KIMORE (25 Kinect) ≠ MediaPipe 33 → need joint retargeting before use [I].

## Where additional data collection is required (per brief)
- Rehab-specific, phone-camera, MediaPipe-33 format, with clinician-graded correct/incorrect form across our exercise catalogue, body diversity, clothing, lighting, camera angles, and seated/lying variants. **None of the public datasets fully meet this**, so consented collection + clinician labeling is mandatory for production-grade quality scoring. [PROPOSED]

Models summarized in [33](33_MODEL_COMPARISON_MATRIX.md); full dependency licensing in [36_DEPENDENCY_AND_LICENSING_INVENTORY.md](36_DEPENDENCY_AND_LICENSING_INVENTORY.md).
