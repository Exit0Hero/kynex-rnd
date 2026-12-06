// Self-tests for the protocol-v1 harness: node --test tools/selftest.test.ts
// Synthetic truth and engine events with hand-computed answers. They test the harness, not an engine.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { matchReps, recordingMetrics, aggregate, verdict, validateCriteria, verifyFreeze, baselineBetter, sha256,
  type TruthRep, type Truth, type EngineRun } from "./lib.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const criteria = () => JSON.parse(readFileSync(join(ROOT, "criteria/criteria.v1.json"), "utf8"));
const rep = (s: number, e: number, o: Partial<TruthRep> = {}): TruthRep =>
  ({ start_ms: s, end_ms: e, side: null, completed: true, end_position_reached: "yes", form_fault: "no", ...o });
const eng = (s: number, e: number, full = true, side: string | null = null) => ({ startMs: s, endMs: e, side, full });
const truth = (reps: TruthRep[], outside: "none" | "some" | "unsure" = "none"): Truth => ({ recording_id: "x", truth_source: "independent-manual",
  reviewer: { id: "r", kind: "human", declaration: "d" }, reviewed_at: "", package_sha256: "", video_sha256: "", exercise_confirmed: "squat", faults_outside_reps: outside, reps });

test("matching: exact hits, a miss and a spurious rep", () => {
  const m = matchReps([rep(0, 2000), rep(3000, 5000), rep(6000, 8000)], [eng(100, 1900), eng(3100, 4900), eng(9000, 9800)], 500);
  assert.deepEqual([m.tp, m.fp, m.fn], [2, 1, 1]);
});
test("matching is one-to-one: two engine reps inside one truth rep = 1 TP + 1 FP", () => {
  const m = matchReps([rep(0, 4000)], [eng(0, 1500), eng(2000, 3800)], 500);
  assert.deepEqual([m.tp, m.fp, m.fn], [1, 1, 0]);
});
test("tolerance: a midpoint 400 ms after the truth rep matches; 600 ms does not", () => {
  assert.equal(matchReps([rep(0, 1000)], [eng(1000, 1800)], 500).tp, 1);
  assert.equal(matchReps([rep(0, 1000)], [eng(1000, 2200)], 500).tp, 0);
});
test("sides must agree when both are given", () => {
  assert.equal(matchReps([rep(0, 2000, { side: "left" })], [eng(0, 2000, true, "right")], 500).tp, 0);
  assert.equal(matchReps([rep(0, 2000, { side: "left" })], [eng(0, 2000, true, "left")], 500).tp, 1);
});
test("an engine rep on an incomplete truth rep is neither TP nor FP", () => {
  const m = matchReps([rep(0, 2000, { completed: false })], [eng(0, 2000)], 500);
  assert.deepEqual([m.tp, m.fp, m.fn, m.ignored], [0, 0, 0, 1]);
});
test("false cues and fault recall", () => {
  const t = truth([rep(0, 2000, { form_fault: "no" }), rep(3000, 5000, { form_fault: "yes" }), rep(6000, 8000, { form_fault: "unsure" })], "none");
  const run: EngineRun = { reps: [eng(0, 2000), eng(3000, 5000), eng(6000, 8000)], cues: [500, 4000, 7000, 9000], measurable: 9, frames: 10 };
  const m = recordingMetrics(t, run, 500);
  assert.equal(m.falseCues, 2); // 500 (rep marked no) + 9000 (outside reps, recording marked none); 7000 is in an 'unsure' rep
  assert.equal(m.faultReps, 1); assert.equal(m.faultRepsCued, 1);
});
test("end-position agreement ignores 'unsure'", () => {
  const t = truth([rep(0, 2000, { end_position_reached: "yes" }), rep(3000, 5000, { end_position_reached: "no" }), rep(6000, 8000, { end_position_reached: "unsure" })]);
  const m = recordingMetrics(t, { reps: [eng(0, 2000, true), eng(3000, 5000, true), eng(6000, 8000, false)], cues: [], measurable: 1, frames: 1 }, 500);
  assert.deepEqual([m.endPosAgree, m.endPosN], [1, 2]);
});

