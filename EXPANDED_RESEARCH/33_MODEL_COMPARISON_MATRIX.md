# 33 — Pose-Model Comparison Matrix

Sources read 2026-12-01 (repos/docs). V = verified from the page; I = established-knowledge inference (flagged); U = unknown/not-on-page. **License column is decisive for a commercial product.** Accuracy figures are each project's self-report on different benchmarks — **not** directly comparable; a like-for-like bench is in [25_TESTING_AND_BENCHMARKING.md](25_TESTING_AND_BENCHMARKING.md).

| Model | Kpts | 2D/3D | License | Commercial? | Mobile/Android | Self-reported accuracy | Maintenance |
|---|---|---|---|---|---|---|---|
| **MediaPipe Pose (BlazePose GHUM)** | 33 | 2D + world-3D (m) | Apache-2.0 [V] | **Yes** | Android/iOS/Web/Flutter [V] | not on page [U] | Active (6,072 commits) [V] |
| **MoveNet Lightning/Thunder** | 17 | 2D | Apache-2.0 [I; page U] | **Yes** [I] | TFLite; "30+ FPS on phones" [V] | not on page [U] | TF-maintained [I] |
| **MMPose / RTMPose** | 17–133 | 2D (+3D RTMW3D) | Apache-2.0 [V] | **Yes** | deploy guide exists [U details] | RTMPose high AP [U on page] | v1.3.0 Jan-2024 [V] |
| **MotionBERT** | 17 (H36M) | 2D→3D + action | Apache-2.0 [V] | **Yes** | not stated [U] | MPJPE 37.2 mm (H36M) [V] | low activity [V] |
| **ML Kit Pose** | 33 | 2D + experimental Z (not true 3D) | Google ML Kit terms [U on page] | likely [I] | Android/iOS, ~30–45 fps [V] | not on page | Beta, no SLA [V] |
| **OpenPose** | up to 135 | 2D (+3D multiview) | **Custom CMU NONCOMMERCIAL** [V] | **NO — research only** | not stated | — | maintained [V] |
| **VideoPose3D** | 17 | 2D→3D lift | **CC BY-NC 4.0** [V] | **NO — non-commercial** | — | MPJPE 46.8 mm [V] | **Archived Oct-2023** [V] |

## Verdict for our (commercial) product
- **Use (permissive):** MediaPipe Pose (primary), MoveNet (lightweight fallback), MMPose/RTMPose (if we train/host our own), MotionBERT (optional 2D→3D lift), OpenCV (Apache-2.0 [V]), ONNX Runtime (MIT [I; page 404]), react-native-vision-camera (MIT [V]).
- **Do NOT use in production:** **OpenPose** (noncommercial) and **VideoPose3D** (CC BY-NC) — both license-incompatible with a commercial app. *(Note: OpenCap depends on OpenPose/mmpose, so OpenCap's own Apache-2.0 code does not make an OpenPose-based pipeline commercially usable.)*

## Landmark-count caveat (per the brief: "don't assume landmark count alone determines accuracy")
- Hinge/wrnch "87 points" (2021) vs MediaPipe 33 vs MoveNet 17: **more points ≠ more accurate joint angles.** For rehab, what matters is reliable localization of the ~12–16 major joints used in ROM/rep math, 3D quality, occlusion handling, and temporal stability. MediaPipe's 33 (with world-3D) covers every joint our ROM/rep specs need ([11](11_RANGE_OF_MOTION_SPEC.md),[10](10_REPETITION_COUNTING_SPEC.md)).
- **Where MediaPipe may be insufficient → escalate:** true metric 3D for sagittal-plane ROM, heavy occlusion (lying/seated with limbs crossed), loose-clothing robustness. Mitigations: 2D→3D lift (MotionBERT), multi-angle capture, or a trained RTMPose/RTMW3D model — evaluated in [25](25_TESTING_AND_BENCHMARKING.md).

## Open verification items (next pass)
MoveNet/ML Kit exact model-weight licenses; RTMPose keypoint/AP/FPS from projects/rtmpose; ONNX Runtime page (was 404) for NNAPI/XNNPACK confirmation; release dates.
