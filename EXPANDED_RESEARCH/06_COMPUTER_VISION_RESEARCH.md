# 06 — Computer Vision Research (depth)

Beyond "pick MediaPipe." Model specs/licenses in [33_MODEL_COMPARISON_MATRIX.md](33_MODEL_COMPARISON_MATRIX.md). This doc covers the CV sub-problems for rehab and our proposed approach. Tags: V verified (source), I inferred/established, U unknown, PROPOSED = our design.

## 1. Pose estimation choice (recap)
Primary **MediaPipe Pose Landmarker** (33 kpts, 2D + world-3D, Apache-2.0, on-device Android) [V]. Rationale: commercial license, maintained, mobile-native, 3D world coords, matches PoseFit scaffold. Fallbacks: MoveNet (lighter), RTMPose (if self-trained). Avoid OpenPose/VideoPose3D (non-commercial) [V].

## 2. Monocular 3D reconstruction
- MediaPipe gives per-frame world-3D directly (BlazePose GHUM) [V]. Optional refinement: lift 2D→3D with **MotionBERT** (Apache-2.0, MPJPE ~37 mm on H36M) [V] for sagittal-plane ROM where single-camera depth is weak [PROPOSED].
- Metric accuracy from one phone camera is inherently limited [I]; for clinical-grade ROM, multi-angle or a brief calibration pose helps [PROPOSED]. OpenCap shows markerless multi-video → OpenSim kinematics is feasible but needs 2+ cameras [V].

## 3. Landmark interpolation & temporal smoothing [PROPOSED, our own math]
- **One-Euro filter** (Casiez et al., CHI 2012) per-landmark: adaptive low-pass, cutoff rises with speed → low lag during motion, low jitter at rest [I].
- Gap-fill for brief occlusion: hold-last + linear/kalman short extrapolation gated by `visibility`/`presence`; drop landmarks below confidence threshold (PoseFit already gates) [PROPOSED].
- Hinge's "interpolator" thread with adaptive micro-delays is patent-adjacent — we derive ours independently from published filters and document it ([24](24_PATENT_AND_LICENSING_RISKS.md) IPR4).

## 4. Confidence-based tracking & occlusion recovery
- Use MediaPipe `visibility`+`presence`; suppress bones/angles when either endpoint < threshold (PoseFit `SkeletonOverlay`/`deriveStatus`) [V in PoseFit].
- Occlusion recovery: re-acquire on detector re-fire; UI nudge to reframe; never compute ROM/reps on low-confidence frames [PROPOSED].

## 5. Camera calibration & body orientation
- No hard calibration for MVP; use normalized coords + known landmark geometry [PROPOSED].
- **Body-orientation detection:** classify facing/side view from shoulder-hip vector & left/right visibility asymmetry, to pick the correct joint set per exercise and prompt repositioning [PROPOSED].
- OpenCV (Apache-2.0) available if intrinsic calibration is later needed [V].

## 6. Exercise recognition & repetition segmentation
- MVP: **per-exercise known context** (we know which exercise is active) → no classifier needed; segment reps by joint-angle state machine ([10](10_REPETITION_COUNTING_SPEC.md)) [PROPOSED].
- Research options for generic counting: **TransRAC** (Video Swin-T, density-map; MAE 0.44/OBO 0.29 on RepCount) — heavy, server-class, license ambiguous (Apache + Anti-996) [V]; classic peak-detection is lighter and on-device [I]. We choose the state-machine approach for MVP.

## 7. Movement-quality assessment
- Options: joint-angle trajectory vs reference (per-frame MAD / DTW) [I]; learned scorers like **Transformer_Rehabilitation** (MIT, Kinect-joint input, quality 0–1, ~1.34 ms/frame CPU) [V] — but trained on Kinect 25-joint/UI-PRMD 39-joint skeletons, not MediaPipe 33, so retraining/retargeting needed [I]. See [12](12_MOVEMENT_QUALITY_SPEC.md).

## 8. Robustness conditions (per brief)
| Condition | MediaPipe behavior | Our mitigation [PROPOSED] |
|---|---|---|
| Standing (full body) | best case [I] | baseline |
| Seated | lower-body occluded → unreliable hip/knee [I] | exercise-specific landmark set; seated-mode ROM from visible joints |
| Lying | atypical orientation, self-occlusion [I] | prompt camera placement; validate on our capture |
| Partial occlusion | visibility drops [V field] | confidence gating + reframe prompt |
| Loose clothing | localization noise [I] | temporal smoothing; tolerance bands; our capture includes varied clothing |
| Off-angle | depth/ROM error [I] | orientation detection + reposition prompt; optional 2D→3D lift |

**All robustness claims are [I] until measured** on our device matrix + datasets ([25](25_TESTING_AND_BENCHMARKING.md)). Hinge reports out-of-frame PCP 45%→63% via synthetic data (their approach, patent Family D) — a reminder that occlusion is hard and data-driven.
