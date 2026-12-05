/**
 * Regression + behaviour tests for the confidence PR module.
 * Run: node --test confidence.test.ts   (Node >=22.18)
 *
 * The decisive test is REGRESSION-1: on clean input, softConfidence === visibility, so swapping
 * Kynex's visibility gate for this module changes nothing on normal frames (cannot regress Kynex).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { LandmarkConfidence, type PoseFrame, type Pt } from "./confidence.ts";

const DT = 1000 / 30;
function frame(t: number, pts: Partial<Pt>[]): PoseFrame {
  const image = pts.map(p => ({ x: p.x ?? 0.5, y: p.y ?? 0.5, z: 0, visibility: p.visibility ?? 1 }));
  return { t, aspect: 0.75, image, world: image };
}

test("REGRESSION-1: clean STATIC input -> softConfidence === visibility (no-op vs Kynex gate)", () => {
  const lc = new LandmarkConfidence();
  for (let k = 0; k < 20; k++) {
    const vis = [0.9, 0.6, 0.3, 0.51];
    const out = lc.update(frame(k * DT, vis.map((v, i) => ({ x: 0.4 + 0.05 * i, y: 0.5, visibility: v }))));
    for (let i = 0; i < vis.length; i++) assert.ok(Math.abs(out[i] - vis[i]) < 1e-9, `joint ${i}: ${out[i]} != ${vis[i]}`);
  }
});

test("REGRESSION-2: clean FAST-but-SMOOTH motion -> still === visibility (velocity tracks it)", () => {
  const lc = new LandmarkConfidence();
  let x = 0.1;
  for (let k = 0; k < 18; k++) {
    x += 0.04; // fast, constant-velocity sweep (per-frame step 0.04 > the 0.08 tolerance over 2 frames) but smooth; stays on-screen (max x = 0.82)
    const out = lc.update(frame(k * DT, [{ x, y: 0.5, visibility: 0.9 }]));
    if (k >= 2) assert.ok(Math.abs(out[0] - 0.9) < 1e-6, `fast-smooth frame ${k}: conf ${out[0]} should equal visibility 0.9`);
  }
});

test("SPIKE: a 'visible but teleported' joint is down-weighted below the clinical floor", () => {
  const lc = new LandmarkConfidence();
  lc.update(frame(0, [{ x: 0.5, y: 0.5, visibility: 0.95 }]));
  lc.update(frame(DT, [{ x: 0.52, y: 0.52, visibility: 0.95 }]));
  const teleport = lc.update(frame(2 * DT, [{ x: 0.1, y: 0.1, visibility: 0.95 }]))[0]; // same high visibility, huge jump
  assert.ok(teleport < 0.95, `teleport conf ${teleport} should be < raw visibility 0.95`);
  assert.ok(teleport < 0.5, `teleport conf ${teleport} should drop below the 0.5 clinical floor`);
});

test("OFF-FRAME: a landmark outside the image gets zero confidence", () => {
  const lc = new LandmarkConfidence();
  const out = lc.update(frame(0, [{ x: 1.3, y: 0.5, visibility: 0.9 }]));
  assert.equal(out[0], 0);
});

test("RECOVERY: after a spike, a joint returning to its track regains full confidence", () => {
  const lc = new LandmarkConfidence();
  lc.update(frame(0, [{ x: 0.5, y: 0.5, visibility: 0.9 }]));
  lc.update(frame(DT, [{ x: 0.52, y: 0.5, visibility: 0.9 }]));
  lc.update(frame(2 * DT, [{ x: 0.1, y: 0.1, visibility: 0.9 }]));   // spike
  lc.update(frame(3 * DT, [{ x: 0.54, y: 0.5, visibility: 0.9 }]));  // back near track
  const rec = lc.update(frame(4 * DT, [{ x: 0.56, y: 0.5, visibility: 0.9 }]))[0];
  assert.ok(Math.abs(rec - 0.9) < 1e-6, `recovered conf ${rec} should return to visibility 0.9`);
});
