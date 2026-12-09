#!/bin/sh
# Agent D (independent QA). Defect E attempt 4: mechanical evaluation of frozen criteria E4-1..E4-8 (CAMERA_ROADMAP.md).
#   sh evaluate_e4.sh <candidate worktree> <out dir> [baseline commit, default 097fa9a] [--no-check] [diag dir]
# The baseline is exported read-only with `git archive` from the candidate's repository into <out dir>/base-src (no
# checkout, no write to the repository). The candidate is evaluated as its working tree is (dirty files are listed).
# Runs: run_suite.sh on both engines (phone replay, 36 recordings, check_analysis, squat and eight-exercise matrices),
# node --test on both experimental test folders and on sprint-e4.test.ts, an Original (lib/motion) comparison, and,
# unless --no-check, the full check `npx -y pnpm@10.20.0 run check` IN THE CANDIDATE WORKTREE (it builds there).
# Output: <out dir>/{base,cand}/..., <out dir>/verdict.txt. Exit 0 only if E4-8 PASS.
set -e
WT=$1; OUT=$2; BASE=${3:-097fa9a}; CHECK=${4:-check}; DIAG=${5:-D:/dev/scratch-p2/sprint}
[ -n "$WT" ] && [ -n "$OUT" ] || { echo "usage: sh evaluate_e4.sh <cand worktree> <out dir> [base commit] [--no-check] [diag dir]" >&2; exit 2; }
[ -f "$WT/lib/motion-experimental/src/index.ts" ] || { echo "no lib/motion-experimental in $WT" >&2; exit 2; }
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$OUT/base" "$OUT/cand"; rm -rf "$OUT/base-src"; mkdir -p "$OUT/base-src"
BS="$OUT/base-src"
git -C "$WT" archive "$BASE" lib/motion lib/motion-experimental | tar -x -C "$BS"
{ echo "baseline: $(git -C "$WT" rev-parse "$BASE")"
  echo "candidate worktree: $WT"; echo "candidate HEAD: $(git -C "$WT" rev-parse HEAD 2>/dev/null || echo 'not a git worktree')"
  git -C "$WT" merge-base --is-ancestor "$BASE" HEAD 2>/dev/null && echo "baseline is an ancestor of candidate HEAD" || echo "WARNING: baseline is not an ancestor of candidate HEAD"
  echo "candidate working-tree changes (git status --porcelain):"; git -C "$WT" status --porcelain 2>/dev/null | sed 's/^/  /'
  echo "candidate diff vs baseline (stat):"; git -C "$WT" diff --stat "$BASE" 2>/dev/null | sed 's/^/  /'
} > "$OUT/provenance.txt" 2>&1
cat "$OUT/provenance.txt"

sh "$HERE/run_suite.sh" "$BS/lib/motion-experimental/src" "$OUT/base" "$DIAG"
sh "$HERE/run_suite.sh" "$WT/lib/motion-experimental/src" "$OUT/cand" "$DIAG"

# unit tests (spec reporter; read-only)
(cd "$BS/lib/motion-experimental" && node --test --test-reporter=spec "test/**/*.test.ts" > "$OUT/base/tests_all.txt" 2>&1) || true
(cd "$WT/lib/motion-experimental" && node --test --test-reporter=spec "test/**/*.test.ts" > "$OUT/cand/tests_all.txt" 2>&1) || true
(cd "$WT/lib/motion-experimental" && node --test --test-reporter=spec test/sprint-e4.test.ts > "$OUT/cand/tests_e4.txt" 2>&1) || true

# Original engine unchanged: file comparison (CR-insensitive) plus git's own view of the working tree
{ for p in src test package.json tsconfig.json; do diff -r --strip-trailing-cr "$BS/lib/motion/$p" "$WT/lib/motion/$p" || true; done
  git -C "$WT" diff --name-only "$BASE" -- lib/motion/ 2>/dev/null
  git -C "$WT" ls-files --others --exclude-standard -- lib/motion/ 2>/dev/null; } > "$OUT/cand/original_diff.txt"

rm -f "$OUT/cand/check_full.exit" "$OUT/cand/check_full.txt"
if [ "$CHECK" != "--no-check" ]; then
  set +e; (cd "$WT" && npx -y pnpm@10.20.0 run check) > "$OUT/cand/check_full.txt" 2>&1; echo $? > "$OUT/cand/check_full.exit"; set -e
fi

set +e
node "$HERE/judge.ts" e4 "$OUT/base" "$OUT/cand" "$WT/lib/motion-experimental/test" "$BS/lib/motion-experimental/test" | tee "$OUT/verdict.txt"
grep -q "^\[PASS\] E4-8" "$OUT/verdict.txt"
