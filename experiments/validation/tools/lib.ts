// Pure functions of the protocol-v1 evaluation harness, kept separate so tools/selftest.test.ts can test them.
// Uses no engine code: engines are only touched in evaluate.ts through the public API both engines share.
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

export const sha256 = (buf: Buffer | string) => createHash("sha256").update(buf).digest("hex");
export const sha256File = (p: string) => sha256(readFileSync(p));

// ---------- freeze ----------
/** Every frozen file must hash to the value recorded in manifest/FREEZE.json. Throws on any mismatch. */
export function verifyFreeze(root: string): { files: Record<string, string>; frozen_at: string } {
  const fp = resolve(root, "manifest/FREEZE.json");
  if (!existsSync(fp)) throw new Error("manifest/FREEZE.json missing: the protocol has not been frozen");
  const fr = JSON.parse(readFileSync(fp, "utf8"));
  const bad: string[] = [];
  for (const [rel, want] of Object.entries<string>(fr.files)) {
    const p = resolve(root, rel);
    if (!existsSync(p)) { bad.push(`${rel}: missing`); continue; }
    const got = sha256File(p);
    if (got !== want) bad.push(`${rel}: sha256 ${got.slice(0, 12)} != frozen ${want.slice(0, 12)}`);
  }
  if (bad.length) throw new Error("frozen files changed (criteria/registry/protocol may not be edited after the freeze):\n  " + bad.join("\n  "));
  return fr;
}

// ---------- criteria ----------
const CRITERIA_KEYS: Record<string, string[] | null> = {
  version: null, status: null, baseline_engine: null, truth_sources_for_accuracy: null, truth_sources_reported_separately: null,
  recordings_without_truth: null, primary_pose_model: null, secondary_pose_models: null,
  matching: ["tolerance_ms", "rule"],
  metrics: ["rep_f1", "count_abs_error", "false_cues", "fault_rep_recall", "reported_only"],
  evidence_minimums: ["validation", "test", "fault_rep_recall_min_fault_reps", "false_cue_reduction_min_baseline_cues"],
  verdict: ["scope", "INSUFFICIENT_EVIDENCE", "NON_INFERIOR", "SUPERIOR", "INFERIOR"],
  retention_rule: null, reporting: null,
};
const SPLIT_MIN_KEYS = ["min_persons", "min_truth_reps"];
const WAIVER = /(exception|allow|waive|ignore|skip|below_baseline|max_missed|tolerat|override)/i;

export interface Criteria {
  version: number; baseline_engine: string; truth_sources_for_accuracy: string[]; primary_pose_model: string; secondary_pose_models: string[];
  matching: { tolerance_ms: number };
  evidence_minimums: { validation: { min_persons: number; min_truth_reps: number }; test: { min_persons: number; min_truth_reps: number };
    fault_rep_recall_min_fault_reps: number; false_cue_reduction_min_baseline_cues: number };
}

/** Rejects unknown keys and any key that looks like a waiver/exception, at any depth. */
export function validateCriteria(c: any): Criteria {
  const errs: string[] = [];
  const walk = (o: any, path: string) => {
    if (o && typeof o === "object" && !Array.isArray(o)) for (const k of Object.keys(o)) {
      if (WAIVER.test(k)) errs.push(`${path}${k}: waiver/exception keys are not allowed`);
      walk(o[k], `${path}${k}.`);
    }
  };
  walk(c, "");
  for (const k of Object.keys(c)) {
    if (!(k in CRITERIA_KEYS)) { errs.push(`unknown top-level key '${k}'`); continue; }
    const sub = CRITERIA_KEYS[k];
    if (sub) for (const s of Object.keys(c[k] ?? {})) if (!sub.includes(s)) errs.push(`unknown key '${k}.${s}'`);
  }
  for (const s of ["validation", "test"]) for (const k of Object.keys(c.evidence_minimums?.[s] ?? {}))
    if (!SPLIT_MIN_KEYS.includes(k)) errs.push(`unknown key 'evidence_minimums.${s}.${k}'`);
  for (const k of Object.keys(CRITERIA_KEYS)) if (!(k in c)) errs.push(`missing key '${k}'`);
  if (errs.length) throw new Error("criteria rejected:\n  " + errs.join("\n  "));
  return c as Criteria;
}

