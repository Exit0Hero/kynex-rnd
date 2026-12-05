// Inter-model agreement of per-rep peaks: the same movement seen by several pose models / frame
// rates should give the same peak. Reps are matched across logs by side and start time (±400 ms).
// Large spread = the measure depends on the model, i.e. it is not a reliable measurement.
//   node agreement.ts <exerciseId> <log1,log2,...> <label>=<kynex>/lib/motion/src ...
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [exerciseId, logs, ...revs] = process.argv.slice(2);
type P = { x: number; y: number; z: number; visibility: number };
for (const spec of revs) {
  const [label, src] = spec.split("=") as [string, string];
  const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
  const def = mod.getExercise(exerciseId);
  const perLog: { side: string; start: number; peak: number }[][] = [];
  for (const logPath of logs!.split(",")) {
    const log = JSON.parse(readFileSync(logPath, "utf8"));
    const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
    const sm = new mod.PoseSmoother();
    const reps: { side: string; start: number; peak: number }[] = [];
    for (const fr of log.frames) {
      if (!fr.poses.length) continue;
      const pose = fr.poses[0];
      const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
      const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
      for (const e of tracker.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world })))
        if (e.type === "rep" || e.type === "partial") reps.push({ side: e.rep.side ?? "-", start: e.rep.startMs, peak: e.rep.peak });
    }
    perLog.push(reps);
  }
  const groups: { side: string; start: number; peaks: (number | null)[] }[] = [];
  perLog.forEach((reps, li) => {
    for (const r of reps) {
      let g = groups.find((x) => x.side === r.side && Math.abs(x.start - r.start) <= 400);
      if (!g) groups.push((g = { side: r.side, start: r.start, peaks: perLog.map(() => null) }));
      g.peaks[li] = r.peak;
    }
  });
  groups.sort((a, b) => a.start - b.start || a.side.localeCompare(b.side));
  const spreads: number[] = [];
  console.log(`${label}: rep peaks per log (${logs!.split(",").length} logs)`);
  for (const g of groups) {
    const v = g.peaks.filter((x): x is number => x !== null);
    const spread = Math.max(...v) - Math.min(...v);
    if (v.length === g.peaks.length) spreads.push(spread);
    console.log(`  ${(g.start / 1000).toFixed(1)}s ${g.side.padEnd(5)} ${g.peaks.map((x) => (x === null ? "  —" : x.toFixed(0).padStart(4))).join(" ")}  spread ${spread.toFixed(0)}°${v.length < g.peaks.length ? " (missing in some logs)" : ""}`);
  }
  const mean = spreads.reduce((a, b) => a + b, 0) / (spreads.length || 1);
  console.log(`  mean spread ${mean.toFixed(1)}°, max ${Math.max(...spreads).toFixed(0)}° over ${spreads.length} reps seen in every log\n`);
}
