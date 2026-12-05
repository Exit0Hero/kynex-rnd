// Where and why fault cues fire: for every fault event, print time, side, the landmarks the rule
// uses (image x/y/visibility) and image vs world joint angles of the limb, so a reviewer can
// compare each cue against the video frame.
//   node cue_trace.ts <log.json> <exerciseId> <kynex>/lib/motion/src
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [logPath, exerciseId, src] = process.argv.slice(2);
const log = JSON.parse(readFileSync(logPath!, "utf8"));
const mod = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const def = mod.getExercise(exerciseId);
const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
const sm = new mod.PoseSmoother();
type P = { x: number; y: number; z: number; visibility: number };
const ang = (a: number[], b: number[], c: number[]) => {
  const u = a.map((v, i) => v - b[i]!), w = c.map((v, i) => v - b[i]!);
  const d = u.reduce((s, v, i) => s + v * w[i]!, 0) / Math.hypot(...u) / Math.hypot(...w);
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
};
for (const fr of log.frames) {
  if (!fr.poses.length) continue;
  const pose = fr.poses[0];
  const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
  const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
  const f = sm.apply({ t: fr.t, aspect: log.aspect, image, world });
  for (const e of tracker.update(f)) {
    if (e.type !== "fault") continue;
    const side = e.side ?? "left";
    const ids: number[] = e.fault.uses ? e.fault.uses(side) : [];
    const lm = ids.map((i) => `${i}:(${f.image[i].x.toFixed(2)},${f.image[i].y.toFixed(2)} v${f.image[i].visibility.toFixed(2)})`).join(" ");
    let extra = "";
    if (ids.length === 3) {
      const I = (i: number) => [f.image[i].x * log.aspect, f.image[i].y];
      const W = (i: number) => [f.world[i].x, f.world[i].y, f.world[i].z];
      extra = ` angle img ${ang(I(ids[0]!), I(ids[1]!), I(ids[2]!)).toFixed(0)} world ${ang(W(ids[0]!), W(ids[1]!), W(ids[2]!)).toFixed(0)}`;
    }
    console.log(`${(fr.t / 1000).toFixed(2)}s ${e.fault.id} ${side} ${lm}${extra}`);
  }
}
