/**
 * Proposed model-independent canonical landmark schema for the Kynex movement engine (PROPOSAL, isolated in
 * D:/dev/posebench; not wired into the app). Goal: the engine reasons about anatomical points with explicit
 * provenance and quality, never about a model's raw index list.
 *
 * Design rules
 *  - Only anatomical points a model actually estimates are emitted; a point a model does not output is ABSENT
 *    (undefined), never zero or a guessed copy. Derived points (mid-hip, mid-shoulder, neck) are flagged `derived`.
 *  - Coordinates: image space normalised to [0,1] of the frame actually given to the model (x right, y down),
 *    plus optional metric 3D (`world`, metres, hip-centred, y down) only when the model provides it.
 *  - `conf` is the model's own score mapped to [0,1]; `confKind` says what it is (they are NOT comparable across
 *    models; each adapter states its recommended threshold in `thresholds`).
 *  - Left/right are the SUBJECT's anatomical left/right, as the source model labels them.
 */

export type Side = "left" | "right";

export type CanonicalJoint =
  | "nose" | "leftEye" | "rightEye" | "leftEar" | "rightEar"
  | "leftShoulder" | "rightShoulder" | "leftElbow" | "rightElbow" | "leftWrist" | "rightWrist"
  | "leftHip" | "rightHip" | "leftKnee" | "rightKnee" | "leftAnkle" | "rightAnkle"
  | "leftHeel" | "rightHeel" | "leftBigToe" | "rightBigToe" | "leftSmallToe" | "rightSmallToe"
  | "leftIndexFinger" | "rightIndexFinger" | "leftPinky" | "rightPinky" | "leftThumb" | "rightThumb"
  | "headTop"
  // derived (computed by the adapter, flagged derived=true)
  | "midShoulder" | "midHip" | "neck";

/** The 12 joints every candidate model provides: the common subset used by the benchmark (C4). */
export const COMMON12: readonly CanonicalJoint[] = [
  "leftShoulder", "rightShoulder", "leftElbow", "rightElbow", "leftWrist", "rightWrist",
  "leftHip", "rightHip", "leftKnee", "rightKnee", "leftAnkle", "rightAnkle",
] as const;

export type ConfKind = "mp_visibility" | "movenet_score" | "simcc_max" | "rtmo_score";

export interface CanonicalPoint {
  x: number;            // normalised image x in [0,1] (may fall slightly outside for off-frame estimates)
  y: number;            // normalised image y
  conf: number;         // model score, [0,1]
  /** MediaPipe only: relative depth, same scale as x, hip-centred; NOT metric. */
  zRel?: number;
  /** Metric 3D (metres, hip-centred) when the model provides it (MediaPipe world landmarks). */
  world?: { x: number; y: number; z: number };
  derived?: boolean;    // true for midHip / midShoulder / neck
  /** true when the source landmark is only an approximate match for the canonical name (MediaPipe foot_index -> big toe). */
  approx?: boolean;
  /** true when the source model labels this point but conf < the model's threshold. */
  lowConf?: boolean;
}

export interface CanonicalPose {
  schema: "kynex-canonical-pose-v0";
  model: string;                     // e.g. "mediapipe-pose-full@0.10.x", "rtmpose-s-halpe26"
  confKind: ConfKind;
  threshold: number;                 // model's recommended keypoint threshold
  tMs: number;                       // frame timestamp
  frame: { width: number; height: number };
  present: boolean;                  // false = model returned no person (a MISS, keep it in the stream)
  points: Partial<Record<CanonicalJoint, CanonicalPoint>>;
}

export const THRESHOLDS: Record<ConfKind, number> = {
  mp_visibility: 0.5, movenet_score: 0.3, simcc_max: 0.3, rtmo_score: 0.3,
};

// ---------------------------------------------------------------- source layouts
export const MP33: readonly (CanonicalJoint | null)[] = [
  "nose", null, "leftEye", null, null, "rightEye", null, "leftEar", "rightEar", null, null,
  "leftShoulder", "rightShoulder", "leftElbow", "rightElbow", "leftWrist", "rightWrist",
  "leftPinky", "rightPinky", "leftIndexFinger", "rightIndexFinger", "leftThumb", "rightThumb",
  "leftHip", "rightHip", "leftKnee", "rightKnee", "leftAnkle", "rightAnkle",
  "leftHeel", "rightHeel", "leftBigToe", "rightBigToe", // MP "foot_index" = foot tip, approximates the big toe (flagged approx)
];
const APPROX_MP = new Set<number>([31, 32]);

