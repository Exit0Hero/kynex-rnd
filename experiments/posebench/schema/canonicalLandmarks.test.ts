import { test } from "node:test";
import assert from "node:assert/strict";
import { fromMediaPipe33, fromCoco17, fromHalpe26, fromMoveNet, COMMON12, MP33, HALPE26, COCO17, providedJoints } from "./canonicalLandmarks.ts";

const meta = { model: "t", tMs: 0, width: 360, height: 640 };
// kp[i] = [i/100, 1 - i/100, 0.9]: the value encodes the source index so the mapping can be verified.
const mk = (n: number, score = 0.9): [number, number, number][] => Array.from({ length: n }, (_, i) => [i / 100, 1 - i / 100, score]);

test("MediaPipe-33: layout length and index mapping", () => {
  assert.equal(MP33.length, 33);
  const p = fromMediaPipe33(mk(33), meta);
  assert.equal(p.present, true);
  assert.equal(p.points.leftShoulder!.x, 0.11); assert.equal(p.points.rightKnee!.x, 0.26);
  assert.equal(p.points.leftHeel!.x, 0.29); assert.equal(p.points.rightIndexFinger!.x, 0.20);
  assert.equal(p.points.nose!.x, 0);
  assert.equal(p.points.leftBigToe!.approx, true);          // foot_index is only an approximate big toe
  assert.equal(p.points.leftHip!.approx, undefined);
  for (const j of COMMON12) assert.ok(p.points[j], j);
});

test("MediaPipe-33: world coordinates and relative depth carried through", () => {
  const world = Array.from({ length: 33 }, (_, i) => [i, 2 * i, 3 * i] as [number, number, number]);
  const z = Array.from({ length: 33 }, (_, i) => -i / 10);
  const p = fromMediaPipe33(mk(33), { ...meta, world, z });
  assert.deepEqual(p.points.leftKnee!.world, { x: 25, y: 50, z: 75 });
  assert.equal(p.points.leftKnee!.zRel, -2.5);
  // derived midHip world = mean of hips (indices 23, 24)
  assert.deepEqual(p.points.midHip!.world, { x: 23.5, y: 47, z: 70.5 });
});

test("COCO-17 (RTMPose body7 / RTMO): 17 joints, no feet, derived points", () => {
  const p = fromCoco17(mk(17), { ...meta, confKind: "simcc_max" });
  assert.equal(Object.keys(p.points).filter(k => !p.points[k as keyof typeof p.points]!.derived).length, 17);
  assert.equal(p.points.leftHeel, undefined);               // absent, never zero-filled
  assert.equal(p.points.rightAnkle!.x, 0.16);
  assert.equal(p.points.midShoulder!.derived, true);
  assert.ok(Math.abs(p.points.midShoulder!.x - (0.05 + 0.06) / 2) < 1e-12);
  assert.equal(p.points.neck!.derived, true);
  assert.equal(p.threshold, 0.3);
});

test("Halpe-26: feet and headTop mapped, Halpe neck/hip not taken as raw points", () => {
  assert.equal(HALPE26.length, 26);
  const p = fromHalpe26(mk(26), meta);
  assert.equal(p.points.headTop!.x, 0.17);
  assert.equal(p.points.leftBigToe!.x, 0.20); assert.equal(p.points.rightSmallToe!.x, 0.23);
  assert.equal(p.points.leftHeel!.x, 0.24); assert.equal(p.points.rightHeel!.x, 0.25);
  assert.equal(p.points.leftBigToe!.approx, undefined);
  assert.equal(p.points.midHip!.derived, true);              // recomputed from hips, not Halpe index 19
  assert.ok(Math.abs(p.points.midHip!.x - (0.11 + 0.12) / 2) < 1e-12);
});

test("COCO-17 layout prefix is shared by Halpe-26; MoveNet [y,x,s] is swapped", () => {
  assert.deepEqual(HALPE26.slice(0, 17), COCO17);
  const raw = mk(17).map(([a, b, s]) => [a, b, s] as [number, number, number]); // treat as y,x,s
  const p = fromMoveNet(raw, meta);
  assert.equal(p.points.leftHip!.y, 0.11); assert.equal(p.points.leftHip!.x, 0.89);
  assert.equal(p.confKind, "movenet_score");
});

test("missing person = present:false with no points (a miss stays in the stream)", () => {
  for (const p of [fromMediaPipe33(null, meta), fromCoco17(null, { ...meta, confKind: "movenet_score" }), fromHalpe26(null, meta)]) {
    assert.equal(p.present, false); assert.deepEqual(p.points, {});
  }
});

test("low confidence is flagged, not dropped; per-family thresholds differ", () => {
  const p = fromMediaPipe33(mk(33, 0.4), meta);
  assert.equal(p.points.leftWrist!.lowConf, true); assert.equal(p.threshold, 0.5);
  const q = fromHalpe26(mk(26, 0.4), meta);
  assert.equal(q.points.leftWrist!.lowConf, false); assert.equal(q.threshold, 0.3);
});

test("coverage: canonical joints each adapter can provide", () => {
  assert.equal(providedJoints(MP33).length, 27);   // 33 minus 6 unmapped face points (eye inner/outer, mouth)
  assert.equal(providedJoints(COCO17).length, 17);
  assert.equal(providedJoints(HALPE26).length, 24); // 17 + headTop + 6 foot points
});
