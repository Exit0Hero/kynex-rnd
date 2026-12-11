"""Run one pose model over the dev clips and save per-frame keypoints (posebench-kp-v1).
usage: python run_models.py <model> [--threads N]
models: mp_lite mp_full mp_heavy movenet_lightning movenet_thunder
        rtmpose_s_body7 rtmpose_m_body7 rtmpose_s_halpe26 rtmpose_m_halpe26 rtmo_s mp_full_web(log import)
"""
import sys, os, time, json, gzip, argparse
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__))
from common import clip_list, read_frames, save_out, W, H, MP_LOG_DIR

M = "D:/dev/posebench/models"
r4 = lambda a: [round(float(x), 4) for x in a]

def ort_session(path, threads):
    import onnxruntime as ort
    so = ort.SessionOptions(); so.intra_op_num_threads = threads; so.inter_op_num_threads = 1
    so.add_session_config_entry("session.intra_op.allow_spinning", "0")
    return ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])

# ---------------- MediaPipe (python tasks API, VIDEO running mode = tracking like the web app)
class MPRunner:
    layout = "mp33"
    def __init__(self, variant, threads):
        import mediapipe as mp
        from mediapipe.tasks.python import vision, BaseOptions
        self.mp = mp; self.vision = vision; self.BaseOptions = BaseOptions
        self.path = f"{M}/mp_{variant}/pose_landmarker_{variant}.task"
    def start_clip(self):
        v = self.vision
        opts = v.PoseLandmarkerOptions(base_options=self.BaseOptions(model_asset_path=self.path),
                                       running_mode=v.RunningMode.VIDEO, num_poses=1,
                                       min_pose_detection_confidence=0.5, min_pose_presence_confidence=0.5,
                                       min_tracking_confidence=0.5)
        self.lm = v.PoseLandmarker.create_from_options(opts)
    def end_clip(self): self.lm.close()
    def __call__(self, t, bgr):
        img = self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
        r = self.lm.detect_for_video(img, t)
        if not r.pose_landmarks: return None
        lm = r.pose_landmarks[0]; wl = r.pose_world_landmarks[0]
        return {"kp": [r4([p.x, p.y, p.visibility]) for p in lm],
                "z": r4([p.z for p in lm]), "pres": r4([p.presence for p in lm]),
                "w": [r4([p.x, p.y, p.z]) for p in wl]}

# ---------------- MoveNet single-pose with the official TF-tutorial cropping algorithm
class MoveNetRunner:
    layout = "coco17"
    def __init__(self, variant, threads):
        self.s = ort_session(f"{M}/movenet_{variant}/model.onnx", threads)
        self.size = 192 if variant == "lightning" else 256
    def start_clip(self): self.crop = None
    def end_clip(self): pass
    @staticmethod
    def init_crop(h, w):
        if w > h: return dict(y_min=(h/2 - w/2)/h, x_min=0.0, height=w/h, width=1.0)
        return dict(y_min=0.0, x_min=(w/2 - h/2)/w, height=1.0, width=h/w)
    def determine_crop(self, kp, h, w):
        # kp: 17x3 (y,x,score) normalised to image
        tgt = {i: (kp[i, 0]*h, kp[i, 1]*w) for i in range(17)}
        TH = 0.2
        torso_vis = (kp[11, 2] > TH or kp[12, 2] > TH) and (kp[5, 2] > TH or kp[6, 2] > TH)
        if not torso_vis: return self.init_crop(h, w)
        cy = (tgt[11][0] + tgt[12][0]) / 2; cx = (tgt[11][1] + tgt[12][1]) / 2
        mty = max(abs(cy - tgt[j][0]) for j in (5, 6, 11, 12)); mtx = max(abs(cx - tgt[j][1]) for j in (5, 6, 11, 12))
        mby = max([abs(cy - tgt[j][0]) for j in range(17) if kp[j, 2] > TH] or [0])
        mbx = max([abs(cx - tgt[j][1]) for j in range(17) if kp[j, 2] > TH] or [0])
        half = max(mtx*1.9, mty*1.9, mby*1.2, mbx*1.2)
        half = min(half, max(cx, w - cx, cy, h - cy))
        if half > max(w, h) / 2: return self.init_crop(h, w)
        L = half * 2
        return dict(y_min=(cy - half)/h, x_min=(cx - half)/w, height=L/h, width=L/w)
    def __call__(self, t, bgr):
        h, w = bgr.shape[:2]
        c = self.crop or self.init_crop(h, w)
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        S = self.size
        sx = S / (c["width"] * w); sy = S / (c["height"] * h)
        A = np.array([[sx, 0, -c["x_min"]*w*sx], [0, sy, -c["y_min"]*h*sy]], np.float32)
        inp = cv2.warpAffine(rgb, A, (S, S), flags=cv2.INTER_LINEAR, borderValue=0)
        out = self.s.run(None, {"input": inp[None].astype(np.int32)})[0][0, 0]  # 17x3 (y,x,s) in crop
        kp = out.copy()
        kp[:, 0] = c["y_min"] + c["height"] * out[:, 0]
        kp[:, 1] = c["x_min"] + c["width"] * out[:, 1]
        self.crop = self.determine_crop(kp, h, w)
        # MoveNet always returns 17 points; "person present" is judged later from scores
        return {"kp": [r4([p[1], p[0], p[2]]) for p in kp]}

