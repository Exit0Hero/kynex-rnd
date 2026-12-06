"""Build manifest/registry.json: every person, every recording, and the split each PERSON belongs to.

   python -I tools/build_registry.py [--videos <dir with downloaded Mendeley mp4s>]

Run once, BEFORE any development under protocol v1, then freeze it (tools/freeze.py). The split rule:
  1. Every person whose recordings were processed or viewed during development up to 2026-12-06 is in DEV,
     using the evidence listed in SEEN below (audit_2026-12-06).
  2. Unseen Mendeley participants who perform at least one exercise mapped to Kynex are ordered by
     sha256("kynex-validation-protocol-v1|mendeley-kgbb3yn47p|subject_<id>"). The first 2 go to VALIDATION
     and the rest to TEST. The rule was fixed before any of them was processed.
  3. Every recording of a person belongs to that person's split (all views, all exercises, all pose models).
  4. Unseen clips whose performer cannot be shown to differ from a dev person are UNASSIGNED and are not
     used for any split.
--videos: hash the local copies (sha256). A file smaller than the listed size is marked incomplete.
Hashing reads bytes only; it does not decode or display anything.
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LISTING = os.path.join(HERE, "manifest", "sources", "mendeley_kgbb3yn47p_v2_files.json")
OUT = os.path.join(HERE, "manifest", "registry.json")
SALT = "kynex-validation-protocol-v1|mendeley-kgbb3yn47p|subject_"

# Mendeley exercise folder -> Kynex exercise id. Unmapped folders are not evaluated until a reviewer
# identifies the movement (the content of back/shoulder/push_up/tricep was never viewed).
MAP = {"squat": "squat", "abs": "side-bend", "bicep_curl": "elbow-flexion"}
# Kynex definitions' intended camera view (from the catalogue: squat/side-bend/elbow-flexion = front).
VERDICT_VIEW = {"squat": "front", "side-bend": "front", "elbow-flexion": "front"}

# Evidence that a Mendeley participant was seen during development (see audit_2026-12-06/AUDIT.md).
SEEN = {
    **{f"{i:03d}": "abs (side bend) pose logs used to design the side-lean veto (regression/data/mendeley_side_bend)" for i in range(1, 9)},
    **{s: "squat pose logs used for restAdapt / benchmark (regression/data/mendeley_squat)" for s in ["001", "010", "011", "012", "013", "014", "016", "017", "018", "019", "020", "021", "022"]},
}
NOTE_UNSEEN = ("Never decoded, viewed or run through a pose model. The only operation run on these files before the "
               "freeze was an OpenCV open/frame-count integrity check (2026-12-06 02:55 UTC), which displays nothing.")

DEV_NON_MENDELEY = [
    {"person": "owner-2026-12-05", "source": "project owner's phone screen recordings (not public; face visible, video not committed)",
     "recordings": [
        {"id": "owner:v1-shoulder-flexion", "kynex_exercise": "shoulder-flexion", "view": "side", "logs_dir": "experiments/regression/data/2026-12-05_shoulder_video"},
        {"id": "owner:v2-arm-raises", "kynex_exercise": "shoulder-abduction+shoulder-flexion", "view": "front+side", "logs_dir": "experiments/regression/data/2026-12-05_arm_raises_video"}]},
    {"person": "wikimedia:cdc-muscle-strengthening-series", "source": "Wikimedia Commons, CDC (public domain); the presenter may be the same person across the series",
     "recordings": [{"id": "wikimedia:cdc-half-squat", "kynex_exercise": "squat", "view": "front-oblique", "logs_dir": "experiments/regression/data/licensed_cdc_half_squat"}],
     "also_viewed": ["cdc_back_extension", "cdc_bicep_curls", "cdc_leg_curl", "cdc_leg_extension", "cdc_overhead_press", "cdc_superman", "cdc_toe_lift"]},
    {"person": "wikimedia:taco-fleur", "source": "Wikimedia Commons, Taco fleur (CC BY-SA 4.0)",
     "recordings": [{"id": "wikimedia:squat-and-frontal-raise", "kynex_exercise": "calf-raise/hip-extension (knee rule)", "view": "side", "logs_dir": "experiments/regression/data/licensed_squat_side"}]},
    {"person": "wikimedia:your-move", "source": "Wikimedia Commons, Your Move (CC BY-SA 4.0)",
     "recordings": [{"id": "wikimedia:leg-extension-demo", "kynex_exercise": "seated-knee-extension", "view": "oblique", "logs_dir": "experiments/regression/data/licensed_leg_extension_oblique"}]},
    {"person": "wikimedia:junkes-cunha-2014-s3-participant", "source": "Wikimedia Commons, Junkes-Cunha et al. (CC BY 2.0)",
     "recordings": [{"id": "wikimedia:stand-to-sit-s3", "kynex_exercise": "sit-to-stand", "view": "side", "logs_dir": "experiments/regression/data/licensed_stand_to_sit"}]},
    {"person": "wikimedia:viewed-unused", "source": "Wikimedia Commons clips whose frames were viewed (contact sheets) but which have no committed logs",
     "recordings": [], "also_viewed": ["leg_raises_demo", "chair_stand_30s", "leg_ext_demo", "lunge_training", "lunge_circuit", "single_leg_squat", "squat_demo"]},
]
UNASSIGNED = [
    {"clip": "balance_soccer.ogv (Wikimedia, CC BY 2.5)", "reason": "performer identity not established; never decoded"},
    {"clip": "kb_racked_squats_side.webm (Wikimedia, CC BY-SA)", "reason": "possibly the same performer as a dev person (kettlebell series); never decoded"},
]


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main():
    videos = sys.argv[sys.argv.index("--videos") + 1] if "--videos" in sys.argv else None
    listing = json.load(open(LISTING, encoding="utf-8"))
    subjects = {}
    for f in listing:
        m = re.match(r"subject_(\d{3})_(.+?)_(good|bad)_(front|side|diagonal)\.mp4$", f["name"])
        if not m:
            continue
        sid, ex, q, view = m.groups()
        subjects.setdefault(sid, []).append({"file": f["name"], "mendeley_exercise": ex, "quality_label": q, "view": view,
                                             "url": f["url"], "listed_size": f["size"]})
    unseen = sorted([s for s in subjects if s not in SEEN and any(r["mendeley_exercise"] in MAP for r in subjects[s])],
                    key=lambda s: hashlib.sha256((SALT + s).encode()).hexdigest())
    split_of = {s: "dev" for s in SEEN}
    for k, s in enumerate(unseen):
        split_of[s] = "validation" if k < 2 else "test"
    persons = []
    for sid in sorted(subjects):
        recs = []
        for r in sorted(subjects[sid], key=lambda r: r["file"]):
            kx = MAP.get(r["mendeley_exercise"])
            rec = {"id": f"mendeley:{r['file'][:-4]}", **r, "kynex_exercise": kx,
                   "in_verdict": bool(kx) and r["view"] == VERDICT_VIEW.get(kx)}
            if videos:
                p = os.path.join(videos, r["file"])
                if os.path.exists(p):
                    size = os.path.getsize(p)
                    rec["local_size"] = size
                    rec["local_status"] = "complete" if size == r["listed_size"] else "incomplete"
                    if size == r["listed_size"]:
                        rec["sha256"] = sha256(p)
                else:
                    rec["local_status"] = "not-downloaded"
            recs.append(rec)
        split = split_of.get(sid, "excluded")
        persons.append({"person": f"mendeley:subject_{sid}", "split": split,
                        "seen_evidence": SEEN.get(sid) or NOTE_UNSEEN,
                        "split_rule": ("seen during development" if sid in SEEN else
                                       f"sha256 order position {unseen.index(sid)}" if sid in unseen else
                                       "no exercise mapped to Kynex (only " + ",".join(sorted({r['mendeley_exercise'] for r in recs})) + ")"),
                        "recordings": recs})
    for p in DEV_NON_MENDELEY:
        persons.append({**p, "split": "dev", "seen_evidence": "processed or viewed during development (audit_2026-12-06)"})
    reg = {
        "protocol": "v1",
        "dataset": "Mendeley Data kgbb3yn47p v2 (CC BY 4.0), DOI 10.17632/kgbb3yn47p.2; listing in manifest/sources/",
        "split_salt": SALT,
        "exercise_map": MAP,
        "verdict_view": VERDICT_VIEW,
        "split_summary": {s: [p["person"] for p in persons if p["split"] == s] for s in ("dev", "validation", "test", "excluded")},
        "unassigned_clips": UNASSIGNED,
        "persons": persons,
    }
    json.dump(reg, open(OUT, "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
    for s in ("validation", "test", "excluded"):
        print(s, reg["split_summary"][s])
    print("dev persons:", len(reg["split_summary"]["dev"]))


if __name__ == "__main__":
    main()
