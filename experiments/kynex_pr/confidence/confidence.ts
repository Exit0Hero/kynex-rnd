/**
 * PR #1 (candidate) — Landmark confidence for Kynex's motion engine.
 *
 * WHAT: a per-joint "soft confidence" = MediaPipe visibility, down-weighted ONLY when a joint
 * jumps far from where its own recent velocity predicted it (a "visible but teleported" bad
 * detection). On clean, smoothly-moving input it returns the raw visibility UNCHANGED.
 *
 * WHY THIS IS A SAFE FIRST PR (regression guarantee):
 *   Kynex's tracker currently gates a joint on `visibility >= minVisibility`
 *   (lib/motion/src/tracker.ts, visibility gate). This module changes that to
 *   `softConfidence >= minVisibility`. Because softConfidence === visibility on every clean frame
 *   (proven in confidence.test.ts), integrating it is a NO-OP on normal input and can only differ
 *   on spike frames (where down-weighting a bad detection is the desired behaviour). It adds no
 *   dependencies, no new landmark types, and does not touch rep/ROM/fault logic.
 *
 * KYNEX INTEGRATION POINT (for the PR, once authorised):
 *   - add this file as lib/motion/src/confidence.ts (uses the existing PoseFrame type).
 *   - in tracker.ts, hold one LandmarkConfidence per tracker; each frame compute conf = lc.update(f)
 *     and replace the raw-visibility check in the visibility gate with conf[i].
 *   This mirrors experiments/cv_improvements (validated) and is independently owned (not Kynex code).
 *
 * Types below match Kynex lib/motion/src/types.ts (Pt/PoseFrame). In the PR, import from "./types.ts".
 */
export interface Pt { x: number; y: number; z: number; visibility: number }
export interface PoseFrame { t: number; aspect: number; image: Pt[]; world: Pt[] }

const inFrame = (p: Pt): boolean => !!p && p.x > -0.02 && p.x < 1.02 && p.y > -0.02 && p.y < 1.02;

export interface ConfidenceOptions {
  /** Residual (normalised image units) tolerated as normal motion before any down-weighting. */
  tolerate?: number;
  /** Residual span over which confidence ramps from full to zero. */
  span?: number;
}

export class LandmarkConfidence {
  private last = new Map<number, { x: number; y: number; t: number; vx: number; vy: number }>();
  private readonly tolerate: number;
  private readonly span: number;
  constructor(o: ConfidenceOptions = {}) {
    this.tolerate = o.tolerate ?? 0.08;
    this.span = o.span ?? 0.15;
  }
  /** Returns per-landmark soft confidence (same length/order as frame.image). */
  update(f: PoseFrame): number[] {
    const out = new Array(f.image.length).fill(0);
    for (let i = 0; i < f.image.length; i++) {
      const p = f.image[i];
      const vis = inFrame(p) ? (p.visibility ?? 1) : 0;
      const h = this.last.get(i);
      let rf = 1; // residual factor (1 = trusted)
      if (h) {
        const dt = Math.max((f.t - h.t) / 1000, 1e-3);
        const predX = h.x + h.vx * dt, predY = h.y + h.vy * dt;   // velocity-extrapolated position
        const resid = Math.hypot(p.x - predX, p.y - predY);        // deviation from prediction
        rf = resid <= this.tolerate ? 1 : Math.max(0, 1 - (resid - this.tolerate) / this.span);
        // Only let a TRUSTED reading update the velocity model; a spike must not poison it,
        // so the joint recovers immediately once it returns to its real track.
        if (inFrame(p) && rf > 0.5) this.last.set(i, { x: p.x, y: p.y, t: f.t, vx: (p.x - h.x) / dt, vy: (p.y - h.y) / dt });
      } else if (inFrame(p)) {
        this.last.set(i, { x: p.x, y: p.y, t: f.t, vx: 0, vy: 0 });
      }
      out[i] = vis * rf;
    }
    return out;
  }
  reset(): void { this.last.clear(); }
}
