// Squat survey over many logs: reference rep count from image hip height (independent of the engine's
// knee metric), standing 3D knee reading, and what the candidate / baseline engines count.
//   node squat_survey.ts <candidate src> <baseline src> <log...>
// Reference reps: hip-above-ankle height h (image, aspect-corrected), normalised by the 90th percentile
// (standing). A rep = h drops below 0.85 and comes back above 0.93 (hysteresis), >= 0.6 s apart.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { resolve, basename } from "node:path";

const [candSrc, baseSrc, ...logs] = process.argv.slice(2);
type P = { x: number; y: number; z: number; visibility: number };
const load = (p: string) => { const raw = readFileSync(p); return JSON.parse((p.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8")); };
const pct = (a: number[], q: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]!; };

function referenceReps(log: any) {
  const h: { t: number; v: number }[] = [];
  for (const f of log.frames) {
    if (!f.poses.length) continue;
    const i = f.poses[0].i;
    const hy = (i[23][1] + i[24][1]) / 2, ay = (i[27][1] + i[28][1]) / 2;
    if (Math.min(i[23][3], i[24][3], i[27][3], i[28][3]) < 0.5) continue;
    h.push({ t: f.t, v: ay - hy });
  }
  if (!h.length) return { reps: 0, bottoms: [] as number[] };
  const top = pct(h.map((x) => x.v), 0.9);
  let down = false, bottomT = 0, minV = 9, last = -1e9; const bottoms: number[] = [];
  for (const { t, v } of h) {
    const r = v / top;
    if (!down && r < 0.85) { down = true; minV = r; bottomT = t; }
    if (down) {
      if (r < minV) { minV = r; bottomT = t; }
      if (r > 0.93) { down = false; if (bottomT - last >= 600) { bottoms.push(bottomT); last = bottomT; } }
    }
  }
  return { reps: bottoms.length, bottoms };
}

async function engine(src: string, log: any) {
  const mod = await import(pathToFileURL(resolve(src, "index.ts")).href);
  const def = mod.getExercise(process.env.EXERCISE ?? "squat");
  const tr = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
  const sm = new mod.PoseSmoother(JSON.parse(process.env.SMOOTHER ?? "{}"));
  let cues = 0; const ids: string[] = []; const stand: number[] = []; let wrongView = 0, n = 0;
  for (const fr of log.frames) {
    if (!fr.poses.length) continue;
    const pose = fr.poses[0];
    const image: P[] = pose.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
    const world: P[] = pose.w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k]!.visibility }));
    for (const e of tr.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world }))) {
      if (e.type === "fault") { cues++; ids.push(e.fault.id); }
      if (e.type === "view" && (e as any).ok === false) wrongView++;
    }
    const s = tr.snapshot(); n++;
    const v = s.values.left ?? s.values.right;
    if (typeof v === "number") stand.push(v);
  }
  const r = tr.finish ? tr.finish() : tr.result();
  return { reps: r.reps.length, full: r.reps.filter((x: any) => x.full).length, cues, ids: [...new Set(ids)], stand: stand.length ? pct(stand, 0.9) : NaN, wrongView };
}

console.log("log                              ref | cand reps/full/cues | base reps/full/cues | knee p90 (standing) | cue ids cand / base");
for (const p of logs) {
  const log = load(p);
  const ref = referenceReps(log);
  const c = await engine(candSrc!, log), b = await engine(baseSrc!, log);
  console.log(`${basename(p).replace(/\.json(\.gz)?$/, "").padEnd(32)} ${String(ref.reps).padStart(3)} | ${String(c.reps).padStart(4)}/${c.full}/${c.cues}`.padEnd(58) +
    ` | ${String(b.reps).padStart(4)}/${b.full}/${b.cues}`.padEnd(22) + ` | ${c.stand.toFixed(0).padStart(4)}`.padEnd(22) + ` | ${c.ids.join(",") || "-"} / ${b.ids.join(",") || "-"}`);
}
