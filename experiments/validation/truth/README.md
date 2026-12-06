# Ground truth (protocol v1)

`independent/<recording>/<reviewer>.json` is written only by `review/ingest.py`, from a reviewer's answers to a blind
package (see PROTOCOL.md §2). When a recording has two reviews, it also needs `adjudicated.json`. Files are never edited
or overwritten.

As of the freeze (2026-12-06) this folder is **empty**: no independent review has happened. The earlier frame-review
counts in `experiments/regression/benchmarks.json` were produced by the developing AI agent
(`ai-manual-not-independent`) and are not truth under this protocol.
