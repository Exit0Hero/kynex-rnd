# Defect E attempt 4: corrected independent evaluation (candidate 5a8face, baseline 097fa9a)
Criteria E4-1..E4-8 frozen in the fork's CAMERA_ROADMAP.md at 494ecf8 (record of inputs: 535f6e3). Evaluated by Agent D
(qa-verifier) with experiments/qa/evaluate_e4.sh on the clean worktree of branch candidate/defect-e4 at 5a8face.
Verdict: PASS E4-1..E4-8 (verdict.txt). The first full-check run crashed for lack of memory (exit 134; same crash on the
baseline's api-server tests, see cand/check_full_first_run_crash.txt); the unchanged check run sequentially passed
(cand/check_full_seq.tail.txt). Original FAIL lines are kept in verdict.txt with the dated re-run section.
NOTE: experiments/qa/e4-results (commit 32a4fe9) evaluated a DIFFERENT tree (D:/dev/kynex-anatomy-qa at fdc69c2, 36
unrelated files) and is not evidence about 5a8face.
Fork branches: candidate/defect-e4 (5a8face), dev/defect-e4-integrated (1c4e933 = fix/mobile-camera-foundation local
integration with the QA record). Status: replay-verified, awaiting physical confirmation.
