# Validation infrastructure, protocol v1: how to check it

Written for an independent reviewer (human or agent) who has not seen the development sessions. Rules: PROTOCOL.md.
History and retractions: ../regression/audit_2026-12-06/AUDIT.md.

All paths are relative to the repository root unless stated. Needs Node ≥ 22.18, Python 3 with OpenCV (only for the
pose pipeline), and git.

## A. The protocol is frozen and has not been edited since
```bash
cd experiments/validation
git log --format='%h %ad %s' --date=iso -- manifest/FREEZE.json   # exactly one commit
python -I - <<'EOF'
import json, hashlib
f = json.load(open("manifest/FREEZE.json"))
bad = [k for k, v in f["files"].items() if hashlib.sha256(open(k, "rb").read()).hexdigest() != v]
print("frozen_at", f["frozen_at"], "| changed:", bad or "none")
EOF
```

Line endings: this folder has `.gitattributes` `* -text`, so checked-out bytes equal the frozen bytes on every OS.
Files outside it (e.g. the audit's sha256 of `experiments/regression/benchmark.ts`) were hashed with LF endings; with
`core.autocrlf=true` check them with `git show <commit>:<path> | sha256sum`, not on the checked-out file.

## B. Harness self-tests (behavioural; synthetic truth with hand-computed answers)
```bash
node --test experiments/validation/tools/selftest.test.ts        # expect 16 pass
```

## C. Fresh, verified engines
```bash
bash experiments/validation/tools/fetch_engines.sh /path/to/empty/engines --install
# prints: baseline 3512231... clean / candidate-44f78bf 44f78bf... clean
```

## D. The harness refuses what it must refuse
```bash
cd experiments/validation
E=/path/to/empty/engines
node tools/evaluate.ts --split test --engine baseline=$E/baseline --engine candidate-44f78bf=$E/candidate-44f78bf
#   -> REFUSED: the test split is sealed ...            (exit 3)
echo x > $E/candidate-44f78bf/stray.txt
node tools/evaluate.ts --split dev --engine baseline=$E/baseline --engine candidate-44f78bf=$E/candidate-44f78bf
#   -> REFUSED: ... has uncommitted or untracked changes (exit 3); then: rm $E/candidate-44f78bf/stray.txt
```
Tampering: edit any file listed in manifest/FREEZE.json (e.g. add `"below_baseline_ok": 1` to the criteria), and
evaluate.ts refuses with "frozen files changed". Revert with `git checkout -- <file>`.

## E. Current state of the evidence (expected output: NO VERDICT)
```bash
node tools/evaluate.ts --split validation --engine baseline=$E/baseline --engine candidate-44f78bf=$E/candidate-44f78bf
```
No independent truth exists yet, so all 36 validation recordings are listed as "no truth" and no verdict is given.
That is the correct state: the previous numbers are not evidence.

## F. Test-name vs behaviour cross-check
```bash
node tools/crosscheck_tests.mjs $E/candidate-44f78bf $E/baseline
```
Labels every candidate unit test run on the baseline's source as PASS / BEHAVIOUR / API-ABSENT.

## G. One change at a time
```bash
git -C $E/baseline fetch https://github.com/Exit0Hero/kynex.git 'refs/tags/validation/*:refs/tags/validation/*' fix/tracking-regression
bash tools/isolate.sh $E/baseline /path/to/variants 72b3d3a 1ebd162 58a7674 06c9fbd 9cef973 b9f5de0 165acd7 21d44db 6f80fdf c08cb7c 44f78bf
```

## H. Blind review packages contain no engine output
```bash
grep -rliE 'kynex|engine|candidate|baseline|predict|cue|landmark|mediapipe' review/packages/validation review/packages/test --include=*.json || echo "clean"
```

## What does not exist yet (on purpose)
- No `truth/independent/` files: independent review has not happened.
- No `poselogs/validation` or `poselogs/test`: these are generated only when an evaluation is due (PROTOCOL §3).
- No verdict for any engine. No smartphone test. No clinical evidence.