export const COCO17: readonly CanonicalJoint[] = [
  "nose", "leftEye", "rightEye", "leftEar", "rightEar", "leftShoulder", "rightShoulder",
  "leftElbow", "rightElbow", "leftWrist", "rightWrist", "leftHip", "rightHip",
  "leftKnee", "rightKnee", "leftAnkle", "rightAnkle",
];

/** Halpe-26 = COCO-17 + head, neck, hip(centre), feet. head/neck/hip are not mapped as raw anatomical points
 *  (Halpe "head" = top of head -> headTop, a genuinely extra point; "neck"/"hip" are dataset conventions; we recompute midHip/neck ourselves for model independence). */
export const HALPE26: readonly (CanonicalJoint | null)[] = [
  ...COCO17, "headTop", null, null,
  "leftBigToe", "rightBigToe", "leftSmallToe", "rightSmallToe", "leftHeel", "rightHeel",
];

// ---------------------------------------------------------------- adapters
type Triple = [number, number, number]; // x, y (normalised), score

function addDerived(pose: CanonicalPose): CanonicalPose {
  const p = pose.points;
  const mid = (a?: CanonicalPoint, b?: CanonicalPoint): CanonicalPoint | undefined =>
    a && b ? {
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, conf: Math.min(a.conf, b.conf), derived: true,
      world: a.world && b.world ? { x: (a.world.x + b.world.x) / 2, y: (a.world.y + b.world.y) / 2, z: (a.world.z + b.world.z) / 2 } : undefined,
    } : undefined;
  const ms = mid(p.leftShoulder, p.rightShoulder), mh = mid(p.leftHip, p.rightHip);
  if (ms) { p.midShoulder = ms; p.neck = { ...ms }; }
  if (mh) p.midHip = mh;
  return pose;
}

function fromLayout(layout: readonly (CanonicalJoint | null)[], kp: Triple[] | null, meta: {
  model: string; confKind: ConfKind; tMs: number; width: number; height: number;
  world?: [number, number, number][]; zRel?: number[]; approx?: Set<number>;
}): CanonicalPose {
  const threshold = THRESHOLDS[meta.confKind];
  const pose: CanonicalPose = {
    schema: "kynex-canonical-pose-v0", model: meta.model, confKind: meta.confKind, threshold,
    tMs: meta.tMs, frame: { width: meta.width, height: meta.height }, present: !!kp, points: {},
  };
  if (!kp) return pose;
  layout.forEach((name, i) => {
    if (!name || !kp[i]) return;
    const [x, y, c] = kp[i];
    const pt: CanonicalPoint = { x, y, conf: c, lowConf: c < threshold };
    if (meta.zRel) pt.zRel = meta.zRel[i];
    if (meta.approx?.has(i)) pt.approx = true;
    if (meta.world) { const w = meta.world[i]; pt.world = { x: w[0], y: w[1], z: w[2] }; }
    pose.points[name] = pt;
  });
  return addDerived(pose);
}

/** MediaPipe Pose Landmarker (33): kp = [x, y, visibility]; world = poseWorldLandmarks; z = landmark.z */
export const fromMediaPipe33 = (kp: Triple[] | null, m: { model: string; tMs: number; width: number; height: number;
  world?: [number, number, number][]; z?: number[] }) =>
  fromLayout(MP33, kp, { ...m, confKind: "mp_visibility", zRel: m.z, approx: APPROX_MP });

/** Any COCO-17 model (MoveNet, RTMPose body7, RTMO). MoveNet raw output is [y, x, s]: swap before calling. */
export const fromCoco17 = (kp: Triple[] | null, m: { model: string; tMs: number; width: number; height: number; confKind: ConfKind }) =>
  fromLayout(COCO17, kp, m);

/** RTMPose Halpe-26 (body + heels/toes). */
export const fromHalpe26 = (kp: Triple[] | null, m: { model: string; tMs: number; width: number; height: number }) =>
  fromLayout(HALPE26, kp, { ...m, confKind: "simcc_max" });

/** MoveNet single-pose raw output is 17 x [y, x, score]; this swaps to [x, y, score] and uses the COCO-17 layout. */
export const fromMoveNet = (raw: Triple[] | null, m: { model: string; tMs: number; width: number; height: number }) =>
  fromCoco17(raw ? raw.map(([y, x, s]): Triple => [x, y, s]) : null, { ...m, confKind: "movenet_score" });

/** Names a model actually provides through its adapter (what a consumer may rely on). */
export const providedJoints = (layout: readonly (CanonicalJoint | null)[]): CanonicalJoint[] =>
  layout.filter((n): n is CanonicalJoint => !!n);
