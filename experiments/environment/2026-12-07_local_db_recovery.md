# Local development database: incident and recovery (7 Dec 2026)

## What happened
During Phase 4 E2E2 a second dev server instance opened `D:/dev/kynex-wt/pr11/.local-db` while an orphaned earlier
process still had it open (the background shell was stopped, its node child was not). After the orphan was force-stopped,
PGlite reports "could not locate a valid checkpoint record". Cause: two writers on one PGlite directory. Development data
only (fictional test accounts, the owner's test sessions).

## Preserved (not modified)
- `D:/dev/kynex-wt/pr11/.local-db` (damaged original, untouched since).
- `D:/dev/tmp/local-db-backup-2026-12-07` (copy taken after the damage).
- No pg_resetwal run, PostgreSQL not installed (owner's instruction).

## Already exported before the incident (D:/dev/scratch-p2, local only, not committed)
| Session | Export |
|---|---|
| 26da4862 (P3-1, squat 11 of 10) | full report `s.json` |
| Block A set 1 (Original), set 2, set 3, set 3b; Block B B1, B2 | `blockA/*_session.json` and `*_diag.json` (MR5 diagnostics with raw landmarks) |
| 562ecc20, 36f1f270 | `blockA/session_*.json` |
| Patient One overview after set 1 (19 sessions listed, summary only) | `blockA/patient_after_set1.json` |
| Plans | `plan_before.json`, `plan_after.json`, `plan_after2.json`, `blockA/plan_before_blockB.json`, `blockA/plan_blockB.json` |
Recorded videos used for regression are in `experiments/regression/data` (unaffected).

## Only in the damaged database (not exported)
Full reports and movement tracks of the other sessions listed in the overview (e.g. 0772b4c0, 353e0e1e, dbfd204a,
780a1d87, 4a1b9036, 4fd935ef, 64e287e5, 557eba0f, b2e7577c, fa887a1e, e80fc8d4, c2537fef, 51affa49, 8442277e, eae93792,
1d60179b, a7d419f3, a3d30606) and any session after the last export. Evidence documents that cite them keep their
recorded findings; the raw data is recoverable only if the damaged directory can be repaired (owner's decision).

## Restored
- Fresh database `D:/dev/kynex-localdb/dev-2026-12-07` (LOCAL_DB_DIR); test accounts created at start-up.
- Patient One plan: last assigned plan (`blockA/plan_blockB.json`: squat 1 x 8, front camera), start date 7 Dec.
- Patient One must complete onboarding and consent again on the phone (not accepted on anyone's behalf).
- Server on port 3000; HTTPS relay 3443 -> 3000 verified (200).

## Guard (fork commit after 0d1da48)
One process per database directory (lock file with pid), port checked before the database is opened, graceful stop
(`node artifacts/api-server/scripts/dev-stop.mjs <dir>`). Verified: second instance refused (lock and port paths),
graceful stop closes the database and frees the port, restart reads the restored plan; after a hard kill of a single
server the stale lock is replaced and data written before the kill is intact (throwaway database).
