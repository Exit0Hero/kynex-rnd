# Phase 3 (movement intelligence) research scripts

- `regress.ts <engine src> <out.json> [--no-planted-feet]`: replays 36 saved landmark logs (Mendeley development-split
  squats; the owner's 5 Dec arm recordings, which stay in this private repository) through an experimental-engine
  checkout. Sealed subjects (009, 015, 023, 024, 026) are refused.
- `compare.ts <before> <after>`: per-rep counting comparison (exit 1 on any difference).
- `check_analysis.ts <out.json>`: checks the per-rep analysis (CAMERA_ROADMAP.md DF2, PH1, TR1, CF1) and lists
  form-only non-counted reps, low-confidence reps and side flags.
- `analysis/`: read-only analyses of saved phone diagnostics (skeleton age and lag, start-up, abduction raise
  episodes, feet travel per squat rep). Phone diagnostics themselves are not committed.

Replay checks engine behaviour on recordings. No ground truth is used; nothing here is accuracy or clinical evidence.
