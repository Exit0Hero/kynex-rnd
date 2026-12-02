# 93 — Model Selection & Licensing Report (Final Deliverable 2 · X8)

**2026-12-02.** Commercial-licensing decision for the pose engine. **Licensing is a product-blocking risk, not a detail** (85). Decision is provisional on a per-weight provenance review (open action).

## Licensing matrix (commercial, sellable, cross-platform product)
| Model | Code license | Model-weight license | Cross-platform | Verdict |
|---|---|---|---|---|
| **RTMPose / MMPose** | Apache-2.0 | **Apache-2.0 incl. weights** (verify per-weight) | Yes (ncnn/MNN/TFLite) | **PRIMARY candidate** |
| MoveNet | Apache-2.0 | Apache-2.0 | Yes (TFLite) | **Clean fallback** (2D, 17 kpts) |
| MediaPipe/BlazePose | Apache-2.0 (code) | **UNRESOLVED for proprietary redistribution** — Google model-bundle terms | Yes | **Conditional** — only if Google terms cleared in writing |
| ML Kit | — | Proprietary ToS (embed Google SDK) | Yes | usable but **not "independent"** |
| Apple Vision 3D | — | Proprietary, OS-bound | **iOS-only** | optional **higher-accuracy iOS path** (LiDAR) |
| YOLOv8-pose | AGPL-3.0 | — | — | **EXCLUDED** (copyleft; or paid) |
| YOLO-NAS-Pose | Apache (code) | **non-commercial weights** | — | **EXCLUDED** |

## Decision (provisional)
1. **Primary engine: RTMPose/MMPose** — highest open 2D AP (72–76%), **Apache-2.0 including weights**, cross-platform, self-controlled (true "independent engine"). 2D-first; 3D via an added lifting stage only if needed.
2. **Fallback: MoveNet** (Apache-2.0) if RTMPose deployment cost is too high early.
3. **Optional iOS accuracy tier: Apple Vision 3D + LiDAR** — accept the **iOS-only + platform-lock-in trade-off** *only* for a premium accuracy path, never as the cross-platform base (auditor risk, 91).
4. **Do NOT ship MediaPipe model bundles** in the commercial product until Google's model-asset terms are cleared in writing; MediaPipe stays a dev/reference option.
5. **Excluded:** YOLO variants (licensing).

## Open actions (X8 — required before committing)
- **Per-weight provenance review:** RTMPose/MMPose pretrained weights can be trained on datasets with their own (sometimes non-commercial) licenses — audit each chosen checkpoint's dataset + backbone license. (Auditor-flagged, 91.)
- **MediaPipe model-bundle terms:** written clarification from Google if we want it as more than a dev tool.
- Record all license confirmations in a rights register (mirrors the content rights register, 78).

## Risk
R-LIC1: a chosen RTMPose checkpoint's training dataset carries a non-commercial license → mitigate by selecting commercially-clean checkpoints or training our own on licensed data. R-LIC2: reliance on Apple Vision fragments the product → keep RTMPose as the cross-platform floor.
