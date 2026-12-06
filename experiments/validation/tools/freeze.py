"""Freeze protocol v1: write manifest/FREEZE.json with the sha256 of every file that must not change afterwards.

   python -I tools/freeze.py

Refuses to run if FREEZE.json already exists. A changed protocol is a NEW version (new criteria file and a new
freeze file); old results and the old freeze stay. evaluate.ts verifies every hash on every run.
"""
import datetime, hashlib, json, os, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FROZEN = [
    "PROTOCOL.md",
    "criteria/criteria.v1.json",
    "manifest/engines.json",
    "manifest/registry.json",
    "manifest/pipeline.json",
    "manifest/sources/mendeley_kgbb3yn47p_v2_files.json",
    "tools/lib.ts",
    "tools/evaluate.ts",
    "review/make_packages.py",
    "review/ingest.py",
    "review/packages/validation/index.json",
    "review/packages/test/index.json",
    "pipeline/extract_frames.py",
    "pipeline/run.html",
]


def main():
    out = os.path.join(HERE, "manifest", "FREEZE.json")
    if os.path.exists(out):
        sys.exit("REFUSED: manifest/FREEZE.json exists. A change needs a new protocol version, not a re-freeze.")
    files = {}
    for rel in FROZEN:
        with open(os.path.join(HERE, rel), "rb") as fh:
            files[rel] = hashlib.sha256(fh.read()).hexdigest()
    json.dump({"protocol": "v1", "frozen_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
               "note": "Frozen before any development under protocol v1. Validation and test persons had never been processed by any engine or pose model.",
               "files": files}, open(out, "w", encoding="utf-8", newline="\n"), indent=1)
    for k, v in files.items():
        print(v[:16], k)


if __name__ == "__main__":
    main()
