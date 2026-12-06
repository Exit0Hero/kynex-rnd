#!/usr/bin/env bash
# Fresh clones of every engine in manifest/engines.json, checked out at the pinned commit and verified.
#   bash tools/fetch_engines.sh <empty target dir> [--install]
# --install also runs the engine's own locked install (needed only for its test suites; evaluate.ts needs none).
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?target dir}"; install="${2:-}"
mkdir -p "$dest"
python -I - "$here/manifest/engines.json" > "$dest/.engines.tsv" <<'EOF'
import json, sys
for e in json.load(open(sys.argv[1]))["engines"]: print(e["name"], e["repo"], e["commit"], sep="\t")
EOF
while IFS=$'\t' read -r name repo commit; do
  commit="${commit%$'\r'}"  # Windows Python writes CRLF
  d="$dest/$name"
  if [ -e "$d" ]; then echo "REFUSED: $d exists (use an empty target dir)"; exit 3; fi
  git clone -q "$repo" "$d"
  git -C "$d" checkout -q "$commit"
  head="$(git -C "$d" rev-parse HEAD)"
  [ "$head" = "$commit" ] || { echo "REFUSED: $name HEAD $head != $commit"; exit 3; }
  [ -z "$(git -C "$d" status --porcelain)" ] || { echo "REFUSED: $name tree not clean"; exit 3; }
  echo "$name $head clean  ($d)"
  if [ "$install" = "--install" ]; then (cd "$d" && npx -y pnpm@10.20.0 install --frozen-lockfile >/dev/null); fi
done < "$dest/.engines.tsv"
rm -f "$dest/.engines.tsv"
