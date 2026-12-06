# Decisions (protocol v1)

One file per decision: `<date>_<change>.md`, written only after the evaluations the retention rule requires
(criteria.v1.json `retention_rule`). It must contain:
- the change: its commit, and the variant build if it was isolated (tools/isolate.sh);
- the validation result file(s) and their sha256, with each exercise's verdict;
- the test result file and its sha256 (one sealed opening, listed in results/test_access_log.jsonl);
- every "baseline better" line from those runs, copied without omission;
- the decision: RETAIN or DROP. A change with no test-split evidence is never RETAIN.

No decisions exist yet.
