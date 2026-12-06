# Results under protocol v1

- `<timestamp>_<split>_<model>_<engines>.json`: one file per evaluate.ts run, written automatically. It records the engine commits,
  the criteria sha256 and the sha256 of every truth file and pose log it used. Never edit or delete one.
- `test_access_log.jsonl`: one line per opening of the sealed test split. It is written BEFORE the run starts. It does not exist yet
  (the test split has never been opened).
- `infra_checks_2026-12-06/`: raw output of the infrastructure checks made when the protocol was frozen:
  - harness self-tests;
  - the harness refusing a sealed test split, a wrong commit, a fake variant and a dirty checkout;
  - each fork commit isolated onto the baseline;
  - the candidate's unit tests run on the baseline's source.

The two run files dated 2026-12-06T04-05 are infrastructure smoke runs. They end in "NO VERDICT", because no independent
truth exists yet. They are not evidence about either engine.
