# Source and licence

Derived data only: MediaPipe PoseLandmarker landmark logs (kynex-replay-v1, gzip). No video or images are stored here.

Source: "A Multi-View Raw Video Dataset of Seven Fitness Exercises with Good/Bad Form Labels", Version 2,
Mendeley Data, DOI 10.17632/kgbb3yn47p.2. Contributors: Duddela Sai Prashanth, Priya Kamath, Rakshith Bhandary,
S Ashlesh Pai, Pratham PN, Advith P, Abhishek Mashetty. Licence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

Changes: videos `subject_0NN_squat_<good|bad>_<front|diagonal|side>.mp4` were decoded at 640 px long side, run through
MediaPipe tasks-vision 1.2.3 (VIDEO mode, `full` and `lite` models), and the landmarks saved as
`sq_0NN_<quality>_<view>_<model>.json.gz`. Timestamps `t` are source-video milliseconds.

Status (audit 2026-12-06): all subjects in this folder (001, 010-014, 016-022) are DEVELOPMENT data. The earlier
"held-out" label is retracted (see ../../audit_2026-12-06/AUDIT.md). Rep references for these logs were automatic
(hip-height counter), not reviewed ground truth.
(This licence file was added at the audit commit; the logs were produced on 2026-12-06 without one.)
