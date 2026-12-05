#!/usr/bin/env python3
"""
X1 — ingest CV Test Bench v2 exports and score them against MANUAL reps + GONIOMETER.

Reads cvbench2_*.summary.json (and optional matching .raw.csv) exported from the phone app,
aggregates per (exercise, model), and reports accuracy vs the references the tester entered.
Also computes full error_stats (MAE/bias/95% LoA/ICC) when a per-frame goniometer truth file
is supplied alongside a raw CSV (cvbench2_*.truth.txt, one reference angle per frame).

NON-NEGOTIABLE: computes ONLY from real exported measurements. If there is no data, it says so.
It never fabricates numbers and never treats model output alone (no reference) as "accuracy".

Usage:
  python ingest_bench.py results/device        # folder of *.summary.json (+ optional *.raw.csv/*.truth.txt)
"""
import json, os, sys, glob, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analysis  # our verified stats (MAE/bias/LoA/ICC)

def load_summaries(folder):
    out = []
    for f in sorted(glob.glob(os.path.join(folder, "*.summary.json"))):
        try:
            d = json.load(open(f, encoding="utf-8"))
            d["_file"] = os.path.basename(f)
            out.append(d)
        except Exception as e:
            print(f"  ! skip {f}: {e}")
    return out

def agg(xs):
    xs = [x for x in xs if isinstance(x, (int, float))]
    if not xs: return None
    return {"n": len(xs), "mean": round(sum(xs)/len(xs), 2),
            "min": round(min(xs), 2), "max": round(max(xs), 2),
            "sd": round(st.pstdev(xs), 2) if len(xs) > 1 else 0.0}

def per_frame_accuracy(folder):
    """If a raw CSV has a matching .truth.txt (per-frame goniometer angle), compute error_stats."""
    rows = []
    for raw in sorted(glob.glob(os.path.join(folder, "*.raw.csv"))):
        truth = raw.replace(".raw.csv", ".truth.txt")
        if not os.path.exists(truth): continue
        pred = []
        for ln in open(raw, encoding="utf-8").read().splitlines()[1:]:
            parts = ln.split(",")
            if len(parts) > 2 and parts[2] != "":
                try: pred.append(float(parts[2]))
                except: pass
        tvals = [float(x) for x in open(truth).read().split() if x.strip()]
        m = min(len(pred), len(tvals))
        if m > 1:
            rows.append((os.path.basename(raw), analysis.error_stats(pred[:m], tvals[:m])))
    return rows

def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "results", "device")
    print(f"# CV Test Bench — benchmark ingest\nfolder: {folder}\n")
    sums = load_summaries(folder)
    if not sums:
        print("NO exported sessions found. Export from the app (phone) into this folder first.")
        print("Nothing is fabricated: with no measurements there are no accuracy numbers.")
        return
    # group by (exercise, model)
    groups = {}
    for d in sums:
        k = (d.get("meta", {}).get("exercise", "?"), d.get("meta", {}).get("model", "?"))
        groups.setdefault(k, []).append(d)

    print(f"{len(sums)} session(s), {len(groups)} exercise×model group(s).\n")
    print("| Exercise | Model | n | ROM abs err° (mean/range) | Rep-count err (mean/range) | Hold err s | Detection % | FPS | Latency ms |")
    print("|---|---|---|---|---|---|---|---|---|")
    for (exn, mdl), ds in sorted(groups.items()):
        rom = agg([d.get("accuracy_vs_reference", {}).get("rom_abs_error_deg") for d in ds if d.get("accuracy_vs_reference")])
        rep = agg([d.get("accuracy_vs_reference", {}).get("rep_count_error") for d in ds if d.get("accuracy_vs_reference")])
        hold = agg([d.get("accuracy_vs_reference", {}).get("hold_abs_error_s") for d in ds if d.get("accuracy_vs_reference")])
        det = agg([d.get("detection_rate") for d in ds])
        fps = agg([d.get("fps_mean") for d in ds])
        lat = agg([d.get("latency_ms_mean") for d in ds])
        fmt = lambda a: f"{a['mean']} [{a['min']}–{a['max']}]" if a else "— (no ref)"
        pct = lambda a: f"{round(a['mean']*100,1)}" if a else "—"
        print(f"| {exn} | {mdl} | {len(ds)} | {fmt(rom)} | {fmt(rep)} | {fmt(hold)} | {pct(det)} | {fps['mean'] if fps else '—'} | {lat['mean'] if lat else '—'} |")

    pf = per_frame_accuracy(folder)
    if pf:
        print("\n## Per-frame accuracy vs goniometer truth (error_stats)")
        print("| File | n | MAE° | bias° | 95% LoA | ICC(2,1) |")
        print("|---|---|---|---|---|---|")
        for name, s in pf:
            print(f"| {name} | {s['n']} | {s['MAE_deg']:.2f} | {s['bias_deg']:.2f} | [{s['loa95_lower']:.1f},{s['loa95_upper']:.1f}] | {s['icc_2_1']:.3f} |")
    else:
        print("\n(no per-frame goniometer truth files found — add <clip>.truth.txt next to a .raw.csv for MAE/bias/LoA/ICC)")

    print("\nReminder: ROM/rep/hold errors are vs the tester's entered references; "
          "absolute-ROM accuracy is only meaningful against a goniometer/mocap reference.")

if __name__ == "__main__":
    main()
