/**
 * PR #1 — proposed Kynex integration seam for landmark confidence.
 *
 * These are confidence-aware supersets of Kynex's existing gate functions
 *   geometry.visibility(f, ids)         (lib/motion/src/geometry.ts:137)
 *   geometry.hiddenLandmarks(f, ids,min) (lib/motion/src/geometry.ts:165)
 * with ONE added optional trailing parameter: `conf?` — a per-landmark soft-confidence
 * array from LandmarkConfidence.update(f).
 *
 * BACKWARD-COMPATIBILITY GUARANTEE (two layers, both proven in kynex-regression.test.ts
 * against Kynex's ACTUAL geometry.ts):
 *   1. `conf` omitted  -> byte-identical to the stock function (pure signature extension).
 *   2. `conf` provided but equal to the raw per-joint visibility (true on every CLEAN frame,
 *      because soft confidence === visibility when a joint tracks its own velocity) -> also
 *      byte-identical. The result can only differ on a "visible-but-teleported" spike frame,
 *      where the bad joint is down-weighted below the hidden threshold and the frame is skipped
 *      — the desired behaviour.
 *
 * PR shape once authorised (minimal diff, no new files needed in Kynex if folded in):
 *   - add the optional `conf?` parameter to visibility()/hiddenLandmarks() in geometry.ts
 *     (bodies become the two functions below);
 *   - in Tracker, hold one `LandmarkConfidence` (reset in reset()), compute
 *     `const conf = this.conf.update(f)` once per frame in step(), and pass `conf` to the two
 *     gate calls at tracker.ts:404 and :407. Nothing else changes.
 *
 * This file imports only from ./confidence.ts (our own module) — never from Kynex — so it is
 * independently owned and carries no Kynex source.
 */
import type { Pt, PoseFrame } from "./confidence.ts";

// Kynex's exact in-frame predicate (geometry.ts:142 / :168), replicated so behaviour matches.
const inFrame = (p: Pt): boolean => !!p && p.x > -0.02 && p.x < 1.02 && p.y > -0.02 && p.y < 1.02;

/** Per-joint gate term: raw visibility, further limited by soft confidence when supplied. */
function term(p: Pt, i: number, conf?: number[]): number {
  const base = inFrame(p) ? (p.visibility ?? 1) : 0;
  // conf[i] <= base always (confidence only ever down-weights), so Math.min === conf[i] when
  // supplied; written as min so an absent/NaN conf entry can never RAISE the stock value.
  return conf ? Math.min(base, conf[i] ?? base) : base;
}

/** Confidence-aware form of Kynex geometry.visibility(). `conf` omitted/clean => identical. */
export function visibility(f: PoseFrame, ids: number[], conf?: number[]): number {
  if (ids.length === 0) return 1;
  let sum = 0;
  for (const i of ids) sum += term(f.image[i], i, conf);
  return sum / ids.length;
}

/** Confidence-aware form of Kynex geometry.hiddenLandmarks(). `conf` omitted/clean => identical. */
export function hiddenLandmarks(f: PoseFrame, ids: number[], min = 0.2, conf?: number[]): number[] {
  return ids.filter((i) => term(f.image[i], i, conf) < min);
}
