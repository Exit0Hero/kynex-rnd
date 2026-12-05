// Full comparison on kynex-replay-v1 logs: each engine revision exactly as the app wires it
// (MediaPipe pose -> [PoseSubjectGuard if that revision had it] -> PoseSmoother -> ExerciseTracker).
//   node compare.ts <exerciseId> <truthReps> <truthFull> <log.json,...> <label>=<kynex>/lib/motion/src ...
// truth* come from frame-by-frame review of the source video. Every fault cue counts as a false
// correction ONLY when the reviewer saw no fault in the video (state that in the report).
// Tracking/measurement behaviour, NOT clinical accuracy.
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [exerciseId, truthReps, truthFull, logs, ...revs] = process.argv.slice(2);
type P = { x: number; y: number; z: number; visibility: number };
const rows: string[][] = [];
const cols = ["pose log", "engine", "detect%", "fed%", "measurable%", "first_measure_s", "reps", "full", "rep_err", "full_err", "fault_cues", "cues_by_id"];
for (const logPath of logs!.split(",")) {
  const log = JSON.parse(readFileSync(logPath, "utf8"));
  const aspect = log.aspect;
  const toFrame = (t: number, pose: { i: number[][]; w: number[][] }) => {
    const image: P[] = pose.i.map(([x, y, z, v]) => ({ x: x!, y: y!, z: z!, visibility: v! }));
    const world: P[] = pose.w.map(([x, y, z], k) => ({ x: x!, y: y!, z: z!, visibility: image[k]!.visibility }));
    return { t, aspect, image, world };
  };
  for (const spec of revs) {
    const [label, src] = spec.split("=") as [string, string];
    const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
    const Guard = existsSync(resolve(src, "subject.ts")) ? (await import(pathToFileURL(resolve(src, "subject.ts")).href)).PoseSubjectGuard : null;
    const def = mod.getExercise(exerciseId);
    const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
    const sm = new mod.PoseSmoother();
    const guard = Guard ? new Guard() : null;
    let det = 0, fed = 0, meas = 0, first: number | null = null;
    const cues: Record<string, number> = {};
    const t0 = log.frames[0].t;
    for (const fr of log.frames) {
      if (fr.poses.length) det++;
      const c = fr.poses.map((p: any) => toFrame(fr.t, p));
      const chosen = guard ? guard.select(c) : c[0] ?? null;
      if (!chosen) continue;
      fed++;
      for (const e of tracker.update(sm.apply(chosen))) if (e.type === "fault") cues[e.fault.id] = (cues[e.fault.id] ?? 0) + 1;
      const s = tracker.snapshot();
      if (["ready", "active", "holding"].includes(s.status)) { meas++; first ??= (fr.t - t0) / 1000; }
    }
    const n = log.frames.length, snap = tracker.snapshot(), pct = (k: number) => (100 * k / n).toFixed(1);
    const nc = Object.values(cues).reduce((a, b) => a + b, 0);
    rows.push([logPath.split(/[\\/]/).pop()!.replace(".json", ""), label + (guard ? " (+guard)" : ""), pct(det), pct(fed), pct(meas), first?.toFixed(1) ?? "never",
      String(snap.reps.total), String(snap.reps.full), String(snap.reps.total - Number(truthReps)), String(snap.reps.full - Number(truthFull)), String(nc), JSON.stringify(cues)]);
  }
}
const w = cols.map((c, i) => Math.max(c.length, ...rows.map((r) => r[i]!.length)));
console.log(`exercise ${exerciseId}; video truth: ${truthReps} reps, ${truthFull} full`);
console.log(cols.map((c, i) => c.padEnd(w[i]!)).join("  "));
for (const r of rows) console.log(r.map((c, i) => c.padEnd(w[i]!)).join("  "));
