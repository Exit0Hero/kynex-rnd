// Real-video regression benchmark (see benchmarks.json). Replays every case through a candidate
// Kynex engine (and optionally a baseline, normally original upstream main), wired as the app
// wires it: MediaPipe pose -> PoseSmoother -> ExerciseTracker. Fails (exit 1) if the candidate:
//   - counts a different number of reps than the video on any log,
//   - gives a full-rep count outside the truth range,
//   - gives more fault cues than the truth allows (every cue there is a false correction),
//   - is measurable for less of the session than the baseline (continuity must not drop),
//   - lets per-rep peaks disagree across pose models by more than the case's limit.
//   node benchmark.ts <candidate>/lib/motion/src [<baseline>/lib/motion/src]
// Tracking/measurement behaviour, NOT clinical accuracy.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const [candSrc, baseSrc] = process.argv.slice(2);
const spec = JSON.parse(readFileSync(resolve(here, "benchmarks.json"), "utf8"));
type P = { x: number; y: number; z: number; visibility: number };
type Run = { reps: number; full: number; cues: number; cueIds: Record<string, number>; measurable: number; peaks: { side: string; start: number; peak: number }[] };

const loadLog = (p: string) => {
  const buf = readFileSync(resolve(here, p));
  return JSON.parse((p.endsWith(".gz") ? gunzipSync(buf) : buf).toString("utf8"));
};

async function replay(src: string, exerciseId: string, log: any, slice: [number, number] | null): Promise<Run> {
  const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
  const def = mod.getExercise(exerciseId);
  const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
  const sm = new mod.PoseSmoother(JSON.parse(process.env.SMOOTHER ?? "{}"));
  const frames = slice ? log.frames.filter((f: any) => f.t >= slice[0] && f.t < slice[1]) : log.frames;
  const cueIds: Record<string, number> = {};
  const peaks: Run["peaks"] = [];
  let meas = 0;
  for (const fr of frames) {
    if (!fr.poses.length) continue;
    const pose = fr.poses[0];
    const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
    const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
    for (const e of tracker.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world }))) {
      if (e.type === "fault") cueIds[e.fault.id] = (cueIds[e.fault.id] ?? 0) + 1;
      if (e.type === "rep" || e.type === "partial") peaks.push({ side: e.rep.side ?? "-", start: e.rep.startMs, peak: e.rep.peak });
    }
    if (["ready", "active", "holding"].includes(tracker.snapshot().status)) meas++;
  }
  const s = tracker.snapshot();
  return { reps: s.reps.total, full: s.reps.full, cues: Object.values(cueIds).reduce((a, b) => a + b, 0), cueIds, measurable: (100 * meas) / frames.length, peaks };
}

/** Mean and max spread of matched per-rep peaks across logs (reps present in every log). */
function spread(runs: Run[]): { mean: number; max: number } {
  const groups: { side: string; start: number; v: (number | null)[] }[] = [];
  runs.forEach((r, li) => {
    for (const p of r.peaks) {
      let g = groups.find((x) => x.side === p.side && Math.abs(x.start - p.start) <= 400);
      if (!g) groups.push((g = { side: p.side, start: p.start, v: runs.map(() => null) }));
      g.v[li] = p.peak;
    }
  });
  const s = groups.filter((g) => g.v.every((x) => x !== null)).map((g) => Math.max(...(g.v as number[])) - Math.min(...(g.v as number[])));
  return { mean: s.length ? s.reduce((a, b) => a + b, 0) / s.length : NaN, max: s.length ? Math.max(...s) : NaN };
}

let failures = 0;
const tot = { cand: { reps: 0, repOk: 0, full: 0, cues: 0, n: 0 }, base: { reps: 0, repOk: 0, full: 0, cues: 0, n: 0 } };
// Rule-level case: evaluate one fault rule frame by frame (smoothed, as the app does) on the side
// the camera sees best; "silent" windows must not fire (straight limbs seen in the video), "fire"
// windows must fire at least once (a genuine fault seen in the video).
async function ruleCase(src: string, c: any, log: any) {
  const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
  const rule = mod.getExercise(c.exercise).faults.find((f: any) => f.id === c.fault);
  const sm = new mod.PoseSmoother(JSON.parse(process.env.SMOOTHER ?? "{}"));
  const out = c.windows.map(() => ({ n: 0, fired: 0 }));
  for (const fr of log.frames) {
    if (!fr.poses.length) continue;
    const pose = fr.poses[0];
    const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
    const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
    const f = sm.apply({ t: fr.t, aspect: log.aspect, image, world });
    const vis = (s: "left" | "right") => (rule.uses?.(s) ?? []).reduce((a: number, i: number) => a + (f.image[i]?.visibility ?? 0), 0);
    const side = vis("left") >= vis("right") ? "left" : "right";
    c.windows.forEach((w: any, k: number) => {
      if (fr.t >= w.from_ms && fr.t < w.to_ms) { out[k].n++; if (rule.test(f, side)) out[k].fired++; }
    });
  }
  return out;
}

