# CV Test Bench — Model Compatibility & Licensing (verify-before-test)

**2026-12-03.** Per directive: compatibility, preprocessing, output decoding and **commercial licensing** verified before any testing. All three candidate models are commercially usable (matches deliverable 93's selection). This is engineering verification, not a legal opinion — formal FTO is a separate gate (HI-6 / G6).

| Model | License | Landmarks | Coords | Preprocessing | Output decoding | Status in app |
|---|---|---|---|---|---|---|
| **MediaPipe Pose Landmarker** (BlazePose GHUM) | **Apache-2.0** (library `@mediapipe/tasks-vision` + the `pose_landmarker` task model) | 33 | normalized 0–1 (×frame = px) + 3D world (m) | internal (resize/normalize in WASM) | `result.landmarks[0][i].{x,y,z,visibility}` → mapped via BLAZE index table | **integrated** |
| **MoveNet** SinglePose Lightning / Thunder | **Apache-2.0** (model + `@tensorflow-models/pose-detection`) | 17 (COCO) | pixel coords + per-keypoint `score` | internal (tfjs crop/resize to 192/256) | `poses[0].keypoints[i].{x,y,score}` → mapped via COCO index table | **integrated** (2 variants) |
| **RTMPose / MMPose** | **Apache-2.0 incl. weights** (preferred base, 93) | 17/26/133 | model-specific (SimCC/heatmap decode) | ONNX: letterbox + normalize; needs explicit mean/std | requires `onnxruntime-web` + a model-specific `decode()` (SimCC argmax or heatmap peak) | **not yet** — planned 3rd backend; refuses to guess decode |

## Compatibility verified
- **Runtime:** runs in a modern mobile browser (Android Chrome / iOS Safari) over **HTTPS** (secure context required for `getUserMedia`). WebGL backend for MoveNet; WASM (+optional GPU delegate) for MediaPipe.
- **Inputs:** live camera (`facingMode` front/back) and uploaded video file — the uploaded-video path is the repeatable-accuracy path; live camera is for FPS/latency/interruption on the real phone.
- **CDN:** scripts pinned to exact versions on jsDelivr; model weights fetched from the vendors' CDNs at first load (needs internet). First load is a few seconds.

## Decoding correctness
- Canonical joint names (`hip/knee/ankle/shoulder/elbow/wrist`, L/R) map to each model's native indices via `BLAZE`/`COCO` tables in `index.html`. Joint angle = vertex-centred vector angle (identical math to `experiments/x1_cv/analysis.py`), so a measured angle is comparable across models and against the X1 harness.
- Rep counting = the same hysteresis FSM as `analysis.py`. ROM = max−min over the recorded series. Hold = frames in the target band ÷ mean FPS (approximate; exact with a known clip FPS).

## RTMPose integration plan (next backend)
Add `onnxruntime-web`, load a licensed RTMPose ONNX export, implement SimCC decode (x/y 1-D heatmap argmax → coords), map to the same canonical names. Kept out until the decode is wired correctly — a guessed post-processor produces wrong coordinates, which would be worse than no model.

## Honest boundary
This verifies the models **run and decode correctly**. It says nothing about their **accuracy on real movement** — that is measured only against a goniometer/mocap reference (PROTOCOL.md, gate G1). Do not claim clinical accuracy from this tool.