// ---------- truth ----------
export type YNU = "yes" | "no" | "unsure";
export interface TruthRep { start_ms: number; end_ms: number; side: "left" | "right" | "both" | null; completed: boolean; end_position_reached: YNU; form_fault: YNU; fault_notes?: string }
export interface Truth {
  recording_id: string; truth_source: string; reviewer: { id: string; kind: string; declaration: string }; reviewed_at: string;
  package_sha256: string; video_sha256: string; exercise_confirmed: string; faults_outside_reps: "none" | "some" | "unsure"; reps: TruthRep[];
}

// ---------- engine output (only fields both engines' public API emit) ----------
export interface EngineRep { startMs: number; endMs: number; side: string | null; full: boolean }
export interface EngineRun { reps: EngineRep[]; cues: number[]; measurable: number; frames: number }

// ---------- matching ----------
export function matchReps(truth: TruthRep[], eng: EngineRep[], tolMs: number) {
  const mid = (r: EngineRep) => (r.startMs + r.endMs) / 2;
  const sideOk = (t: TruthRep, e: EngineRep) => !t.side || t.side === "both" || !e.side || t.side === e.side;
  const usedT = new Set<number>(), pairs: [number, number][] = [];
  let ignored = 0;
  const order = eng.map((e, i) => i).sort((a, b) => mid(eng[a]!) - mid(eng[b]!));
  for (const ei of order) {
    const e = eng[ei]!, m = mid(e);
    let best = -1, bestD = Infinity, hitIncomplete = false;
    truth.forEach((t, ti) => {
      if (!(m >= t.start_ms - tolMs && m <= t.end_ms + tolMs) || !sideOk(t, e)) return;
      if (!t.completed) { hitIncomplete = true; return; }
      if (usedT.has(ti)) return;
      const d = Math.abs(m - (t.start_ms + t.end_ms) / 2);
      if (d < bestD) { bestD = d; best = ti; }
    });
    if (best >= 0) { usedT.add(best); pairs.push([best, ei]); }
    else if (hitIncomplete) ignored++;
  }
  const completed = truth.filter((t) => t.completed).length;
  const tp = pairs.length, fp = eng.length - tp - ignored, fn = completed - tp;
  return { tp, fp, fn, ignored, pairs };
}

export interface RecMetrics { tp: number; fp: number; fn: number; truthCompleted: number; engineReps: number; countAbsErr: number;
  falseCues: number; faultReps: number; faultRepsCued: number; endPosAgree: number; endPosN: number; measurablePct: number }

export function recordingMetrics(t: Truth, run: EngineRun, tolMs: number): RecMetrics {
  const m = matchReps(t.reps, run.reps, tolMs);
  const inRep = (c: number) => t.reps.find((r) => c >= r.start_ms && c <= r.end_ms);
  let falseCues = 0;
  for (const c of run.cues) {
    const r = inRep(c);
    if (r ? r.form_fault === "no" : t.faults_outside_reps === "none") falseCues++;
  }
  const faulty = t.reps.filter((r) => r.form_fault === "yes");
  const cued = faulty.filter((r) => run.cues.some((c) => c >= r.start_ms && c <= r.end_ms)).length;
  let agree = 0, n = 0;
  for (const [ti, ei] of m.pairs) {
    const want = t.reps[ti]!.end_position_reached;
    if (want === "unsure") continue;
    n++; if ((want === "yes") === run.reps[ei]!.full) agree++;
  }
  const truthCompleted = t.reps.filter((r) => r.completed).length;
  return { tp: m.tp, fp: m.fp, fn: m.fn, truthCompleted, engineReps: run.reps.length, countAbsErr: Math.abs(run.reps.length - truthCompleted),
    falseCues, faultReps: faulty.length, faultRepsCued: cued, endPosAgree: agree, endPosN: n,
    measurablePct: run.frames ? (100 * run.measurable) / run.frames : 0 };
}

// ---------- aggregation & verdict ----------
export interface Agg { persons: number; truthReps: number; f1: number; countAbsErr: number; falseCues: number; faultReps: number; recall: number | null; perPersonF1: Record<string, number> }
const f1 = (tp: number, fp: number, fn: number) => (2 * tp + fp + fn ? (2 * tp) / (2 * tp + fp + fn) : 1);

