"""Check MediaPipe assets against manifest/pipeline.json before generating any validation/test pose log.

   python -I tools/verify_assets.py <folder that contains mp/>
Exit 1 on any mismatch or missing file.
"""
import hashlib, json, os, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
want = json.load(open(os.path.join(HERE, "manifest", "pipeline.json"), encoding="utf-8"))["assets_sha256"]
root, bad = sys.argv[1], 0
for rel, h in want.items():
    p = os.path.join(root, rel)
    got = hashlib.sha256(open(p, "rb").read()).hexdigest() if os.path.exists(p) else "missing"
    ok = got == h
    bad += not ok
    print("ok  " if ok else "BAD ", rel, got[:16])
sys.exit(1 if bad else 0)
