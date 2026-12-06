// Every tracker event (except per-frame progress) for one exercise on one log, plus the tracker's
// metric value and state every `every` ms, so rep counting can be checked against the video.
//   node event_trace.ts <log.json[.gz]> <exerciseId> <kynex>/lib/motion/src [from_ms] [to_ms] [every_ms]
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [logPath, exerciseId, src, a = "0", b = "1e12", every = "500"] = process.argv.slice(2);
const raw = readFileSync(logPath!);
const log = JSON.parse((logPath!.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8"));
const mod = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const def = mod.getExercise(exerciseId);
const tracker = new mod.ExerciseTracker(def, { placement: process.env.PLACEMENT !== "0", framing: mod.framingFor(def) });
const sm = new mod.PoseSmoother(JSON.parse(process.env.SMOOTHER ?? "{}"));
type P = { x: number; y: number; z: number; visibility: number };
let next = 0;
const r1 = (v: unknown) => (typeof v === "number" ? Math.round(v * 10) / 10 : v);
for (const fr of log.frames) {
  if (fr.t < Number(a) || fr.t >= Number(b) || !fr.poses.length) continue;
  const pose = fr.poses[0];
  const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
  const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
  for (const e of tracker.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world }))) {
    if (e.type === "progress") continue;
    const { type, ...rest } = e as any;
    const short = JSON.stringify(rest, (k, v) => (k === "cue" || k === "message" ? v?.en : r1(v))).slice(0, 220);
    console.log(`${(fr.t / 1000).toFixed(2)}s  ${type}  ${short}`);
  }
  if (fr.t >= next) {
    const s = tracker.snapshot() as any;
    console.log(`${(fr.t / 1000).toFixed(2)}s    · status=${s.status} values=${JSON.stringify(s.values, (k, v) => r1(v))} prog=${r1(s.progress)} turn=${r1(s.turn)} reps=${s.reps.total}/${s.reps.full}`.slice(0, 200));
    next = fr.t + Number(every);
  }
}
