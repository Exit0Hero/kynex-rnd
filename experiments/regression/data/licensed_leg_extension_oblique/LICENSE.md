# Source and licence

Derived data only: MediaPipe PoseLandmarker landmark logs (kynex-replay-v1, gzip). No video or images are stored here.
Under CC BY-SA 4.0 these derived logs are shared under the same licence.

Source: Wikimedia Commons, "File:Leg extension exercise demonstration.webm", author "Your Move" (own work).
Licence: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).

Changes: decoded at 480x854 (portrait), all 463 frames (25 fps), MediaPipe tasks-vision 1.2.3 (full, lite, heavy).
Timestamps `t` are source-video milliseconds.

Content (frame review): one person on a leg-extension machine, camera oblique (about halfway between front and
side), 4 knee extensions (tops at ~1.3, ~5.8, ~10.3, ~15 s) with a near-straight knee at the top, no hold.
Backrest reclined (machine), so "leaning back" is the machine's posture, not reviewed as a fault.
The left shoulder is at the frame edge (x = 0.96), so the app's placement box would not accept this framing.
