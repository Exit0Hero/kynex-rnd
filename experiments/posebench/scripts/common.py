"""posebench common: clip list (with sealed-subject guard), joint maps, frame reader."""
import os, re, sys, gzip, json
import numpy as np

VIDEO_DIR = "D:/dev/scratch-p2/mendeley/videos"
OUT_DIR = "D:/dev/posebench/out"
MP_LOG_DIR = "c:/Users/lenovo/OneDrive/Desktop/hinge investigation/experiments/regression/data/mendeley_squat"
W, H = 360, 640  # every frame is resized to this (matches the kynex-replay MediaPipe logs)

SEALED = {"009", "015", "023", "024", "026"}
ALLOWED = {f"{i:03d}" for i in list(range(1, 9)) + list(range(10, 15)) + list(range(16, 23))}

# Fixed dev subset: 6 subjects x 3 views, chosen so every clip also has a browser MediaPipe-Full log.
DEV = [("010", "good"), ("013", "good"), ("014", "good"), ("018", "good"), ("019", "bad"), ("021", "bad")]
VIEWS = ["front", "diagonal", "side"]

def clip_list():
    out = []
    for s, f in DEV:
        assert s in ALLOWED and s not in SEALED, s  # guard BEFORE any file access
        for v in VIEWS:
            out.append(dict(subj=s, form=f, view=v, name=f"sq_{s}_{f}_{v}",
                            path=f"{VIDEO_DIR}/subject_{s}_squat_{f}_{v}.mp4"))
    return out

ACCESS_LOG = "D:/dev/posebench/access_log.txt"

def guard(path):
    """Abort (non-zero exit) on any path of a sealed subject or held-out side-bend file."""
    p = path.replace("\\", "/")
    m = re.search(r"subject_(\d{3})_", p)
    if (m is None or m.group(1) not in ALLOWED or m.group(1) in SEALED or "side_bend" in p
            or re.search(r"devin/00[5-8]_side", p)):
        sys.stderr.write("REFUSED sealed/unlisted path: " + p + "\n"); sys.exit(3)
    import datetime
    with open(ACCESS_LOG, "a") as fh:
        fh.write(f"{datetime.datetime.now().isoformat(timespec='seconds')}\tpid{os.getpid()}\t{p}\n")

def read_frames(path):
    """Yield (frame_index, t_ms, bgr 360x640). Source clips are 15 fps already: every frame is used.
    Same decoder (OpenCV FFmpeg), same INTER_AREA resize to 360x640, BGR; each model does its own documented preprocessing."""
    import cv2
    guard(path)
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 15.0
    i = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if fr.shape[1] != W or fr.shape[0] != H:
            fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
        yield i, int(round(i * 1000.0 / fps)), fr
        i += 1
    cap.release()

# ---- keypoint layouts -> canonical joints used by metrics
COCO17 = ["nose","l_eye","r_eye","l_ear","r_ear","l_shoulder","r_shoulder","l_elbow","r_elbow",
          "l_wrist","r_wrist","l_hip","r_hip","l_knee","r_knee","l_ankle","r_ankle"]
HALPE26 = COCO17 + ["head","neck","hip","l_big_toe","r_big_toe","l_small_toe","r_small_toe","l_heel","r_heel"]
MP33 = ["nose","l_eye_inner","l_eye","l_eye_outer","r_eye_inner","r_eye","r_eye_outer","l_ear","r_ear",
        "mouth_l","mouth_r","l_shoulder","r_shoulder","l_elbow","r_elbow","l_wrist","r_wrist",
        "l_pinky","r_pinky","l_index","r_index","l_thumb","r_thumb","l_hip","r_hip","l_knee","r_knee",
        "l_ankle","r_ankle","l_heel","r_heel","l_foot_index","r_foot_index"]
LAYOUTS = {"coco17": COCO17, "halpe26": HALPE26, "mp33": MP33}

def save_out(model, clip, layout, frames, extra=None):
    d = os.path.join(OUT_DIR, model); os.makedirs(d, exist_ok=True)
    doc = {"format": "posebench-kp-v1", "model": model, "clip": clip, "width": W, "height": H,
           "fps": 15, "layout": layout, "kp_names": LAYOUTS[layout], "frames": frames}
    if extra: doc.update(extra)
    with open(os.path.join(d, clip + ".json"), "w") as fh:
        json.dump(doc, fh, separators=(",", ":"))

def load_out(model, clip):
    with open(os.path.join(OUT_DIR, model, clip + ".json")) as fh:
        return json.load(fh)