for (const c of spec.cases) {
  if (c.kind === "rule") {
    console.log(`\n## ${c.id} (${c.exercise} / ${c.fault}) rule-level: s = straight (must stay silent), F = genuine fault (must fire)`);
    for (const p of c.logs) {
      const log = loadLog(p);
      for (const [label, src] of [["cand", candSrc], ["base", baseSrc]] as const) {
        if (!src) continue;
        const res = await ruleCase(src, c, log);
        const why: string[] = [];
        const txt = res.map((r: any, k: number) => {
          const w = c.windows[k];
          if (w.expect === "silent" && r.fired) why.push(`fired on ${r.fired}/${r.n} straight frames ${w.from_ms / 1000}-${w.to_ms / 1000}s`);
          if (w.expect === "fire" && !r.fired) why.push(`missed genuine fault ${w.from_ms / 1000}-${w.to_ms / 1000}s`);
          return `${w.expect === "fire" ? "F" : "s"}${r.fired}/${r.n}`;
        }).join(" ");
        if (label === "cand") failures += why.length;
        console.log(`  ${p.split("/").pop()!.padEnd(14)} ${label} ${txt}   ${why.length ? (label === "cand" ? "FAIL: " : "(baseline) ") + why.join("; ") : "ok"}`);
      }
    }
    continue;
  }
  console.log(`\n## ${c.id} (${c.exercise}) truth: ${c.truth.reps} reps, full ${c.truth.full.join("-")}, ≤${c.truth.max_fault_cues} cues`);
  const cand: Run[] = [], base: Run[] = [];
  for (const p of c.logs) {
    const log = loadLog(p);
    const r = await replay(candSrc!, c.exercise, log, c.slice_ms);
    const b = baseSrc ? await replay(baseSrc, c.exercise, log, c.slice_ms) : null;
    cand.push(r); if (b) base.push(b);
    const why: string[] = [];
    if (r.reps !== c.truth.reps) why.push(`reps ${r.reps}≠${c.truth.reps}`);
    if (r.full < c.truth.full[0] || r.full > c.truth.full[1]) why.push(`full ${r.full}∉[${c.truth.full}]`);
    if (r.cues > c.truth.max_fault_cues) why.push(`${r.cues} cues ${JSON.stringify(r.cueIds)}`);
    if (b && r.measurable < b.measurable - 2) why.push(`measurable ${r.measurable.toFixed(1)}% < baseline ${b.measurable.toFixed(1)}%`);
    failures += why.length;
    const fmt = (x: Run) => `${x.reps} reps / ${x.full} full / ${x.cues} cues / ${x.measurable.toFixed(0)}% measurable`;
    console.log(`  ${p.split("/").pop()!.padEnd(22)} cand ${fmt(r)}${b ? `   | base ${fmt(b)}` : ""}   ${why.length ? "FAIL: " + why.join("; ") : "ok"}`);
    for (const [k, x] of [["cand", r], ["base", b]] as const) {
      if (!x) continue;
      const t = tot[k]; t.n++; t.reps += x.reps; t.repOk += Number(x.reps === c.truth.reps); t.full += x.full; t.cues += x.cues;
    }
  }
  const sc = spread(cand), sb = base.length ? spread(base) : null;
  const ok = !(sc.max > c.max_peak_spread_deg);
  if (!ok) failures++;
  console.log(`  peak spread across logs: cand mean ${sc.mean.toFixed(1)}° max ${sc.max.toFixed(0)}°${sb ? ` | base ${Number.isNaN(sb.mean) ? "n/a (missed reps)" : `mean ${sb.mean.toFixed(1)}° max ${sb.max.toFixed(0)}°`}` : ""}  (limit ${c.max_peak_spread_deg}°) ${ok ? "ok" : "FAIL"}`);
}
console.log(`\nTOTAL over ${tot.cand.n} log-segments: cand exact rep count ${tot.cand.repOk}/${tot.cand.n}, full ${tot.cand.full}, fault cues ${tot.cand.cues}` +
  (baseSrc ? ` | base exact rep count ${tot.base.repOk}/${tot.base.n}, full ${tot.base.full}, fault cues ${tot.base.cues}` : ""));
console.log(failures ? `\n${failures} check(s) FAILED` : "\nall checks passed");
process.exit(failures ? 1 : 0);
