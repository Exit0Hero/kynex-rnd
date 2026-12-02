# 36 — Dependency & Licensing Inventory

Every candidate dependency for our independent app, with license and commercial-use verdict. ✅ = usable commercially; ⛔ = not usable in a commercial product; ⚠️ = conditions/verify. Verified from source pages 2026-12-01 unless marked [I]/[U].

## Computer vision / ML
| Dependency | License | Verdict | Note |
|---|---|---|---|
| MediaPipe Pose Landmarker (code) | Apache-2.0 [V] | ✅ | — |
| MediaPipe Pose **model weights** (Lite) | **Apache-2.0** [V, HuggingFace litert-community card citing Google PDF] | ✅ | training data: 30K consented in-the-wild AR + 85K fitness pose (smartphone) + synthetic GHUM; out-of-scope: >4 m, head not visible, multi-person. Full/Heavy cards unread |
| MoveNet (TFLite) | Apache-2.0 [I] | ✅ | confirm weights card |
| MMPose / RTMPose | Apache-2.0 [V] | ✅ | self-host/train |
| MotionBERT | Apache-2.0 [V] | ✅ | optional 2D→3D |
| ML Kit Pose | Google ML Kit terms [U] | ⚠️ | Google TOS; beta, no SLA |
| **OpenPose** | CMU noncommercial [V] | ⛔ | research only |
| **VideoPose3D** | CC BY-NC 4.0 [V] | ⛔ | + archived |
| OpenCV | Apache-2.0 [V] | ✅ | calibration/CV utils |
| ONNX Runtime | MIT [I; page 404] | ✅ | confirm; Android NNAPI/XNNPACK |
| TransRAC (code) | Apache-2.0 + **Anti-996** [V] | ⚠️ | dual clause → legal review; research-only for now |
| Transformer_Rehabilitation | MIT [V] | ✅ | retrain for MediaPipe joints |
| OpenCap (core) | Apache-2.0 [V] | ⚠️ | depends on OpenPose (⛔) → pipeline not commercial-clean |

## Datasets (train/validate)
| Dataset | License | Verdict |
|---|---|---|
| UI-PRMD | PDDL public domain [V] | ✅ (confirm PDDL terms) |
| KIMORE | [U not fetched] | ⚠️ verify |
| COCO keypoints | CC-BY-4.0 images [U page] | ⚠️ attribution; verify |
| RepCount | none stated + YouTube [V] | ⚠️ research-only |
| AMASS | non-commercial [V] | ⛔ (bans commercial training) |
| 3DPW | non-commercial [V] | ⛔ |
| Human3.6M | academic [U page] | ⛔/⚠️ |

## App stack (from APK + PoseFit, prior docs)
| Dependency | License | Verdict |
|---|---|---|
| React Native / Expo | MIT [I] | ✅ |
| react-native-vision-camera | MIT [V] | ✅ | **V5.2.5 (2026-11-25) is a BREAKING rewrite**: `useFrameProcessor`→`useFrameOutput`, built on **Nitro Modules** (needs react-native-vision-camera-worklets + react-native-worklets + nitro-modules/nitro-image), `frame.dispose()`, native plugins are now Nitro HybridObjects (not V4 registration). **No official MediaPipe V5 plugin; our V4-only `react-native-mediapipe-posedetection` will NOT work on V5 without a Nitro port.** PoseFit stays on V4 (unmaintained) until the pose binding supports V5 or we write a Nitro plugin. [V] |
| react-native-mediapipe-posedetection | (verify) [U] | ⚠️ confirm license |
| react-native-worklets-core, svg, reanimated | MIT [I] | ✅ |
| Apollo Client, SQLite, etc. | MIT/permissive [I] | ✅ |
| Stream Chat / video SDK (Daily/Twilio) | commercial SaaS | ⚠️ paid terms |

## Rules for the build
1. **No ⛔ component ships in production.** OpenPose, VideoPose3D, AMASS, 3DPW are out.
2. **⚠️ items need written confirmation** before adoption (model-weight cards, ML Kit TOS, TransRAC Anti-996, dataset terms, KIMORE).
3. Maintain a generated **SBOM** (e.g. CycloneDX) + `licenses:check` in CI (PoseFit pattern) to catch license drift.
4. **react-native-vision-camera V4→V5 migration** is a known debt (affects PoseFit/U12) [V].

This inventory feeds [24_PATENT_AND_LICENSING_RISKS.md](24_PATENT_AND_LICENSING_RISKS.md) (patents) and [37_CLINICIAN_REVIEW_REQUIREMENTS] / legal review.
