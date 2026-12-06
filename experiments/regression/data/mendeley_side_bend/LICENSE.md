# Source and licence

Derived data only: MediaPipe PoseLandmarker landmark logs (kynex-replay-v1, gzip). No video or images are stored here.

Source: "A Multi-View Raw Video Dataset of Seven Fitness Exercises with Good/Bad Form Labels", Version 2,
Mendeley Data, DOI 10.17632/kgbb3yn47p.2. Contributors: Duddela Sai Prashanth, Priya Kamath, Rakshith Bhandary,
S Ashlesh Pai, Pratham PN, Advith P, Abhishek Mashetty. Licence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

Changes: videos `subject_00N_abs_<good|bad>_<front|diagonal>.mp4` (standing dumbbell side bend) were decoded at
640 px long side, run through MediaPipe tasks-vision 1.2.3 (VIDEO mode, `full` and `lite` models), and the
landmarks saved as `sb_00N_<quality>_<view>_<model>.json.gz`. Timestamps `t` are source-video milliseconds.

Split: subjects 001-004 = development (used to design the side-lean rule), 005-008 = held-out validation.
Missing: subject_007 bad front and subject_008 bad diagonal (source files are truncated, no moov atom).
"Good"/"bad" are the dataset's own labels: "good" = clean lateral bend, "bad" = bend mixed with forward flexion.
Every rep in both is a genuine sideways trunk bend of roughly 15-50 degrees.
