import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [lp, ...revs] = process.argv.slice(2);
const log = JSON.parse(readFileSync(lp!, "utf8"));
const frames = log.frames.filter((f: any) => f.poses.length).map((fr: any) => {
  const p = fr.poses[0]; const image = p.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
  return { t: fr.t, aspect: log.aspect, image, world: p.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k].visibility })) };
});
for (const spec of revs) {
  const [label, src] = spec.split("=");
  const mod = await import(pathToFileURL(src + "/index.ts").href);
  const def = mod.getExercise("shoulder-flexion");
  const times: number[] = [];
  for (let rep = 0; rep < 5; rep++) {
    const tr = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) }), sm = new mod.PoseSmoother();
    const a = performance.now(); for (const f of frames) tr.update(sm.apply(f)); times.push((performance.now() - a) / frames.length);
  }
  times.sort((a, b) => a - b);
  console.log(`${label}: ${(times[2]! * 1000).toFixed(0)} µs/frame (smoother + tracker, median of 5, desktop CPU)`);
}
