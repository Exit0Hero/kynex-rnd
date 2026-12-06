// Audit helper: per-rep events (peak, full flag) and fault cues from the real engine, app wiring.
//   node rep_peaks.ts <lib/motion/src> <exercise> <placement 0|1> <log.json.gz>
import { readFileSync } from "node:fs"; import { gunzipSync } from "node:zlib"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const [src, ex, pl, p] = process.argv.slice(2);
const mod = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const def = mod.getExercise(ex); const tr = new mod.ExerciseTracker(def, { placement: pl === "1", framing: mod.framingFor(def) }); const sm = new mod.PoseSmoother();
const log = JSON.parse(gunzipSync(readFileSync(p!)).toString("utf8"));
for (const fr of log.frames) { if (!fr.poses.length) continue; const ps = fr.poses[0];
  const image = ps.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v })); const world = ps.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k].visibility }));
  for (const e of tr.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world }))) {
    if (e.type === "rep" || e.type === "partial") console.log(`${(fr.t / 1000).toFixed(2)}s ${e.type} side=${e.rep.side ?? "-"} peak=${e.rep.peak.toFixed(1)} full=${e.rep.full}`);
    if (e.type === "fault") console.log(`${(fr.t / 1000).toFixed(2)}s fault ${e.fault.id}`);
  } }