const C = validateCriteria(criteria());
const agg = (per: Record<string, [number, number, number]>, extra: Partial<{ falseCues: number; faultReps: number; cued: number }> = {}) =>
  aggregate(Object.entries(per).map(([p, [tp, fp, fn]]) => ({ person: p, m: { tp, fp, fn, truthCompleted: tp + fn, engineReps: tp + fp, countAbsErr: Math.abs(fp - fn),
    falseCues: extra.falseCues ?? 0, faultReps: extra.faultReps ?? 0, faultRepsCued: extra.cued ?? 0, endPosAgree: 0, endPosN: 0, measurablePct: 100 } })));
test("verdict: too few persons or reps is INSUFFICIENT_EVIDENCE, whatever the numbers", () => {
  assert.equal(verdict(C, "validation", agg({ a: [30, 0, 0] }), agg({ a: [10, 5, 20] })).verdict, "INSUFFICIENT_EVIDENCE");
  assert.equal(verdict(C, "test", agg({ a: [15, 0, 0], b: [15, 0, 0] }), agg({ a: [5, 0, 10], b: [5, 0, 10] })).verdict, "INSUFFICIENT_EVIDENCE");
});
test("verdict: better F1 is SUPERIOR; equal is NON_INFERIOR; worse is INFERIOR", () => {
  const base = agg({ a: [10, 2, 2], b: [10, 2, 2] });
  assert.equal(verdict(C, "validation", agg({ a: [12, 0, 0], b: [12, 0, 0] }), base).verdict, "SUPERIOR");
  assert.equal(verdict(C, "validation", base, base).verdict, "NON_INFERIOR");
  assert.equal(verdict(C, "validation", agg({ a: [8, 4, 4], b: [8, 4, 4] }), base).verdict, "INFERIOR");
});
test("verdict: one person much worse makes the candidate INFERIOR even if pooled F1 improves", () => {
  const base = agg({ a: [10, 0, 0], b: [10, 0, 0], c: [5, 5, 5] });
  const cand = agg({ a: [10, 0, 0], b: [7, 3, 3], c: [10, 0, 0] });
  const v = verdict(C, "validation", cand, base);
  assert.equal(v.verdict, "INFERIOR"); assert.match(v.reasons.join(), /person b/);
});
test("verdict: more false cues than the baseline is INFERIOR", () => {
  assert.equal(verdict(C, "validation", agg({ a: [10, 0, 0], b: [10, 0, 0] }, { falseCues: 3 }), agg({ a: [10, 0, 0], b: [10, 0, 0] }, { falseCues: 2 })).verdict, "INFERIOR");
});
test("baselineBetter lists every metric where the baseline wins", () => {
  const m = (tp: number, fp: number, fn: number, fc: number) => ({ tp, fp, fn, truthCompleted: tp + fn, engineReps: tp + fp, countAbsErr: Math.abs(fp - fn), falseCues: fc, faultReps: 0, faultRepsCued: 0, endPosAgree: 0, endPosN: 0, measurablePct: 0 });
  assert.deepEqual(baselineBetter(m(10, 0, 0, 0), m(10, 0, 0, 0)), []);
  assert.equal(baselineBetter(m(8, 0, 2, 1), m(10, 0, 0, 0)).length, 3);
});

test("criteria: the frozen file is accepted", () => assert.equal(validateCriteria(criteria()).version, 1));
test("criteria: an exception key is rejected at any depth", () => {
  for (const k of ["below_baseline_ok", "max_missed", "allowed_failures", "waiver", "skip_cases"]) {
    const c = criteria(); c.evidence_minimums[k] = 1;
    assert.throws(() => validateCriteria(c), /waiver|unknown/);
  }
  const c = criteria(); c.matching.exceptions = { x: 1 }; assert.throws(() => validateCriteria(c));
});
test("criteria: unknown or missing keys are rejected", () => {
  const c = criteria(); c.extra = 1; assert.throws(() => validateCriteria(c), /unknown/);
  const d = criteria(); delete d.verdict; assert.throws(() => validateCriteria(d), /missing/);
});
test("freeze: an edited frozen file is detected", () => {
  const d = mkdtempSync(join(tmpdir(), "freeze-"));
  mkdirSync(join(d, "manifest")); writeFileSync(join(d, "a.json"), "{}");
  writeFileSync(join(d, "manifest/FREEZE.json"), JSON.stringify({ frozen_at: "t", files: { "a.json": sha256("{}") } }));
  assert.doesNotThrow(() => verifyFreeze(d));
  writeFileSync(join(d, "a.json"), '{"changed":1}');
  assert.throws(() => verifyFreeze(d), /changed/);
});
