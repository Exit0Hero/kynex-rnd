"""Decode a video into <out>/00000.jpg ... and <out>/manifest.json [{k, t (ms, source-video time)}].
   python -I extract_frames.py <video> <out_dir> [max_dim=854]   (protocol v1 uses 640)
Identical to the decoder used for the 2026-12-06 logs (scratchpad extract.py)."""
import cv2, json, os, sys
src, out = sys.argv[1], sys.argv[2]; maxdim = int(sys.argv[3]) if len(sys.argv) > 3 else 854
os.makedirs(out, exist_ok=True); cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); man = []; k = 0
while True:
    ok, f = cap.read()
    if not ok: break
    h, w = f.shape[:2]; s = min(1.0, maxdim / max(h, w))
    if s < 1: f = cv2.resize(f, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{out}/{k:05d}.jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 92]); man.append({"k": k, "t": round(k * 1000 / fps, 1)}); k += 1
json.dump(man, open(f"{out}/manifest.json", "w")); print(out, k, "frames", f.shape)
