// Camera sprint C: for every phone run, placement events and, for each "placed", the time since framing and start
// position were first continuously met; plus reps. PHYSICAL diagnostics replayed (counting intervals as live).
//   node placement_replay.ts <engine src> <diag.json>...
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const [src, ...files] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const F = await import(pathToFileURL(resolve(src!, "framing.ts")).href);
const seen = new Set<string>(); let onOff = 0;
for (const file of files) for (const run of JSON.parse(readFileSync(file, "utf8")).runs) {
  const key = run.engine + run.startedAt; if (seen.has(key)) continue; seen.add(key);
  const t0 = run.frames[0].start;
  const cnt: [number, boolean][] = run.events.filter((e: any) => e.kind === "counting").map((e: any) => [e.t, e.value]);
  const on = (t: number) => { let v = false; for (const [a, b] of cnt) { if (a <= t) v = b; else break; } return v; };
  const def = E.getExercise("squat"); const fr = E.framingFor(def); const pts = F.countingPoints(def, fr);
  const tr = new E.ExerciseTracker(def, { placement: true, framing: fr }); const sm = new E.PoseSmoother();
  let okSince: number | null = null; const out: string[] = [];
  for (const x of run.frames) {
    if (!on(x.start) || !x.pf) continue;
    const f = sm.apply(E.unpackDiagFrame(x.pf)); const s = (x.start - t0) / 1000;
    const ok = F.framingIssue(f, pts, def.position, def.view) === null && E.inStartPosition(f, def.position);
    if (ok) okSince ??= s; else okSince = null;
    for (const e of tr.update(f)) {
      if (e.type === "placement") { onOff++; out.push(e.ok ? `placed@${s.toFixed(1)}(+${okSince === null ? "?" : (s - okSince).toFixed(2)})` : `out@${s.toFixed(1)}`); }
      if (e.type === "rep" || e.type === "partial") out.push(`${e.rep.full ? "F" : "p"}@${s.toFixed(1)}`);
    }
  }
  console.log(`${run.engine} ${((run.frames.at(-1).start - t0) / 1000).toFixed(0)}s: ${out.join(" ")}`);
}
console.log("placement on/off events:", onOff);
