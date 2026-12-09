#!/bin/sh
# Agent D (independent QA): run the fixed evidence suite on ONE experimental-engine source tree. Read-only on the engine.
#   sh run_suite.sh <engine src> <out dir> [diag dir]
# Writes into <out dir>: phone.txt (PHYSICAL replay), regress.json + check.txt (RECORDED VIDEO, 36 recordings),
# robust.txt (SIMULATED squat matrix), robust_ex.txt (SIMULATED eight-exercise matrix), engine.txt (path + content hash of the engine sources used).
set -e
SRC=$1; OUT=$2; DIAG=${3:-D:/dev/scratch-p2/sprint}
[ -n "$SRC" ] && [ -n "$OUT" ] || { echo "usage: sh run_suite.sh <engine src> <out dir> [diag dir]" >&2; exit 2; }
[ -f "$SRC/index.ts" ] || { echo "no index.ts in $SRC" >&2; exit 2; }
HERE=$(cd "$(dirname "$0")" && pwd); EXP="$HERE/.."
mkdir -p "$OUT"
{ echo "engine src: $SRC"; (cd "$SRC" && find . -type f -name '*.ts' | sort | xargs cat | sha1sum | sed 's/ .*//; s/^/sources sha1: /'); } > "$OUT/engine.txt"
node "$EXP/sprint/replay_phone.ts" "$SRC" "$DIAG/original_diag_1.json" "$DIAG/original_diag_2.json" "$DIAG/experimental_diag_3.json" > "$OUT/phone.txt"
node "$EXP/phase3/regress.ts" "$SRC" "$OUT/regress.json" > "$OUT/regress.log"
node "$EXP/phase3/check_analysis.ts" "$OUT/regress.json" > "$OUT/check.txt" || true
node "$EXP/sprint/robustness.ts" "$SRC" > "$OUT/robust.txt"
# eight-exercise matrix (research a7ac8d5); needs the engine's test/synthetic.ts and test/side-synthetic.ts
if [ -f "$SRC/../test/side-synthetic.ts" ]; then node "$EXP/sprint/robustness_ex.ts" "$SRC" > "$OUT/robust_ex.txt"; else echo "not run: no side-synthetic.ts" > "$OUT/robust_ex.txt"; fi