export function aggregate(rows: { person: string; m: RecMetrics }[]): Agg {
  const s = (k: keyof RecMetrics) => rows.reduce((a, r) => a + (r.m[k] as number), 0);
  const per: Record<string, { tp: number; fp: number; fn: number }> = {};
  for (const r of rows) { const p = (per[r.person] ??= { tp: 0, fp: 0, fn: 0 }); p.tp += r.m.tp; p.fp += r.m.fp; p.fn += r.m.fn; }
  const fr = s("faultReps");
  return { persons: Object.keys(per).length, truthReps: s("truthCompleted"), f1: f1(s("tp"), s("fp"), s("fn")), countAbsErr: s("countAbsErr"),
    falseCues: s("falseCues"), faultReps: fr, recall: fr ? s("faultRepsCued") / fr : null,
    perPersonF1: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, f1(v.tp, v.fp, v.fn)])) };
}

export type Verdict = "INSUFFICIENT_EVIDENCE" | "NON_INFERIOR" | "SUPERIOR" | "INFERIOR";
export function verdict(c: Criteria, split: "validation" | "test" | "dev", cand: Agg, base: Agg): { verdict: Verdict; reasons: string[] } {
  const min = split === "dev" ? c.evidence_minimums.validation : c.evidence_minimums[split];
  if (base.persons < min.min_persons || base.truthReps < min.min_truth_reps)
    return { verdict: "INSUFFICIENT_EVIDENCE", reasons: [`${base.persons} persons / ${base.truthReps} truth reps; need ${min.min_persons} / ${min.min_truth_reps}`] };
  const why: string[] = [];
  const recallCounts = base.faultReps >= c.evidence_minimums.fault_rep_recall_min_fault_reps;
  if (cand.f1 < base.f1 - 0.02) why.push(`rep F1 ${cand.f1.toFixed(3)} < baseline ${base.f1.toFixed(3)} - 0.02`);
  if (cand.countAbsErr > base.countAbsErr) why.push(`count error ${cand.countAbsErr} > baseline ${base.countAbsErr}`);
  if (cand.falseCues > base.falseCues) why.push(`false cues ${cand.falseCues} > baseline ${base.falseCues}`);
  if (recallCounts && (cand.recall ?? 0) < (base.recall ?? 0) - 0.05) why.push(`fault recall ${cand.recall?.toFixed(3)} < baseline ${base.recall?.toFixed(3)} - 0.05`);
  for (const [p, bf] of Object.entries(base.perPersonF1)) {
    const cf = cand.perPersonF1[p] ?? 0;
    if (cf < bf - 0.1) why.push(`person ${p}: rep F1 ${cf.toFixed(3)} < baseline ${bf.toFixed(3)} - 0.10`);
  }
  if (why.length) return { verdict: "INFERIOR", reasons: why };
  const gains: string[] = [];
  if (cand.f1 >= base.f1 + 0.05) gains.push(`rep F1 +${(cand.f1 - base.f1).toFixed(3)}`);
  if (base.falseCues >= c.evidence_minimums.false_cue_reduction_min_baseline_cues && cand.falseCues <= 0.75 * base.falseCues) gains.push(`false cues ${base.falseCues} -> ${cand.falseCues}`);
  if (recallCounts && (cand.recall ?? 0) >= (base.recall ?? 0) + 0.1) gains.push(`fault recall +${((cand.recall ?? 0) - (base.recall ?? 0)).toFixed(3)}`);
  return gains.length ? { verdict: "SUPERIOR", reasons: gains } : { verdict: "NON_INFERIOR", reasons: ["no pre-specified gain reached"] };
}

/** Every metric on which the baseline did better, per recording; reported, never waived. */
export function baselineBetter(cand: RecMetrics, base: RecMetrics): string[] {
  const out: string[] = [];
  const cf = f1(cand.tp, cand.fp, cand.fn), bf = f1(base.tp, base.fp, base.fn);
  if (bf > cf) out.push(`rep F1 ${bf.toFixed(3)} vs ${cf.toFixed(3)}`);
  if (base.countAbsErr < cand.countAbsErr) out.push(`count error ${base.countAbsErr} vs ${cand.countAbsErr}`);
  if (base.falseCues < cand.falseCues) out.push(`false cues ${base.falseCues} vs ${cand.falseCues}`);
  if (base.faultRepsCued > cand.faultRepsCued) out.push(`fault reps cued ${base.faultRepsCued} vs ${cand.faultRepsCued}`);
  return out;
}
