# Status of the results in this folder (read first)

**Since the evidence audit of 2026-12-06, none of the benchmark results in this folder count as independent
evidence.** See `audit_2026-12-06/AUDIT.md` for the full audit and its retractions.

In short:
- The "held-out" squat (subjects 013-022) and side-bend (subjects 005-008) logs were seen before the code they
  were meant to validate. They are development data.
- `benchmarks.json` contains 5 exceptions (`below_baseline_ok`, `max_missed`) that were added after
  failures were seen. Without them, 4 checks fail (`audit_2026-12-06/benchmark_strict_no_exceptions.txt`).
- Ground truth here is either my (the AI's) own frame review, an automatic reference count, or none. No human or
  independent review has taken place.
- Nothing here was tested on a smartphone. Nothing here is clinical evidence.

The files are kept unchanged as the historical record, failures included. New evaluations follow the
protocol in `../validation/PROTOCOL.md`.
