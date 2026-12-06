"""Turn one reviewer's answers into truth files.

   python -I review/ingest.py <split> <reviewer.json> <answers.csv> [--adjudication]

reviewer.json: {"id": "...", "kind": "human" | "ai-blind", "role": "...", "declaration": "<the sentence below>"}
The declaration must contain, word for word: DECLARATION. kind "human" -> truth_source "independent-manual"
(counted for accuracy). kind "ai-blind" -> "independent-ai-blind" (reported separately, never counted under criteria v1).
--adjudication writes adjudicated.json (resolves disagreement between reviewers); otherwise <reviewer id>.json.
Each truth file records the sha256 of the package the reviewer answered. ingest refuses to overwrite an existing truth file.
"""
import csv, datetime, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DECLARATION = ("I have not seen any output of any Kynex engine, benchmark or pose model for these recordings or "
               "these persons, and I reviewed only the video and the package.")
YNU = {"yes", "no", "unsure"}
SIDES = {"left", "right", "both", ""}


def fail(msg):
    raise SystemExit("REFUSED: " + msg)


def main():
    split, rev_path, ans_path = sys.argv[1:4]
    adjud = "--adjudication" in sys.argv
    rev = json.load(open(rev_path, encoding="utf-8"))
    for k in ("id", "kind", "role", "declaration"):
        if not rev.get(k):
            fail(f"reviewer.json lacks '{k}'")
    if rev["kind"] not in ("human", "ai-blind"):
        fail("kind must be 'human' or 'ai-blind'")
    if DECLARATION not in rev["declaration"]:
        fail("the independence declaration is missing or altered")
    pdir = os.path.join(HERE, "review", "packages", split)
    index = {i["recording_id"]: i for i in json.load(open(os.path.join(pdir, "index.json"), encoding="utf-8"))}
    rows = {}
    with open(ans_path, encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            rows.setdefault(row["recording_id"], []).append(row)
    written = 0
    for rid, rs in rows.items():
        if rid not in index:
            fail(f"{rid} has no package in split {split}")
        text = open(os.path.join(pdir, index[rid]["package"]), encoding="utf-8").read()
        if hashlib.sha256(text.encode("utf-8")).hexdigest() != index[rid]["package_sha256"]:
            fail(f"package for {rid} was changed after it was issued")
        pkg = json.loads(text)
        reps = []
        for r in sorted(rs, key=lambda r: float(r["start_s"] or 0)):
            if not r["start_s"] and not r["end_s"]:
                continue  # recording with zero reps
            s, e = float(r["start_s"]), float(r["end_s"])
            if not 0 <= s < e:
                fail(f"{rid} rep {r['rep']}: need 0 <= start_s < end_s")
            if r["side"] not in SIDES or r["completed"] not in ("yes", "no") or r["end_position_reached"] not in YNU or r["form_fault"] not in YNU:
                fail(f"{rid} rep {r['rep']}: side/completed/end_position_reached/form_fault has an invalid value")
            reps.append({"start_ms": round(s * 1000), "end_ms": round(e * 1000), "side": r["side"] or None, "completed": r["completed"] == "yes",
                         "end_position_reached": r["end_position_reached"], "form_fault": r["form_fault"], "fault_notes": r["fault_notes"]})
        outside = rs[0]["faults_outside_reps"]
        if outside not in ("none", "some", "unsure") or not rs[0]["exercise_confirmed"]:
            fail(f"{rid}: exercise_confirmed and faults_outside_reps (none/some/unsure) are required")
        truth = {"recording_id": rid, "truth_source": "independent-manual" if rev["kind"] == "human" else "independent-ai-blind",
                 "reviewer": {k: rev[k] for k in ("id", "kind", "role", "declaration")},
                 "reviewed_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                 "package_sha256": index[rid]["package_sha256"], "video_sha256": pkg["video"]["sha256"],
                 "exercise_confirmed": rs[0]["exercise_confirmed"], "faults_outside_reps": outside, "reps": reps}
        d = os.path.join(HERE, "truth", "independent", re.sub(r"[^A-Za-z0-9._-]", "_", rid))
        os.makedirs(d, exist_ok=True)
        f = os.path.join(d, "adjudicated.json" if adjud else re.sub(r"[^A-Za-z0-9._-]", "_", rev["id"]) + ".json")
        if os.path.exists(f):
            fail(f"{f} exists; truth files are never overwritten")
        json.dump(truth, open(f, "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
        written += 1
    print("wrote", written, "truth files")


if __name__ == "__main__":
    main()
