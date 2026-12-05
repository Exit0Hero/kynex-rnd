/**
 * Regression test of the confidence seam against KYNEX'S ACTUAL ENGINE.
 *
 * Imports the real geometry.visibility() / geometry.hiddenLandmarks() from a local Kynex
 * checkout (path in env KYNEX_SRC, e.g. .../kynex/lib/motion/src) and proves that our
 * confidence-aware supersets in ./integration.ts return IDENTICAL results to the stock
 * functions on clean frames — so wiring confidence into the gate cannot regress Kynex.
 *
 * Run:  KYNEX_SRC=/path/to/kynex/lib/motion/src node --test kynex-regression.test.ts
 * If KYNEX_SRC is unset or the files are missing, the against-engine tests SKIP with a notice
 * (we never copy Kynex source into this repo; the test needs a user-provided clone).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { LandmarkConfidence, type PoseFrame, type Pt } from "./confidence.ts";
import * as seam from "./integration.ts";

const SRC = process.env.KYNEX_SRC;
const geomPath = SRC ? join(SRC, "geometry.ts") : "";
const haveKynex = !!SRC && existsSync(geomPath);
// Kynex's actual exported gate functions (typed loosely to avoid importing its .ts types here).
let kynex: { visibility: Function; hiddenLandmarks: Function } | null = null;
if (haveKynex) kynex = (await import(pathToFileURL(geomPath).href)) as any;

// Kynex lower-body landmark indices (BlazePose): hip/knee/ankle, both sides. The squat gate set.
const REQ = [23, 24, 25, 26, 27, 28];
const N = 33;

function blankFrame(t: number): PoseFrame {
  const image: Pt[] = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
  return { t, aspect: 0.75, image, world: image };
}
// A realistic clean squat frame: required joints present, jittering within tolerance, descending.
function cleanFrame(t: number, phase: number): PoseFrame {
  const f = blankFrame(t);
  const drop = 0.12 * Math.sin(phase);            // smooth vertical travel of a squat
  const place: Record<number, [number, number, number]> = {
    23: [0.44, 0.52 + drop, 0.82], 24: [0.56, 0.52 + drop, 0.80],
    25: [0.43, 0.68 + drop, 0.74], 26: [0.57, 0.68 + drop, 0.72],
    27: [0.42, 0.86 + drop, 0.66], 28: [0.58, 0.86 + drop, 0.64],
  };
  for (const i of REQ) {
    const [x, y, v] = place[i];
    f.image[i] = { x: x + (Math.random() - 0.5) * 0.004, y: y + (Math.random() - 0.5) * 0.004, z: 0, visibility: v };
  }
  return f;
}

const DT = 1000 / 30;

test("against ACTUAL Kynex geometry.visibility: conf omitted is byte-identical", { skip: !haveKynex && "set KYNEX_SRC to a Kynex checkout's lib/motion/src" }, () => {
  for (let k = 0; k < 120; k++) {
    const f = cleanFrame(k * DT, k * 0.1);
    assert.equal(seam.visibility(f, REQ), kynex!.visibility(f, REQ), `frame ${k}: visibility(no conf) must equal stock`);
  }
});

test("against ACTUAL Kynex geometry.hiddenLandmarks: conf omitted is byte-identical", { skip: !haveKynex && "set KYNEX_SRC" }, () => {
  for (let k = 0; k < 120; k++) {
    const f = cleanFrame(k * DT, k * 0.1);
    assert.deepEqual(seam.hiddenLandmarks(f, REQ), kynex!.hiddenLandmarks(f, REQ), `frame ${k}: hiddenLandmarks(no conf) must equal stock`);
  }
});

test("against ACTUAL Kynex engine: confidence-aware gate === stock on EVERY clean frame (no-op)", { skip: !haveKynex && "set KYNEX_SRC" }, () => {
  const lc = new LandmarkConfidence();
  let diverged = 0;
  for (let k = 0; k < 300; k++) {
    const f = cleanFrame(k * DT, k * 0.08);
    const conf = lc.update(f);
    const vMine = seam.visibility(f, REQ, conf), vStock = kynex!.visibility(f, REQ);
    const hMine = seam.hiddenLandmarks(f, REQ, 0.2, conf), hStock = kynex!.hiddenLandmarks(f, REQ, 0.2);
    if (Math.abs(vMine - vStock) > 1e-12 || JSON.stringify(hMine) !== JSON.stringify(hStock)) diverged++;
  }
  assert.equal(diverged, 0, `confidence-aware gate diverged from Kynex on ${diverged}/300 clean frames (must be 0)`);
});

test("against ACTUAL Kynex engine: a spike is additionally hidden by confidence (desired divergence)", { skip: !haveKynex && "set KYNEX_SRC" }, () => {
  const lc = new LandmarkConfidence();
  for (let k = 0; k < 10; k++) lc.update(cleanFrame(k * DT, k * 0.08));   // warm up the velocity model
  // Build a spike frame: left knee (25) teleports but keeps high raw visibility.
  const f = cleanFrame(10 * DT, 10 * 0.08);
  f.image[25] = { x: 0.1, y: 0.1, z: 0, visibility: 0.74 };
  const conf = lc.update(f);
  const hStock = kynex!.hiddenLandmarks(f, REQ, 0.2) as number[];
  const hMine = seam.hiddenLandmarks(f, REQ, 0.2, conf);
  assert.ok(!hStock.includes(25), "stock Kynex does NOT hide the teleported-but-visible knee (the gap we close)");
  assert.ok(hMine.includes(25), "confidence-aware gate hides the spiked knee, so the gate skips the bad frame");
});
