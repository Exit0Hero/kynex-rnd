// Replays a raw landmark log (bench v3.3+ "Raw landmark log", format kynex-replay-v1) through the
// ACTUAL Kynex motion engine at one or more revisions, exactly as the app wires it:
//   MediaPipe pose -> [PoseSubjectGuard, if that revision's app used it] -> PoseSmoother -> ExerciseTracker
// with the app's tracker options (placement on, framingFor(def)). No Kynex source is copied here;
// each revision is imported from a git worktree path given on the command line.
//
//   node replay_kynex.ts <rawlog.json> <exerciseId> <label>=<kynex>/lib/motion/src [<label>=<path> ...]
//
// Also runs "raw": the same tracker revision fed unsmoothed frames, to separate filter effects.
// Output is tracking behaviour on a real recording. It is NOT clinical accuracy.
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [logPath, exerciseId, ...revs] = process.argv.slice(2);
if (!logPath || !exerciseId || !revs.length) {
  console.error("usage: node replay_kynex.ts <rawlog.json> <exerciseId> <label>=<kynex>/lib/motion/src ...");
  process.exit(2);
}
const log = JSON.parse(readFileSync(logPath, "utf8"));
if (log.format !== "kynex-replay-v1") { console.error("not a kynex-replay-v1 raw log"); process.exit(1); }
const aspect = log.aspect ?? 4 / 3;

type P = { x: number; y: number; z: number; visibility: number };
const toFrame = (t: number, pose: { i: number[][]; w: number[][] }) => {
  const image: P[] = pose.i.map(([x, y, z, v]) => ({ x: x!, y: y!, z: z!, visibility: v! }));
  const world: P[] = pose.w.map(([x, y, z], k) => ({ x: x!, y: y!, z: z!, visibility: image[k]!.visibility }));
  return { t, aspect, image, world };
};

const rows: string[][] = [];
const cols = ["config", "frames", "detected", "to_tracker", "placed_at_s", "measurable_%", "not_visible_%", "placing_%", "calibrating_%", "wrong_view_%", "vis_lost_events", "reps", "full", "first_measure_s"];

for (const spec of revs) {
  const [label, src] = spec.split("=") as [string, string];
  const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
  const hasGuard = existsSync(resolve(src, "subject.ts"));
  const Guard = hasGuard ? (await import(pathToFileURL(resolve(src, "subject.ts")).href)).PoseSubjectGuard : null;
  const def = mod.getExercise(exerciseId);
  if (!def) { console.error(`exercise ${exerciseId} not in ${label}`); process.exit(1); }
  for (const smooth of [true, false]) {
    const tracker = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
    const smoother = new mod.PoseSmoother();
    const guard = Guard ? new Guard() : null;
    const status: Record<string, number> = {};
    let detected = 0, fed = 0, visLost = 0, placedAt: number | null = null, firstMeasure: number | null = null;
    const t0 = log.frames[0]?.t ?? 0;
    for (const fr of log.frames) {
      if (fr.poses.length) detected++;
      const cands = fr.poses.map((p: { i: number[][]; w: number[][] }) => toFrame(fr.t, p));
      const chosen = guard ? guard.select(cands) : (cands[0] ?? null);
      if (!chosen) continue; // the app never calls the tracker without a frame
      fed++;
      const f = smooth ? smoother.apply(chosen) : chosen;
      for (const e of tracker.update(f)) if (e.type === "visibility" && !e.ok) visLost++;
      const s = tracker.snapshot();
      status[s.status] = (status[s.status] ?? 0) + 1;
      if (placedAt === null && s.placed) placedAt = (fr.t - t0) / 1000;
      if (firstMeasure === null && ["ready", "active", "holding"].includes(s.status)) firstMeasure = (fr.t - t0) / 1000;
    }
    const n = log.frames.length, pct = (k: string[]) => (100 * k.reduce((a, x) => a + (status[x] ?? 0), 0) / Math.max(1, n)).toFixed(1);
    const snap = tracker.snapshot();
    rows.push([`${label}${smooth ? "" : " (raw, no smoother)"}${guard ? " +guard" : ""}`, String(n), String(detected), String(fed),
      placedAt === null ? "never" : placedAt.toFixed(1), pct(["ready", "active", "holding"]), pct(["not-visible"]), pct(["placing"]),
      pct(["calibrating"]), pct(["wrong-view"]), String(visLost), String(snap.reps.total), String(snap.reps.full), firstMeasure === null ? "never" : firstMeasure.toFixed(1)]);
  }
}
const w = cols.map((c, i) => Math.max(c.length, ...rows.map((r) => r[i]!.length)));
console.log(`recording: ${logPath.split(/[\\/]/).pop()}  exercise: ${exerciseId}  (% of all recorded frames)`);
console.log(cols.map((c, i) => c.padEnd(w[i]!)).join("  "));
for (const r of rows) console.log(r.map((c, i) => c.padEnd(w[i]!)).join("  "));
