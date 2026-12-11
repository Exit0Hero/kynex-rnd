#!/bin/bash
# 3 lanes x 4 ORT threads (spinning off) on a 12-thread CPU. Full run once per model; repeatability (C6) re-run
# with --tag _rep2 on one clip per view (sq_013_good_front, sq_018_good_diagonal, sq_021_bad_side).
cd D:/dev/posebench
REP=sq_013_good_front,sq_018_good_diagonal,sq_021_bad_side
lane(){ for m in "$@"; do ./.venv/Scripts/python scripts/run_models.py $m --threads 4 > logs/$m.log 2>&1;
        ./.venv/Scripts/python scripts/run_models.py $m --threads 4 --tag _rep2 --clips $REP > logs/${m}_rep2.log 2>&1; done; }
lane rtmo_s &
lane mp_full mp_lite mp_heavy &
lane rtmpose_s_body7 movenet_lightning movenet_thunder rtmpose_s_halpe26 rtmpose_m_body7 rtmpose_m_halpe26 &
wait; echo ALLDONE > logs/ALLDONE
