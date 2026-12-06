"""Blind review packages: what a ground-truth reviewer gets for each recording of a split.

   python -I review/make_packages.py <split>      (dev | validation | test)

Each package contains only: the recording id, the video source (URL, listed size, sha256), a neutral description
of the movement, and the questions to answer. The generator reads manifest/registry.json and NOTHING else.
It never opens results/, poselogs/ or any engine output, so a package cannot reveal any engine's predictions
(the self-check at the end proves it by scanning the package text for engine-output words).
Writes review/packages/<split>/<id>.json, plus answers_template.csv and an index with the sha256 of each package.
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESCRIBE = {
    "squat": "Squat: from standing, the person bends hips and knees to lower the body, then stands back up. "
             "One rep = standing -> down -> standing again.",
    "side-bend": "Standing side bend: from upright, the trunk bends sideways and comes back to upright. One rep = one bend "
                 "and return. side = the person's OWN left or right, toward which the trunk bends.",
    "elbow-flexion": "Arm curl: the elbow bends to raise the hand and then straightens to lower it. One rep = one lift and "
                     "lower of one arm. side = the person's OWN left or right arm ('both' if both arms lift together).",
}
QUESTIONS = [
    "exercise_confirmed: which movement does the video show? (write the movement in your own words if it is not the one described)",
    "For every repetition, in time order: start_s and end_s (seconds from the start of the video, to 0.1 s), side, "
    "completed (yes = the person returned to the start position; no = the rep was abandoned or the video cut off), "
    "end_position_reached (yes / no / unsure: did they reach the end position a coach would accept?), "
    "form_fault (yes / no / unsure: was there a visible technique fault in this rep?), and fault_notes (what you saw).",
    "faults_outside_reps: none / some / unsure (visible faults while not repeating, e.g. at rest).",
]
FORBIDDEN = re.compile(r"(kynex|engine|candidate|baseline|tracker|predict|prediction|cue|metric|landmark|mediapipe|pose log)", re.I)


def main():
    split = sys.argv[1]
    reg = json.load(open(os.path.join(HERE, "manifest", "registry.json"), encoding="utf-8"))
    out = os.path.join(HERE, "review", "packages", split)
    os.makedirs(out, exist_ok=True)
    index = []
    for p in reg["persons"]:
        if p["split"] != split:
            continue
        for r in p["recordings"]:
            if not r.get("kynex_exercise") or not r["id"].startswith("mendeley:"):
                continue
            pkg = {
                "recording_id": r["id"],
                "video": {"source": "Mendeley Data kgbb3yn47p v2 (CC BY 4.0)", "file": r["file"], "url": r["url"],
                          "listed_size": r["listed_size"], "sha256": r.get("sha256"),
                          "download_status_at_packaging": r.get("local_status", "unknown")},
                "movement": DESCRIBE[r["kynex_exercise"]],
                "dataset_label_note": "The file name carries the dataset's own good/bad label for the whole video. "
                                      "Do not copy it: judge every repetition yourself.",
                "questions": QUESTIONS,
                "priority": "primary" if r.get("in_verdict") else "secondary",
            }
            text = json.dumps(pkg, indent=1, ensure_ascii=False)
            bad = [m for m in FORBIDDEN.findall(text)]
            if bad:
                raise SystemExit(f"package for {r['id']} contains forbidden words {bad}: refusing to write it")
            name = re.sub(r"[^A-Za-z0-9._-]", "_", r["id"]) + ".json"
            with open(os.path.join(out, name), "w", encoding="utf-8", newline="\n") as fh:
                fh.write(text)
            index.append({"recording_id": r["id"], "package": name, "package_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
                          "priority": pkg["priority"]})
    json.dump(index, open(os.path.join(out, "index.json"), "w", encoding="utf-8", newline="\n"), indent=1)
    with open(os.path.join(out, "answers_template.csv"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("recording_id,exercise_confirmed,faults_outside_reps,rep,start_s,end_s,side,completed,end_position_reached,form_fault,fault_notes\n")
        for i in index:
            fh.write(f"{i['recording_id']},,,1,,,,,,,\n")
    print(split, len(index), "packages,", sum(i["priority"] == "primary" for i in index), "primary (verdict view)")


if __name__ == "__main__":
    main()
