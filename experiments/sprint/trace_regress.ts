// Trace the squat-or-other tracker per frame on a regression recording segment (kynex-replay-v1 log).
//   node trace_regress.ts <engine src> <log.json.gz> <exercise> <fromMs> <toMs>
import { readFileSync } from "node:fs"; import { gunzipSync } from "node:zlib"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const [src, file, ex, from, to] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const log = JSON.parse(gunzipSync(readFileSync(file!)).toString("utf8"));
log.frames = log.frames.filter((fr: any) => fr.t >= Number(from) && fr.t < Number(to));
const def = E.getExercise(ex);
const tr = new E.ExerciseTracker(def, { placement: true, framing: E.framingFor(def) });
const sm = new E.PoseSmoother(); let prev = ""; let lastT = NaN;
for (const raw of E.framesFromReplayLog(log)) {
  if (!raw) continue; const f = sm.apply(raw);
  const ev = tr.update(f).map((e: any) => e.type + (e.rep ? (e.rep.full ? "F" : "p") : ""));
  const sn = tr.snapshot(); const gap = f.t - lastT; lastT = f.t;
  const k = `${sn.status} p${(sn.progress ?? 0).toFixed(1)} ${ev.join(",")}${gap > 300 ? " GAP" + Math.round(gap) : ""}`;
  if (k !== prev) { console.log(Math.round(f.t), k); prev = k; }
}
