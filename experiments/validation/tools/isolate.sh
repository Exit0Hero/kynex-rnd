#!/usr/bin/env bash
# One variant per change: the frozen baseline plus exactly ONE candidate commit, so each change is evaluated on
# its own before any combination (protocol rule 12).
#   bash tools/isolate.sh <baseline checkout> <target dir> <commit> [<commit> ...]
# For each commit: clone the baseline checkout into <target>/variant-<short>, cherry-pick that commit alone.
# A commit that does not apply on its own (it depends on an earlier one) is reported as CONFLICT and its variant is
# removed: such a change can only be evaluated together with its prerequisite, and that is recorded, not hidden.
# The candidate commits must be reachable in the baseline checkout's object store (fetch the fork first:
#   git -C <baseline> fetch https://github.com/Exit0Hero/kynex.git 'refs/tags/validation/*:refs/tags/validation/*' fix/tracking-regression).
# evaluate.ts accepts a variant as --engine variant:<commit>=<target>/variant-<short> and re-verifies it by git patch-id.
set -uo pipefail
base="${1:?baseline checkout}"; dest="${2:?target dir}"; shift 2
mkdir -p "$dest"
bhead="$(git -C "$base" rev-parse HEAD)"
printf '%-9s %-10s %s\n' commit result note
for c in "$@"; do
  short="$(git -C "$base" rev-parse --short "$c")"; full="$(git -C "$base" rev-parse "$c")"
  d="$dest/variant-$short"
  rm -rf "$d"; git clone -q "$base" "$d"; git -C "$d" checkout -q "$bhead"
  if git -C "$d" -c user.name=isolate -c user.email=isolate@localhost cherry-pick "$full" >/dev/null 2>&1; then
    printf '%-9s %-10s %s\n' "$short" APPLIED "$(git -C "$d" log -1 --format=%s)"
  else
    files="$(git -C "$d" diff --name-only --diff-filter=U | tr '\n' ' ')"
    git -C "$d" cherry-pick --abort >/dev/null 2>&1; rm -rf "$d"
    printf '%-9s %-10s %s\n' "$short" CONFLICT "needs an earlier commit; conflicting: ${files:-?}"
  fi
done
