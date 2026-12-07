// Final sprint, defect E: progress at rep initiation. For every rep start (rest -> active) records the progress of the
// last rest frame, the first active frame, and the time between them; the largest single-frame rise in the 300 ms
// before the start. Development recordings (36 regression logs) and the owner's PHYSICAL phone diagnostics.
// No ground truth: shows how legitimate-looking and known-false starts differ.
//   node init_jump.ts <engine src> <diag.json>...
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const [src, ...diags] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const data = resolve(here, "../regression/data");
type Row = { src: string; t: number; pPrev: number; pFirst: number; dt: number; maxStep: number; full?: boolean };
function run(name: string, ex: string, frames: any[], tOf: (t: number) => string): Row[] {
  const tr = new E.ExerciseTracker(E.getExercise(ex), { placement: true, framing: E.framingFor ? E.framingFor(E.getExercise(ex)) : undefined });
  const sm = new E.PoseSmoother();
  const rows: Row[] = [];
  const hist = new Map<any, { t: number; p: number }[]>();
  const orig = (tr as any).stepReps.bind(tr);
  (tr as any).stepReps = (m: any, t: number, ev: any[], f: any) => {
    const before = m.phase;
    const h = hist.get(m) ?? []; hist.set(m, h);
    orig(m, t, ev, f);
    if (before === "rest" && m.phase === "active") {
      const prev = h[h.length - 1];
      const win = h.filter((x) => x.t >= t - 300);
      let maxStep = 0; const seq = [...win, { t, p: m.progress }];
      for (let i = 1; i < seq.length; i++) maxStep = Math.max(maxStep, seq[i]!.p - seq[i - 1]!.p);
      rows.push({ src: `${name}@${tOf(t)}`, t, pPrev: prev?.p ?? NaN, pFirst: m.progress, dt: prev ? t - prev.t : NaN, maxStep });
    }
    h.push({ t, p: m.progress }); if (h.length > 60) h.shift();
  };
  const reps: any[] = [];
  for (const raw of frames) { if (!raw) continue; const f = sm.apply(raw); for (const e of tr.update(f)) if (e.type === "rep" || e.type === "partial") reps.push(e); }
  tr.finish();
  // attach outcome: the rep whose start matches
  for (const r of rows) { const rep = reps.find((e) => Math.abs(e.rep.startMs - r.t) < 1); r.full = rep ? rep.rep.full : undefined; }
  return rows;
}
const all: Row[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  if (SEALED.has(f.slice(3, 6))) throw new Error("sealed");
  const log = JSON.parse(gunzipSync(readFileSync(resolve(data, "mendeley_squat", f))).toString("utf8"));
  all.push(...run(f.replace("_full.json.gz", ""), "squat", E.framesFromReplayLog(log), (t) => (t / 1000).toFixed(1)));
}
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
for (const [n, ex, file, a, b] of [["own_abd", "shoulder-abduction", arm, 8000, 17600], ["own_flex", "shoulder-flexion", arm, 17000, 26000], ["own_rec1", "shoulder-flexion", resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz"), -1, 1e12]] as const) {
  if (!existsSync(file)) continue;
  const log = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8"));
  log.frames = log.frames.filter((fr: any) => fr.t >= a && fr.t < b);
  all.push(...run(n, ex, E.framesFromReplayLog(log), (t) => (t / 1000).toFixed(1)));
}
const seen = new Set<string>();
for (const file of diags) {
  const d = JSON.parse(readFileSync(file, "utf8"));
  for (const r of d.runs) {
    const key = `${r.engine}:${r.startedAt}`; if (seen.has(key)) continue; seen.add(key);
    const t0 = r.frames[0]?.start ?? 0;
    const cnt: [number, boolean][] = r.events.filter((e: any) => e.kind === "counting").map((e: any) => [e.t, e.value]);
    const countingAt = (t: number) => { let v = false; for (const [et, ev] of cnt) { if (et <= t) v = ev; else break; } return v; };
    const fr = r.frames.filter((f: any) => countingAt(f.start));
    const frames = fr.map((f: any) => (f.pf ? E.unpackDiagFrame(f.pf) : null));
    const tOf = (at: number) => { const f = r.frames.find((x: any) => x.pf && x.pf[0] === at); return f ? ((f.start - t0) / 1000).toFixed(1) : "?"; };
    all.push(...run(`${file.split(/[\/]/).pop()!.replace(".json", "")}:${r.engine}:${Math.round((r.frames.at(-1).start - t0) / 1000)}s`, "squat", frames, tOf));
  }
}
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "-");
for (const r of all) console.log(r.src.padEnd(60), "prev", f2(r.pPrev), "first", f2(r.pFirst), "dt", String(Math.round(r.dt)).padStart(5), "maxStep300", f2(r.maxStep), r.full === undefined ? "none" : r.full ? "FULL" : "partial");
const steps = all.filter((r) => !r.src.includes("diag")).map((r) => r.maxStep).sort((a, b) => a - b);
console.log("\nrecordings: starts", steps.length, "maxStep p50", f2(steps[Math.floor(steps.length / 2)]!), "p95", f2(steps[Math.floor(steps.length * 0.95)]!), "max", f2(steps.at(-1)!));