# ---------------- RTMPose top-down: RTMDet-nano person detector every frame (fallback: previous box)
class RTMPoseRunner:
    def __init__(self, name, threads):
        from rtmlib import RTMPose, RTMDet
        self.layout = "halpe26" if "halpe" in name else "coco17"
        self.det = RTMDet(f"{M}/rtmdet_nano_person/end2end.onnx", model_input_size=(320, 320), score_thr=0.5)
        self.det.session = ort_session(f"{M}/rtmdet_nano_person/end2end.onnx", threads)
        self.pose = RTMPose(f"{M}/{name}/end2end.onnx", model_input_size=(192, 256))
        self.pose.session = ort_session(f"{M}/{name}/end2end.onnx", threads)
    def start_clip(self): self.prev = None
    def end_clip(self): pass
    def __call__(self, t, bgr):
        t0 = time.perf_counter()
        boxes = self.det(bgr)
        det_ms = (time.perf_counter() - t0) * 1000
        box = None
        if len(boxes):
            b = np.asarray(boxes)[:, :4]
            box = b[np.argmax((b[:, 2]-b[:, 0])*(b[:, 3]-b[:, 1]))]
        elif self.prev is not None:
            box = self.prev
        if box is None: return {"kp": None, "det_ms": round(det_ms, 2)}
        self.prev = box
        k, s = self.pose(bgr, [box.tolist()])
        k, s = k[0], s[0]
        return {"kp": [r4([p[0]/W, p[1]/H, sc]) for p, sc in zip(k, s)],
                "box": r4([box[0]/W, box[1]/H, box[2]/W, box[3]/H]), "det_ms": round(det_ms, 2),
                "box_from_prev": bool(len(boxes) == 0)}

# ---------------- RTMO-s one-stage
class RTMORunner:
    layout = "coco17"
    def __init__(self, name, threads):
        from rtmlib import RTMO
        self.m = RTMO(f"{M}/rtmo_s/end2end.onnx", model_input_size=(640, 640), score_thr=0.3)
        self.m.session = ort_session(f"{M}/rtmo_s/end2end.onnx", threads)
    def start_clip(self): pass
    def end_clip(self): pass
    def __call__(self, t, bgr):
        k, s = self.m(bgr)
        if k is None or len(k) == 0: return None
        k = np.asarray(k); s = np.asarray(s)
        if k.ndim == 2: k = k[None]; s = s[None]
        area = [(p[:, 0].max()-p[:, 0].min())*(p[:, 1].max()-p[:, 1].min()) for p in k]
        i = int(np.argmax(area))
        return {"kp": [r4([p[0]/W, p[1]/H, sc]) for p, sc in zip(k[i], s[i])], "n_persons": int(len(k))}

def import_mp_web_log():
    """Browser MediaPipe Full (tasks-vision JS) logs -> posebench format (no video access)."""
    for c in clip_list():
        d = json.load(gzip.open(f"{MP_LOG_DIR}/{c['name']}_full.json.gz"))
        frames = []
        for f in d["frames"]:
            if not f.get("poses"):
                frames.append({"i": len(frames), "t": f["t"], "kp": None}); continue
            p = f["poses"][0]
            frames.append({"i": len(frames), "t": f["t"], "kp": [r4([q[0], q[1], q[3]]) for q in p["i"]],
                           "z": r4([q[2] for q in p["i"]]), "w": [r4(q[:3]) for q in p["w"]]})
        save_out("mp_full_web", c["name"], "mp33", frames,
                 {"source": "browser tasks-vision log", "log_inference_ms_mean": d["meta"].get("inference_ms_mean")})
        print(c["name"], len(frames))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("model"); ap.add_argument("--threads", type=int, default=4); ap.add_argument("--tag", default=""); ap.add_argument("--clips", default="", help="comma list of clip names (default all)")
    a = ap.parse_args()
    if a.model == "mp_full_web": return import_mp_web_log()
    if a.model.startswith("mp_"): R = MPRunner(a.model[3:], a.threads)
    elif a.model.startswith("movenet_"): R = MoveNetRunner(a.model[8:], a.threads)
    elif a.model.startswith("rtmpose"): R = RTMPoseRunner(a.model, a.threads)
    elif a.model == "rtmo_s": R = RTMORunner(a.model, a.threads)
    else: raise SystemExit("unknown model")
    for c in clip_list():
        if a.clips and c["name"] not in a.clips.split(","): continue
        R.start_clip(); frames = []; tms = []
        for fi, t, bgr in read_frames(c["path"]):
            t0 = time.perf_counter(); r = R(t, bgr); ms = (time.perf_counter() - t0) * 1000
            r = r or {"kp": None}
            r = {"i": fi, "t": t, **r, "ms": round(ms, 2)}; frames.append(r); tms.append(ms)
        R.end_clip()
        save_out(a.model + a.tag, c["name"], R.layout, frames, {"threads": a.threads})
        print(a.model, c["name"], len(frames), "frames", f"{np.median(tms):.1f} ms/frame median", flush=True)

if __name__ == "__main__":
    main()
