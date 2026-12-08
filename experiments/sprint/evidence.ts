// Day 1, defect E attempt 4 evidence study. Per rep (rest->active ... closeRep): the longest interval with no tracked
// frame for that side (stepReps not called: required landmarks failed the existing visibility gate, or no pose), the
// share of tracked frames that are reliable, and tracked coverage per phase. Recordings (36) and phone replays.
//   node evidence.ts <engine src> <diag.json>...
import { readFileSync, readdirSync, existsSync } from "node:fs"; import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url"; import { resolve, dirname } from "node:path";
const [src, ...diags] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const data = "c:/Users/lenovo/OneDrive/Desktop/hinge investigation/experiments/regression/data";
const SEALED = new Set(["009", "015", "023", "024", "026"]);
type Row = { name: string; end: number; full: boolean; maxUntracked: number; relShare: number; n: number };
function run(name: string, ex: string, frames: any[], opts: any, tOf: (t: number) => string): Row[] {
  const tr: any = new E.ExerciseTracker(E.getExercise(ex), opts); const sm = new E.PoseSmoother();
  const st = new Map<any, { last: number; max: number; rel: number; n: number }>();
  const o = tr.stepReps.bind(tr);
  tr.stepReps = (m: any, t: number, ev: any[], f: any) => {
    const before = m.phase; let s = st.get(m);
    if (before === "active" && s) { s.max = Math.max(s.max, t - s.last); }
    o(m, t, ev, f);
    if (before === "rest" && m.phase === "active") s = { last: t, max: 0, rel: 0, n: 0 };
    if (s) { s.last = t; s.n++; if (E.reliable(f, tr.def.required(tr.sideFor(m, f)))) s.rel++; st.set(m, s); }
  };
  const oc = tr.closeRep.bind(tr); const rows: Row[] = [];
  tr.closeRep = (m: any, t: number, ev: any[]) => { const n0 = tr.reps.length; oc(m, t, ev); const s = st.get(m); if (tr.reps.length > n0 && s) { const r = tr.reps.at(-1); rows.push({ name, end: t, full: r.full, maxUntracked: s.max, relShare: s.rel / Math.max(1, s.n), n: s.n }); } st.set(m, { last: t, max: 0, rel: 0, n: 0 }); };
  for (const raw of frames) { if (!raw) continue; tr.update(sm.apply(raw)); } tr.finish();
  return rows.map((r) => ({ ...r, name: `${name}@${tOf(r.end)}` }));
}
const all: Row[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  if (SEALED.has(f.slice(3, 6))) throw new Error("sealed");
  const log = JSON.parse(gunzipSync(readFileSync(resolve(data, "mendeley_squat", f))).toString("utf8"));
  all.push(...run(f.replace("_full.json.gz", ""), "squat", E.framesFromReplayLog(log), { placement: true, framing: E.framingFor(E.getExercise("squat")) }, (t) => (t / 1000).toFixed(1)));
}
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
for (const [n, ex, file, a, b] of [["own_abd", "shoulder-abduction", arm, 8000, 17600], ["own_flex", "shoulder-flexion", arm, 17000, 26000], ["own_rec1", "shoulder-flexion", resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz"), -1, 1e12]] as const) {
  const log = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")); log.frames = log.frames.filter((fr: any) => fr.t >= a && fr.t < b);
  all.push(...run(n, ex, E.framesFromReplayLog(log), { placement: true, framing: E.framingFor(E.getExercise(ex)) }, (t) => (t / 1000).toFixed(1)));
}
const seen = new Set<string>();
for (const file of diags) for (const r of JSON.parse(readFileSync(file, "utf8")).runs) {
  const key = `${r.engine}:${r.startedAt}`; if (seen.has(key)) continue; seen.add(key);
  const t0 = r.frames[0]?.start ?? 0;
  const cnt: [number, boolean][] = r.events.filter((e: any) => e.kind === "counting").map((e: any) => [e.t, e.value]);
  const on = (t: number) => { let v = false; for (const [a, b] of cnt) { if (a <= t) v = b; else break; } return v; };
  const frames = r.frames.filter((f: any) => on(f.start)).map((f: any) => (f.pf ? E.unpackDiagFrame(f.pf) : null));
  const tOf = (at: number) => { const f = r.frames.find((x: any) => x.pf && x.pf[0] === at); return f ? ((f.start - t0) / 1000).toFixed(1) : "?"; };
  all.push(...run(`${file.split(/[\/]/).pop()!.replace(".json", "")}:${r.engine}`, "squat", frames, { placement: true, framing: E.framingFor(E.getExercise("squat")) }, tOf));
}
const f2 = (x: number) => x.toFixed(2);
const sq = all.filter((r) => !r.name.startsWith("own"));
console.log("reps", all.length, "squat", sq.length);
console.log("squat reps: max untracked ms, sorted top 8:", sq.map((r) => [Math.round(r.maxUntracked), r.name, r.full ? "F" : "p", f2(r.relShare)].join(" ")).sort((a, b) => +b.split(" ")[0]! - +a.split(" ")[0]!).slice(0, 8).join(" | "));
console.log("squat reps: reliable share, lowest 8:", sq.map((r) => [f2(r.relShare), r.name, r.full ? "F" : "p", Math.round(r.maxUntracked)].join(" ")).sort().slice(0, 8).join(" | "));
console.log("arm reps:", all.filter((r) => r.name.startsWith("own")).map((r) => `${r.name} ${r.full ? "F" : "p"} untracked ${Math.round(r.maxUntracked)} rel ${f2(r.relShare)}`).join(" | "));
