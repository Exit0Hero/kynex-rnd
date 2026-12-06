"""Phase 2 (CAMERA_ROADMAP.md) test input: a dev-split recording rebuilt into a Y4M fake camera whose intervals are
labelled by construction, not by viewing. 15 fps, 360x640.
    python -I make_input.py <clip.mp4> <out.y4m>
Segments (seconds of input video):
  S  0.0-10.0   first frame repeated: stationary by construction
  M 10.0-25.0   clip 0.0-15.0 s (movement)
  C 25.0-30.0   clip 15.0-20.0 s shifted down by 45% of the height: lower body out of frame by construction
  R 30.0-35.0   clip 20.0-25.0 s (restored)
  B 35.0-39.0   uniform grey: nobody in view by construction
  R2 39.0-end   clip 25.0 s-end (restored)
"""
import json, sys
import cv2, numpy as np

W, H, FPS = 360, 640, 15
SHIFT = 0.45

def main(src, out):
    cap = cv2.VideoCapture(src)
    assert abs(cap.get(cv2.CAP_PROP_FPS) - FPS) < 0.01, "expects a 15 fps clip"
    frames = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
    grey = np.full((H, W, 3), 128, np.uint8)
    def shifted(f):
        g = grey.copy(); d = int(H * SHIFT); g[d:] = f[: H - d]; return g
    seq, segs = [], []
    def add(name, fs):
        segs.append({"name": name, "start_s": len(seq) / FPS, "end_s": (len(seq) + len(fs)) / FPS}); seq.extend(fs)
    add("S", [frames[0]] * (10 * FPS))
    add("M", frames[0:15 * FPS])
    add("C", [shifted(f) for f in frames[15 * FPS:20 * FPS]])
    add("R", frames[20 * FPS:25 * FPS])
    add("B", [grey] * (4 * FPS))
    add("R2", frames[25 * FPS:])
    with open(out, "wb") as o:
        o.write(f"YUV4MPEG2 W{W} H{H} F{FPS}:1 Ip A1:1 C420jpeg\n".encode())
        for f in seq:
            o.write(b"FRAME\n"); o.write(cv2.cvtColor(f, cv2.COLOR_BGR2YUV_I420).tobytes())
    print(json.dumps({"frames": len(seq), "duration_s": len(seq) / FPS, "segments": segs}))

if __name__ == "__main__":
    main(*sys.argv[1:3])
