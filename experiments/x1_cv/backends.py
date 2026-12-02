"""
X1 — Pose-backend adapters (model-agnostic).

Each backend maps a video FRAME (BGR ndarray) to a dict of canonical joint
coordinates, so the SAME analysis pipeline (analysis.py) can score any model. Real
model backends import their heavy deps LAZILY and fail with a clear message when the
dependency or the model weight file is absent — nothing is faked. The SyntheticBackend
generates landmarks from a known joint-angle script and is used only for the end-to-end
pipeline self-test (SIMULATED tier — never a source of device/model accuracy).

Canonical joints we score (minimum set for the rehab movements in scope):
  hip, knee, ankle, shoulder, elbow, wrist  (left/right via _L/_R suffix)
A movement's angle is a triplet, e.g. knee flexion = (hip, knee, ankle).
"""
from __future__ import annotations
import numpy as np

CANONICAL = ["hip_L", "knee_L", "ankle_L", "shoulder_L", "elbow_L", "wrist_L",
             "hip_R", "knee_R", "ankle_R", "shoulder_R", "elbow_R", "wrist_R"]

# How each model's native landmark indices map onto our canonical names.
# COCO-17 (MoveNet / RTMPose-coco): indices per the COCO keypoint spec.
COCO17 = {"shoulder_L": 5, "shoulder_R": 6, "elbow_L": 7, "elbow_R": 8,
          "wrist_L": 9, "wrist_R": 10, "hip_L": 11, "hip_R": 12,
          "knee_L": 13, "knee_R": 14, "ankle_L": 15, "ankle_R": 16}
# BlazePose-33 (MediaPipe): indices per the BlazePose spec.
BLAZE33 = {"shoulder_L": 11, "shoulder_R": 12, "elbow_L": 13, "elbow_R": 14,
           "wrist_L": 15, "wrist_R": 16, "hip_L": 23, "hip_R": 24,
           "knee_L": 25, "knee_R": 26, "ankle_L": 27, "ankle_R": 28}


class PoseBackend:
    name = "abstract"
    def available(self) -> tuple[bool, str]:
        """(ready, reason). ready=False means a dep/weight is missing — never fake it."""
        raise NotImplementedError
    def infer(self, frame) -> dict | None:
        """Return {canonical_name: (x, y[, z]), '_conf': {name: p}} or None if no person."""
        raise NotImplementedError


class MediaPipeBackend(PoseBackend):
    name = "mediapipe_blazepose"
    def __init__(self, model_complexity=1):
        self.model_complexity = model_complexity
        self._mp = None
    def available(self):
        try:
            import mediapipe  # noqa: F401
            return True, "mediapipe importable"
        except Exception as e:
            return False, f"mediapipe not installed ({e.__class__.__name__}); pip install mediapipe"
    def _ensure(self):
        if self._mp is None:
            import mediapipe as mp
            self._mp = mp.solutions.pose.Pose(model_complexity=self.model_complexity,
                                              enable_segmentation=False)
    def infer(self, frame):
        import cv2
        self._ensure()
        res = self._mp.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        if not res.pose_landmarks:
            return None
        lms = res.pose_landmarks.landmark
        out, conf = {}, {}
        for name, idx in BLAZE33.items():
            lm = lms[idx]
            out[name] = (lm.x, lm.y, lm.z)       # normalized; BlazePose gives pseudo-3D z
            conf[name] = getattr(lm, "visibility", float("nan"))
        out["_conf"] = conf
        return out


class OnnxCocoBackend(PoseBackend):
    """Generic ONNX top-down/bottom-up COCO-17 backend (MoveNet or RTMPose exported to
    ONNX). Requires onnxruntime (present) AND a model weight file (supplied by the user).
    The pre/post-processing differs per export, so `decode` must be set for the specific
    model; this class refuses to guess rather than produce wrong coordinates."""
    def __init__(self, model_path, name="onnx_coco17", input_size=(256, 192), decode=None):
        self.model_path = model_path
        self.name = name
        self.input_size = input_size
        self.decode = decode           # callable(raw_outputs, frame_shape) -> {idx:(x,y,conf)}
        self._sess = None
    def available(self):
        import os
        try:
            import onnxruntime  # noqa: F401
        except Exception as e:
            return False, f"onnxruntime missing ({e})"
        if not self.model_path or not os.path.exists(self.model_path):
            return False, f"model weight not found at {self.model_path!r} — download the licensed export first"
        if self.decode is None:
            return False, "no decode() wired for this export — set the model-specific post-processor"
        return True, "onnx session + weights + decode ready"
    def _ensure(self):
        if self._sess is None:
            import onnxruntime as ort
            self._sess = ort.InferenceSession(self.model_path,
                                              providers=["CPUExecutionProvider"])
    def infer(self, frame):
        import cv2
        self._ensure()
        h, w = frame.shape[:2]
        inp = cv2.resize(frame, self.input_size[::-1]).astype(np.float32)
        inp = inp.transpose(2, 0, 1)[None] / 255.0
        raw = self._sess.run(None, {self._sess.get_inputs()[0].name: inp})
        decoded = self.decode(raw, (h, w))      # {coco_idx: (x,y,conf)}
        out, conf = {}, {}
        for name, idx in COCO17.items():
            if idx in decoded:
                x, y, c = decoded[idx]
                out[name] = (x, y)
                conf[name] = c
        out["_conf"] = conf
        return out if len(out) > 1 else None


class SyntheticBackend(PoseBackend):
    """Generates 2D landmarks from a scripted joint-angle trajectory so the FULL pipeline
    (frame -> landmarks -> analysis) can be exercised end-to-end WITHOUT a camera. This is
    the SIMULATED tier only: it proves the plumbing, never device/model accuracy.

    Given a target knee angle (deg), it places hip/knee/ankle so analysis.joint_angle
    recovers exactly that angle; optional `noise_deg` injects Gaussian landmark error to
    study the pipeline's error-propagation (uses stdlib random — np.random is policy-blocked).
    """
    name = "synthetic"
    def __init__(self, angle_script, joint=("hip_L", "knee_L", "ankle_L"),
                 noise_deg=0.0, seed=0):
        import random
        self.angles = list(angle_script)
        self.joint = joint
        self.noise_deg = noise_deg
        self.rng = random.Random(seed)
        self._i = 0
    def available(self):
        return True, "synthetic (no deps)"
    def _frame_for_angle(self, theta_deg):
        import math
        # knee at origin; thigh straight up; shank at angle theta from the thigh.
        a = math.radians(theta_deg + self.rng.gauss(0, self.noise_deg) if self.noise_deg else theta_deg)
        knee = (0.0, 0.0)
        hip = (0.0, 1.0)                                   # straight up
        ankle = (math.sin(a), math.cos(a))                 # theta between thigh and shank
        j = self.joint
        return {j[0]: hip, j[1]: knee, j[2]: ankle, "_conf": {j[0]: 1, j[1]: 1, j[2]: 1}}
    def infer(self, frame=None):
        if self._i >= len(self.angles):
            return None
        fr = self._frame_for_angle(self.angles[self._i])
        self._i += 1
        return fr


def get_backend(name, **kw) -> PoseBackend:
    return {"mediapipe": MediaPipeBackend, "onnx_coco": OnnxCocoBackend,
            "synthetic": SyntheticBackend}[name](**kw)
