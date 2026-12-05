# Catalogue-wide measurement audit: real-video evidence (2026-12-06)

Tracking and measurement behaviour only. **Not clinical accuracy.** No angle here has been checked against a goniometer.

## Permanent regression benchmark
`benchmarks.json` + `benchmark.ts`: every real recording becomes a case with its truth from frame review. Run:

```
node benchmark.ts <candidate>/lib/motion/src <original>/lib/motion/src
```

It fails (exit 1) if the candidate:
- miscounts reps;
- leaves the full-rep range;
- gives more fault cues than the truth allows;
- loses measurable time against the baseline;
- lets per-rep peaks disagree across pose models beyond a limit.

Rule-level cases check that a fault rule stays silent on frames reviewed as correct and fires on a frame reviewed as a real fault. The latest output is in `BENCHMARK_RESULT_2026-12-06.txt`. The `SMOOTHER` environment variable sweeps the One Euro filter settings.

| Case | Source | Pose logs |
|---|---|---|
| v1 side shoulder flexion, 7 reps | own recording 1 (the shoulder video of 2026-12-05) | full, lite, heavy, low thresholds, 15 fps, brightened |
| v2 side shoulder flexion, 4 reps (**held-out**: not used to design the shoulder changes) | own recording 2, 17–26 s | full, lite, heavy, 15 fps |
| v2 front shoulder abduction, 5 bilateral raises = 10 arm reps | own recording 2, 8–17.6 s | same |
| side standing knee check (calf-raise 160°, hip-extension 150°) | licensed squat video (CC BY-SA 4.0) | full, lite, heavy |

## Results: candidate (fork 21d44db) vs original upstream main
| | original | candidate |
|---|---|---|
| Exact rep count (14 log-segments) | 11/14 | **14/14** |
| Full reps | 54 | 79 |
| Fault cues where the video shows no fault | 24 | **2** (open issue below) |
| Abduction per-rep peak spread across models | 14.3° (max 23°) | **3.4° (max 6°)** |
| Calf-raise knee check on straight standing legs: frames that fire (full / lite / heavy) | **72/72**, 0/72, 43/72 | 0, 0, 0 |
| Genuine knee bend (~140°) flagged | every model | every model |

**Held-out check of the shoulder-flexion change:** on recording 2 the original gave 14/16 reps, 6 full and 3 false cues; the candidate gave 16/16, 11 full and 0 false cues. The 4 reps peak at about 131–137° in the image plane, which is visibly consistent with the frames: the arm goes up and forward, not overhead. The full-rep threshold is 132°, so full status is a real borderline. It is not a measurement error and the threshold was not changed.

## Exercise by exercise: which plane, and on what evidence
Principle: measure in the image plane only when the movement happens in the image plane **and** a real recording shows that it helps.

| Exercise (view) | Measure | Decision | Evidence |
|---|---|---|---|
| shoulder-flexion (side) | arm elevation, elbow straightness | **image** (b9f5de0) | recording 1; held-out recording 2 |
| shoulder-abduction (front) | arm elevation, elbow straightness | **image**: coronal plane = image plane (165acd7) | recording 2: model spread 14.3° → 3.4°; heavy model's 3D read a visibly symmetric overhead raise as 147° vs 167° (a false asymmetry) |
| calf-raise (side, standing) | knee straightness, 160° | **image** (21d44db) | licensed squat: 3D fired on every straight-standing frame |
| hip-extension (side, standing) | knee straightness, 150° | **image** (21d44db) | same posture; no false cue at 150° in either plane, but the genuine bend is caught with a consistent margin (3D heavy was within 3° of the threshold) |
| forward-bend, back-extension (side) | knee straightness, 150° | **3D, unchanged** | trunk-flexed posture not recorded |
| straight-leg-raise (side, lying) | knee < 160° | **3D, unchanged** | lying posture not recorded; same geometry as calf-raise, so this is the strongest candidate for the next recording |
| sit-to-stand, seated knee extension, hamstring curl (side) | knee angle metric | **3D, unchanged** | straight standing knees read 155–157° in 3D (full model) against targets of about 165°, so full reps may be under-counted. Not changed without a real recording of the exercise. |
| forward-lunge (side) | lead-knee angle | **3D, unchanged** | licensed lunge video inconclusive: kettlebells hide the ankles and the legs swap |
| squat, hip-abduction, marching, elbow curl (front) | knee or elbow bends **toward the camera** | **3D, deliberately** | in the image plane this bend is foreshortened and hidden; a unit test locks this in for hip-abduction |
| hip-extension metric, back-extension, side-bend, neck, calf-raise heel, shrug | already image-based | unchanged | — |

## Other false-correction sources found
1. **Depth noise on straight limbs:** fixed above for 4 exercises.
2. **A hand leaving the frame.** At 13.0 s in recording 2 the hand goes past the frame edge. MediaPipe places the wrist inside the frame (visibility 0.76–0.83), so the existing `uses` gate passes and the elbow reads 41–47°, giving one "keep your elbow straight" cue on 2 of 4 logs. It isn't depth: both planes are wrong. **Not fixed.** The only signal (the elbow at x ≈ 0.97) would be a threshold tuned on one event, which goes against the "no new rejection without evidence" rule. The benchmark tolerates 1 cue so the problem stays visible; framing guidance is the likely real fix.

## Smoothing (One Euro): a single setting or one per exercise?
Swept over all cases (candidate engine):

| setting | failing checks |
|---|---|
| beta 0.05 (original) | 7 |
| beta 0.5 | 5 |
| beta 1 | 2 (side knee rule) |
| **beta 2 (current)** | **0** |
| beta 4 | 2 (extra rep on recording 1) |
| beta 8 | 3 |
| beta 2, minCutoff 0.6 | 2 (side knee rule) |
| beta 2, minCutoff 2.4 | 2 (extra rep) |

Each exercise group fails on both sides of beta 2. That is a shared optimum, so per-exercise betas are **not supported** by the current evidence and would be tuning on noise. Revisit this when holds or fast movements (marching, plank) have recordings.

## MediaPipe configurations
| Model | Headless CPU inference | Detection (recording 2) | Candidate engine on the benchmark |
|---|---|---|---|
| lite | 26–47 ms | 711/720 | all checks pass |
| full (app default) | 43–45 ms | 704/720 | all checks pass |
| heavy | 123–148 ms | 718/720 | all checks pass |

Heavy costs about 3× and gave the *least* reliable 3D readings (largest outliers in every 3D comparison). With image-plane measurement the three models agree within a few degrees, so heavy isn't worth it. Keep full; lite is a credible option for low-end phones (needs on-device timing).

## Fork state
`fix/tracking-regression`: b9f5de0 → 165acd7 (abduction) → 21d44db (knee). Pushed to the fork only. Motion tests 82/82, typecheck passes. Each new test fails on the original engine. Upstream PRs stay draft; no new PR.

## Limits
- Two own recordings of one subject plus one licensed video of a second person. Upper-limb and side-knee standing are covered; seated, lying, holds and the front-view lower body are not.
- Truth comes from visual review, without goniometry. Full/partial calls near thresholds are borderline by nature.
- The recordings are screen-recording crops or web video, not the live camera pipeline.
