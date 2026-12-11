"""Write MANIFEST_PROPOSED.json for the promotion re-run (to be reviewed and frozen by the coordinator/QA before any run)."""
import json, hashlib, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import SEALED, ALLOWED, COCO17, HALPE26, MP33
stills = json.load(open("D:/dev/posebench/stills.json"))
COMMON = ["l_shoulder","r_shoulder","l_elbow","r_elbow","l_wrist","r_wrist","l_hip","r_hip","l_knee","r_knee","l_ankle","r_ankle"]
man = {
 "format": "posebench-manifest-proposed-v1", "status": "PROPOSED (not frozen). Day-1 run was exploratory; these clips/windows were selected before model outputs were seen, but the formulas below were written after the day-1 run.",
 "data_rules": {"sealed_subjects_never_opened": sorted(SEALED), "side_bend_heldout_never_opened": ["005","006","007","008", "D:/dev/scratch-p2/devin/005_side.y4m", "007_side.y4m", "008_side.y4m"],
                "allow_list_subjects": sorted(ALLOWED), "harness_refuses_paths": "scripts/common.py guard(): exit code 3 on any non-allow-listed subject, side_bend, devin/00[5-8]_side",
                "access_log": "D:/dev/posebench/access_log.txt"},
 "input_policy": {"decoder": "OpenCV 5.1 FFmpeg backend, cv2.VideoCapture, BGR", "resize": "cv2.INTER_AREA to 360x640 (WxH) for every clip (matches kynex-replay logs)",
                  "frame_indices": "every decoded frame 0..n_frames-1 (source is 15 fps); no per-model dropping; frames with no pose count as misses",
                  "per_model_preprocessing": {"mediapipe": "tasks python PoseLandmarker VIDEO mode, num_poses=1, det/presence/tracking conf 0.5, SRGB from BGR->RGB",
                                              "movenet": "official TF-tutorial crop algorithm (init square pad, then torso/body crop from previous frame), int32 RGB NHWC",
                                              "rtmpose": "RTMDet-nano person detector (320x320, score>=0.5) every frame, largest box, fallback to previous box; rtmlib affine crop 1.25x padding 192x256",
                                              "rtmo": "rtmlib RTMO 640x640 letterbox, score_thr 0.3, NMS 0.45, largest person by keypoint extent"}},
 "landmark_mapping_common12": {"names": COMMON, "coco17_idx": [COCO17.index(n) for n in COMMON], "halpe26_idx": [HALPE26.index(n) for n in COMMON], "mp33_idx": [MP33.index(n) for n in COMMON]},
 "keypoint_thresholds": {"mediapipe_visibility": 0.5, "movenet_score": 0.3, "rtmpose_simcc_score": 0.3, "rtmo_score": 0.3},
 "reference_model": "mp_full (MediaPipe Pose Landmarker Full float16, run through this same harness, same frames)",
 "primary_metric": {"name": "jitter_still_med",
   "formula": "For each clip c, still windows w (from this manifest), frames t inside w with t-1,t+1 inside w, joints j in common12: a = ||p[t+1]-2p[t]+p[t-1]|| in pixels (360x640 frame); J_c = 1000 * median_{w,t,j}(a) / (sqrt(6) * L_c); L_c = median over all frames of the REFERENCE model's ||mid-shoulder - mid-ankle|| in pixels (fixed per clip, same for all models). Lower is better. sqrt(6) converts to per-frame white-noise sigma. Missing triplets ignored in the median; still-window miss frames reported separately.",
   "aggregation": "subject mean over that subject's clips; overall and per view group = mean over subjects; 95% CI = bootstrap over subjects (10000 resamples, seed 0) of candidate-minus-reference difference"},
 "secondary_metrics_noninferiority": {
   "avail_lower6": "fraction of ALL frames with a pose AND all six hip/knee/ankle scores >= model threshold; margin: not >1 percentage point lower than reference in any view group",
   "jitter_still_med per view group": "margin: not >10% higher than reference",
   "bone_cv_still": "median over still windows and 8 bones (upper arm, forearm, thigh, shank, L/R) of std/mean of 2D bone length; margin: not >10% higher",
   "lr_swaps": "count of frames (knees and ankles) where cross-assignment distance < 0.5x identity distance and L/R separation > 0.05 L_c; margin: not higher than reference"},
 "descriptive_only_metrics": ["knee 2D interior angle at standing (median of most-extended 10% frames, near leg chosen by reference visibility)", "knee range p95-p5", "knee-angle noise median|second diff|/sqrt(6)", "cross-view knee range difference (unsynchronised separate performances: proxy only)", "far-leg confidence and jitter (side view)", "speed: desktop CPU ORT ms median/p95 at 1 and 4 threads (relative only)"],
 "repeatability": "each model run twice (out/<model> and out/<model>_rep2); report max abs keypoint difference",
 "clips": stills,
}
json.dump(man, open("D:/dev/posebench/MANIFEST_PROPOSED.json", "w"), indent=1)
print("sha256 of manifest:", hashlib.sha256(open("D:/dev/posebench/MANIFEST_PROPOSED.json","rb").read()).hexdigest())
