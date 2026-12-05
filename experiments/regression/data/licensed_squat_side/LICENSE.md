# Source and licence

The pose logs in this folder (`full/lite/heavy.json.gz`, kynex-replay-v1) are MediaPipe Pose landmarks derived from:

- **"Squat and Frontal Raise.webm"** by Taco fleur, Wikimedia Commons, https://commons.wikimedia.org/wiki/File:Squat_and_Frontal_Raise.webm
- Licence: **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/)

Changes: the video was decoded frame by frame (640×480, 30 fps) and only body landmarks were kept. No video frames are stored here. The derived data is shared under the same licence (CC BY-SA 4.0).

Other licensed videos reviewed on 2026-12-06 (no data committed):
| File (Wikimedia Commons) | Licence | Outcome |
|---|---|---|
| Forward lunge training.webm | CC BY-SA 4.0 | Split-stance kettlebell lifts, edited multi-angle; kettlebells hide the ankles and the legs swap. Knee angle inconclusive in both planes. |
| Squat - exercise demonstration video.webm | CC BY 3.0 | Rear view, 2 barbell reps; too short. Not used yet. |
| Basic single leg squat.webm | CC BY-SA 4.0 | Side view, small distant subject; no standing phase for the knee check. Not used yet. |
| Implementation-of-expert-systems…stand-to-sit…S3.ogv | CC BY 2.0 | Real stand-to-sit footage; Theora decoding stalled in the headless runner. **Next to try for sit-to-stand.** |
