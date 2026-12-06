# Source and licence

Derived data only: MediaPipe PoseLandmarker landmark logs (kynex-replay-v1, gzip). No video or images are stored here.

Source: Wikimedia Commons, "File:Implementation-of-expert-systems-to-support-the-functional-evaluation-of-stand-to-sit-activity-1475-925X-13-98-S3.ogv",
supplementary video of Junkes-Cunha M, Cardozo G, Boos C, de Azevedo F (BioMedical Engineering OnLine 13:98).
Licence: CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/).

Changes: the original is Theora (.ogv), which headless Chromium cannot decode; Wikimedia's own 480p VP9 WebM
transcode of the same file was used. The recording is a screen capture of assessment software; the side-view
video panel (x 30-300, y 30-420 px) was cropped, upscaled 2x and sampled at 12.5 fps, then run through
MediaPipe tasks-vision 1.2.3 (full, lite). Timestamps `t` are source-video milliseconds.

Content (review of 1 s / 0.16 s frame sheets + standing/seated timeline): one person, side view, 15 cycles of
standing -> sitting on a bench. Sitting down is played continuously; the clip then jumps back to standing
(it loops), so the rising phase is NOT a natural movement. Usable for standing / seated knee readings and
rep counting of stand-up phases, not for rising-speed or rising-form analysis.
