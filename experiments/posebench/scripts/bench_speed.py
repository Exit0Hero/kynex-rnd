"""Isolated speed benchmark (run with nothing else on the CPU). Desktop CPU numbers are RELATIVE only.
ORT models at native input size, intra-op threads 1 and 4; MediaPipe python tasks (VIDEO mode, XNNPACK, its own threading)
on real frames of one dev clip. Reports median / p95 ms over N runs after warm-up, model file size, peak RSS delta."""
import sys, os, time, json, ctypes
import numpy as np, onnxruntime as ort, cv2
sys.path.insert(0, os.path.dirname(__file__))
from common import clip_list, read_frames
M = "D:/dev/posebench/models"

def rss_mb():
    class PMC(ctypes.Structure):
        _fields_ = [("cb", ctypes.c_ulong), ("PageFaultCount", ctypes.c_ulong), ("PeakWorkingSetSize", ctypes.c_size_t),
                    ("WorkingSetSize", ctypes.c_size_t)] + [(f"f{i}", ctypes.c_size_t) for i in range(6)]
    c = PMC(); c.cb = ctypes.sizeof(PMC)
    ctypes.windll.psapi.GetProcessMemoryInfo(ctypes.windll.kernel32.GetCurrentProcess(), ctypes.byref(c), c.cb)
    return c.WorkingSetSize / 2**20, c.PeakWorkingSetSize / 2**20

ORT_MODELS = {
    "movenet_lightning": ("movenet_lightning/model.onnx", lambda: np.random.randint(0, 255, (1, 192, 192, 3)).astype(np.int32)),
    "movenet_thunder": ("movenet_thunder/model.onnx", lambda: np.random.randint(0, 255, (1, 256, 256, 3)).astype(np.int32)),
    "rtmdet_nano_person": ("rtmdet_nano_person/end2end.onnx", lambda: np.random.randn(1, 3, 320, 320).astype(np.float32)),
    "yolox_tiny_humanart": ("yolox_tiny_humanart/end2end.onnx", lambda: np.random.randn(1, 3, 416, 416).astype(np.float32)),
    "rtmpose_s_body7": ("rtmpose_s_body7/end2end.onnx", lambda: np.random.randn(1, 3, 256, 192).astype(np.float32)),
    "rtmpose_m_body7": ("rtmpose_m_body7/end2end.onnx", lambda: np.random.randn(1, 3, 256, 192).astype(np.float32)),
    "rtmpose_s_halpe26": ("rtmpose_s_halpe26/end2end.onnx", lambda: np.random.randn(1, 3, 256, 192).astype(np.float32)),
    "rtmpose_m_halpe26": ("rtmpose_m_halpe26/end2end.onnx", lambda: np.random.randn(1, 3, 256, 192).astype(np.float32)),
    "rtmo_s": ("rtmo_s/end2end.onnx", lambda: np.random.randn(1, 3, 640, 640).astype(np.float32)),
}

def bench_ort(name, threads, n=100, warm=10):
    path, mk = ORT_MODELS[name]; so = ort.SessionOptions(); so.intra_op_num_threads = threads; so.inter_op_num_threads = 1
    r0 = rss_mb()[0]
    s = ort.InferenceSession(f"{M}/{path}", so, providers=["CPUExecutionProvider"]); x = mk(); iname = s.get_inputs()[0].name
    for _ in range(warm): s.run(None, {iname: x})
    t = []
    for _ in range(n):
        t0 = time.perf_counter(); s.run(None, {iname: x}); t.append((time.perf_counter() - t0) * 1000)
    rss = rss_mb()[0] - r0; del s
    return dict(model=name, threads=threads, ms_med=float(np.median(t)), ms_p95=float(np.percentile(t, 95)),
                size_mb=os.path.getsize(f"{M}/{path}") / 2**20, rss_delta_mb=rss)

def bench_mp(variant, n=150):
    import mediapipe as mp
    from mediapipe.tasks.python import vision, BaseOptions
    clip = clip_list()[2]  # sq_010_good_side
    frames = [ (t, cv2.cvtColor(b, cv2.COLOR_BGR2RGB)) for i, t, b in read_frames(clip["path"]) ][:n + 10]
    path = f"{M}/mp_{variant}/pose_landmarker_{variant}.task"; r0 = rss_mb()[0]
    lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=path), running_mode=vision.RunningMode.VIDEO, num_poses=1))
    t = []
    for k, (ts, rgb) in enumerate(frames):
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        t0 = time.perf_counter(); lm.detect_for_video(img, ts); dt = (time.perf_counter() - t0) * 1000
        if k >= 10: t.append(dt)
    rss = rss_mb()[0] - r0; lm.close()
    return dict(model=f"mp_{variant}", threads="mp-default", ms_med=float(np.median(t)), ms_p95=float(np.percentile(t, 95)),
                size_mb=os.path.getsize(path) / 2**20, rss_delta_mb=rss,
                note="full pipeline incl. detector-on-demand + tracking, 360x640 frames")

if __name__ == "__main__":
    res = []
    for v in ("lite", "full", "heavy"):
        res.append(bench_mp(v)); print(res[-1], flush=True)
    for name in ORT_MODELS:
        for th in (1, 4):
            res.append(bench_ort(name, th)); print(res[-1], flush=True)
    res.append({"peak_working_set_mb_process": rss_mb()[1]})
    os.makedirs("D:/dev/posebench/results", exist_ok=True)
    json.dump(res, open("D:/dev/posebench/results/speed.json", "w"), indent=1)
