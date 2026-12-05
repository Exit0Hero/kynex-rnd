// Per-rep breakdown of one Kynex revision on a kynex-replay-v1 log, plus the raw (unfiltered)
// metric peak inside each rep window, fault cues, and smoother lag/jitter on the metric.
//   node rep_detail.ts <rawlog.json> <exerciseId> <kynex>/lib/motion/src [smootherOptionsJSON|raw]
// Tracking/measurement behaviour only; NOT clinical accuracy.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [logPath, exerciseId, src, optArg = "{}"] = process.argv.slice(2);
const log = JSON.parse(readFileSync(logPath!, "utf8"));
const mod = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const def = mod.getExercise(exerciseId);
const aspect = log.aspect ?? 0.5625;
type P = { x: number; y: number; z: number; visibility: number };
const toFrame = (t: number, pose: { i: number[][]; w: number[][] }) => {
  const image: P[] = pose.i.map(([x, y, z, v]) => ({ x: x!, y: y!, z: z!, visibility: v! }));
  const world: P[] = pose.w.map(([x, y, z], k) => ({ x: x!, y: y!, z: z!, visibility: image[k]!.visibility }));
  return { t, aspect, image, world };
};
const raw = optArg === "raw";
const smoother = raw ? null : new mod.PoseSmoother(JSON.parse(optArg));
const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
const t0 = log.frames[0].t;
const sig: { t: number; raw: Record<string, number | null>; sm: Record<string, number | null> }[] = [];
const faults: Record<string, number> = {};
const reps: any[] = [];
for (const fr of log.frames) {
  if (!fr.poses.length) continue;
  const f = toFrame(fr.t, fr.poses[0]);
  const g = smoother ? smoother.apply(f) : f;
  const m = (x: typeof f, s: string) => { try { const v = def.metric.compute(x, s, { baseline: null }); return Number.isFinite(v) ? v : null; } catch { return null; } };
  sig.push({ t: fr.t, raw: { left: m(f, "left"), right: m(f, "right") }, sm: { left: m(g, "left"), right: m(g, "right") } });
  for (const e of tracker.update(g)) {
    if (e.type === "fault") faults[e.fault.id] = (faults[e.fault.id] ?? 0) + 1;
    if (e.type === "rep" || e.type === "partial") reps.push(e.rep);
  }
}
const s = (t: number) => ((t - t0) / 1000).toFixed(1);
console.log(`${logPath!.split(/[\\/]/).pop()}  ${raw ? "RAW (no smoother)" : "smoother " + optArg}`);
for (const r of reps) {
  const side = r.side ?? "left";
  const win = sig.filter((x) => x.t >= r.startMs && x.t <= r.endMs);
  const rawPeak = Math.max(...win.map((x) => x.raw[side] ?? -1));
  console.log(`  rep ${r.index} ${side} ${s(r.startMs)}-${s(r.endMs)}s peak ${r.peak.toFixed(0)}° (raw peak ${rawPeak.toFixed(0)}°) held ${r.heldMs}ms full=${r.full} faults=[${r.faults}]`);
}
console.log(`  reps ${reps.length}, full ${reps.filter((r) => r.full).length}; fault cues ${JSON.stringify(faults)}`);
// Lag + jitter of smoothed vs raw metric (side with more reps).
const side = (reps[0]?.side ?? "left") as string;
const pairs = sig.filter((x) => x.raw[side] !== null && x.sm[side] !== null);
let best = 0, bestErr = Infinity;
for (let lag = 0; lag <= 10; lag++) {
  let e = 0, n = 0;
  for (let i = lag; i < pairs.length; i++) { e += (pairs[i]!.sm[side]! - pairs[i - lag]!.raw[side]!) ** 2; n++; }
  if (e / n < bestErr) { bestErr = e / n; best = lag; }
}
const dts = pairs.slice(1).map((x, i) => x.t - pairs[i]!.t).sort((a, b) => a - b);
const d1 = (k: "raw" | "sm") => { const d = pairs.slice(1).map((x, i) => Math.abs(x[k][side]! - pairs[i]![k][side]!)); d.sort((a, b) => a - b); return d[Math.floor(d.length / 2)]!; };
console.log(`  metric lag ≈ ${best} frames (${best * (dts[dts.length >> 1] ?? 33)} ms); median frame-to-frame change raw ${d1("raw").toFixed(2)}° vs output ${d1("sm").toFixed(2)}°`);
// Jitter while still: SD of the output metric over the observed rest window 24.0-25.5 s after the
// first frame (video 36.3-37.8 s for the 2026-12-05 shoulder recording; pass REST=a,b to override).
const [ra, rb] = (process.env.REST ?? "24.0,25.5").split(",").map(Number);
const rest = sig.filter((x) => (x.t - t0) / 1000 >= ra! && (x.t - t0) / 1000 <= rb!);
const sd = (k: "raw" | "sm") => { const v = rest.map((x) => x[k][side]).filter((x): x is number => x !== null); const m = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length); };
console.log(`  still-period SD: raw ${sd("raw").toFixed(2)}° -> output ${sd("sm").toFixed(2)}°`);
