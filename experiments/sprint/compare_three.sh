#!/bin/sh
# Final sprint: reproducible comparison of d503aa1 (physical baseline), d626098 (candidate) and the final candidate.
# Creates detached worktrees of the fork if missing, then replays the PHYSICAL phone diagnostics, the 36 development
# recordings and the SIMULATED robustness matrix through each experimental engine.
#   sh compare_three.sh <fork repo> <final commit> <diag dir> <out dir>
set -e
REPO=$1; FINAL=$2; DIAG=$3; OUT=$4
HERE=$(cd "$(dirname "$0")" && pwd); P3="$HERE/../phase3"
mkdir -p "$OUT"
for c in d503aa1 d626098 $FINAL; do
  W="$(dirname "$REPO")/kynex-wt/cmp-$c"; [ -d "$W" ] || git -C "$REPO" worktree add -q --detach "$W" "$c"
  E="$W/lib/motion-experimental/src"
  node "$HERE/replay_phone.ts" "$E" "$DIAG/original_diag_1.json" "$DIAG/original_diag_2.json" "$DIAG/experimental_diag_3.json" > "$OUT/phone_$c.txt"
  node "$P3/regress.ts" "$E" "$OUT/regress_$c.json" > /dev/null
  node "$P3/check_analysis.ts" "$OUT/regress_$c.json" | tail -1 > "$OUT/check_$c.txt"
  node "$HERE/robustness.ts" "$E" > "$OUT/robust_$c.txt"
  echo "== $c"; grep -c "\*" "$OUT/robust_$c.txt" | sed 's/^/robustness rows with an unexpected result: /'; cat "$OUT/check_$c.txt"
done
echo "== phone replay: d503aa1 vs d626098"; diff "$OUT/phone_d503aa1.txt" "$OUT/phone_d626098.txt" || true
echo "== phone replay: d626098 vs $FINAL"; diff "$OUT/phone_d626098.txt" "$OUT/phone_$FINAL.txt" || true
echo "== recordings: d503aa1 vs $FINAL"; node "$P3/compare.ts" "$OUT/regress_d503aa1.json" "$OUT/regress_$FINAL.json" | tail -3
