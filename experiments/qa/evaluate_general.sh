#!/bin/sh
# Agent D (independent QA). General regression gate for any experimental-engine candidate vs a baseline (expects NO behaviour change).
#   sh evaluate_general.sh <candidate engine src> <baseline engine src> <out dir> [diag dir]
# Engine src = <worktree>/lib/motion-experimental/src (read-only). Runs run_suite.sh on both, then judge.ts general.
# Output: <out dir>/base, <out dir>/cand (raw evidence) and <out dir>/verdict.txt. Exit 1 if any evaluated item FAILs.
# The full check (unit tests, build) is NOT run here: run it separately on a candidate worktree when asked.
set -e
CAND=$1; BASE=$2; OUT=$3; DIAG=${4:-D:/dev/scratch-p2/sprint}
[ -n "$CAND" ] && [ -n "$BASE" ] && [ -n "$OUT" ] || { echo "usage: sh evaluate_general.sh <cand src> <base src> <out dir> [diag dir]" >&2; exit 2; }
HERE=$(cd "$(dirname "$0")" && pwd)
sh "$HERE/run_suite.sh" "$BASE" "$OUT/base" "$DIAG"
sh "$HERE/run_suite.sh" "$CAND" "$OUT/cand" "$DIAG"
set +e
node "$HERE/judge.ts" general "$OUT/base" "$OUT/cand" "$CAND/../test" "$BASE/../test" | tee "$OUT/verdict.txt"
exit $(tail -1 "$OUT/verdict.txt" | grep -q "all evaluated items PASS" && echo 0 || echo 1)
