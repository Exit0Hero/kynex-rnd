// Trace the experimental tracker status/progress per frame for one phone run between two times (s from run start).
//   node trace_run.ts <engine src> <diag.json> <run index> <from s> <to s>
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const [src, file, idx, from, to] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const run = JSON.parse(readFileSync(file!, "utf8")).runs[Number(idx)];
const t0 = run.frames[0].start;
const cnt: [number, boolean][] = run.events.filter((e: any) => e.kind === "counting").map((e: any) => [e.t, e.value]);
const on = (t: number) => { let v = false; for (const [a, b] of cnt) { if (a <= t) v = b; else break; } return v; };
const def = E.getExercise("squat");
const tr = new E.ExerciseTracker(def, { placement: true, framing: E.framingFor?.(def) });
const sm = new E.PoseSmoother();
let prev = "";
for (const fr of run.frames) {
  if (!on(fr.start) || !fr.pf) continue;
  const f = sm.apply(E.unpackDiagFrame(fr.pf));
  const ev = tr.update(f).map((e: any) => e.type + (e.rep ? (e.rep.full ? "F" : "p") : e.ok !== undefined ? (e.ok ? "+" : "-") : ""));
  const s = (fr.start - t0) / 1000;
  if (s < Number(from) || s > Number(to)) continue;
  const sn = tr.snapshot();
  const k = `${sn.status} p${(sn.progress ?? 0).toFixed(1)} placed ${sn.placed} ${ev.join(",")}`;
  if (k !== prev) { console.log(s.toFixed(2), k); prev = k; }
}
