#!/usr/bin/env python3
"""
X1 — RECORDED-VIDEO tier runner. Scores a pose backend on a controlled clip and writes
RAW per-frame data + a summary. Device-timing metrics (FPS/battery) are NOT produced here
(use the physical-device tier). No accuracy number is emitted unless a reference (truth)
is supplied — missing reference => accuracy fields stay null, never guessed.

Usage (when a clip + licensed model weights exist):
  python run_video.py --video clips/knee_sagittal_sub01.mp4 \
      --backend mediapipe --joint hip_L knee_L ankle_L --fps 30 \
      --flex-enter 100 --ext-exit 160 \
      --truth-rom 95.0 --truth-reps 10 \
      --condition "sagittal,3m,bright,full_body" --out results/recorded

Outputs: <out>/<clip>__<backend>.raw.csv  and  .summary.json  (tier=recorded).
"""
import argparse, csv, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analysis, backends


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--backend", required=True)
    ap.add_argument("--model-path", default=None)
    ap.add_argument("--joint", nargs=3, required=True, metavar=("A", "B", "C"))
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--flex-enter", type=float, default=100.0)
    ap.add_argument("--ext-exit", type=float, default=160.0)
    ap.add_argument("--hold-target", type=float, default=None)
    ap.add_argument("--hold-tol", type=float, default=5.0)
    ap.add_argument("--truth-rom", type=float, default=None)
    ap.add_argument("--truth-reps", type=int, default=None)
    ap.add_argument("--truth-angle-csv", default=None,
                    help="optional per-frame goniometer/mocap angle (one value per line) for MAE/bias/LoA/ICC")
    ap.add_argument("--condition", default="unspecified",
                    help="e.g. 'sagittal,3m,bright,full_body' — camera geom, distance, lighting, visibility")
    ap.add_argument("--out", default="results/recorded")
    args = ap.parse_args()

    import cv2
    be = backends.get_backend({"mediapipe": "mediapipe", "onnx_coco": "onnx_coco",
                               "synthetic": "synthetic"}[args.backend],
                              **({"model_path": args.model_path} if args.backend == "onnx_coco" else {}))
    ready, why = be.available()
    if not ready:
        print(f"BACKEND NOT READY: {why}", file=sys.stderr)
        sys.exit(2)

    cap = cv2.VideoCapture(args.video)
    if not cap.isOpened():
        print(f"cannot open video: {args.video}", file=sys.stderr); sys.exit(2)

    a, b, c = args.joint
    rows, angles = [], []
    n_frames = n_detect = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        n_frames += 1
        lm = be.infer(frame)
        if lm and all(k in lm for k in (a, b, c)):
            ang = analysis.joint_angle(lm[a], lm[b], lm[c])
            conf = min(lm.get("_conf", {}).get(k, float("nan")) for k in (a, b, c))
            angles.append(ang); n_detect += 1
            rows.append((n_frames, round(ang, 3), round(conf, 3) if conf == conf else ""))
        else:
            rows.append((n_frames, "", ""))     # dropout recorded explicitly
    cap.release()

    series = np.array(angles, float)
    reps, _ = analysis.count_reps(series, args.flex_enter, args.ext_exit) if series.size else (0, [])
    summary = {
        "tier": "recorded",            # NEVER "device" or "validated"
        "video": os.path.basename(args.video), "backend": be.name,
        "condition": args.condition, "fps": args.fps,
        "frames": n_frames, "frames_with_pose": n_detect,
        "detection_rate": round(n_detect / n_frames, 4) if n_frames else 0.0,
        "dropout_rate": round(1 - n_detect / n_frames, 4) if n_frames else 1.0,
        "rom_deg": round(analysis.rom(series), 3) if series.size else None,
        "reps_detected": reps,
        "jitter_sd_deg": round(float(np.std(np.diff(series), ddof=1)), 3) if series.size > 2 else None,
        "accuracy_vs_reference": None,   # filled ONLY if truth supplied
    }
    if args.hold_target is not None and series.size:
        summary["hold_time_s"] = round(analysis.hold_time(series, args.hold_target, args.hold_tol, args.fps), 3)
    if args.truth_rom is not None and series.size:
        summary.setdefault("accuracy_vs_reference", {})
        summary["accuracy_vs_reference"]["rom_abs_error_deg"] = round(abs(analysis.rom(series) - args.truth_rom), 3)
    if args.truth_reps is not None:
        summary.setdefault("accuracy_vs_reference", {})
        summary["accuracy_vs_reference"]["rep_count_error"] = reps - args.truth_reps
    if args.truth_angle_csv and os.path.exists(args.truth_angle_csv) and series.size:
        with open(args.truth_angle_csv) as f:
            truth = np.array([float(x) for x in f.read().split() if x.strip()], float)
        m = min(len(truth), series.size)
        if m > 1:
            summary.setdefault("accuracy_vs_reference", {})
            summary["accuracy_vs_reference"]["per_frame"] = analysis.error_stats(series[:m], truth[:m])

    os.makedirs(args.out, exist_ok=True)
    stem = f"{os.path.splitext(os.path.basename(args.video))[0]}__{be.name}"
    with open(os.path.join(args.out, stem + ".raw.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["frame", "angle_deg", "min_conf"]); w.writerows(rows)
    with open(os.path.join(args.out, stem + ".summary.json"), "w") as f:
        json.dump(summary, f, indent=2)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
