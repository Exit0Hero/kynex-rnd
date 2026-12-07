// Phase 4 step 2: AV3, AV6, UN3, UN4 on the 36 regression recordings (same cases as phase3/regress.ts). Replays through an
// engine checkout and reports availability of each excursion concept and the stationary-window checks.
// Engine behaviour on recordings, no ground truth.   node availability.ts <engine src>
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const E = await import(pathToFileURL(resolve(process.argv[2]!, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const data = resolve(here, "../regression/data");
const cases: { name: string; ex: string; file: string; from?: number; to?: number }[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  if (SEALED.has(f.slice(3, 6))) throw new Error("sealed");
  cases.push({ name: f.replace("_full.json.gz", ""), ex: "squat", file: resolve(data, "mendeley_squat", f) });
}
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
cases.push({ name: "owner_abduction", ex: "shoulder-abduction", file: arm, from: 8000, to: 17600 });
cases.push({ name: "owner_flexion", ex: "shoulder-flexion", file: arm, from: 17000, to: 26000 });
cases.push({ name: "owner_rec1_flexion", ex: "shoulder-flexion", file: resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz") });
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
let reps = 0, confOk = 0, cyc = 0, rest = 0, sess = 0, any = 0, overlaps = 0, segTotal = 0;
const diffs: number[] = [], ratios: number[] = [], reasons: Record<string, number> = {};
const noises: number[] = [];
for (const c of cases) {
  const log = JSON.parse(gunzipSync(readFileSync(c.file)).toString("utf8"));
  if (c.from !== undefined) log.frames = log.frames.filter((fr: any) => fr.t >= c.from! && fr.t < c.to!);
  const { result, stationary } = E.replay(E.getExercise(c.ex), E.framesFromReplayLog(log));
  segTotal += stationary.length;
  for (const r of result.reps) {
    reps++;
    const a = r.analysis;
    if (a.confidence.level === "ok") { confOk++; if (a.cycle.excursion !== null) cyc++; else reasons[a.cycle.assessed] = (reasons[a.cycle.assessed] ?? 0) + 1; }
    if (a.rom.excursion !== null) rest++;
    if (a.session.excursion !== null) sess++;
    if (a.cycle.excursion !== null || a.rom.excursion !== null || a.session.excursion !== null) any++;
    if (a.rom.excursion !== null && a.cycle.excursion !== null) diffs.push(a.cycle.excursion - a.rom.excursion);
    if (a.noise.value !== null) noises.push(a.noise.value);
    if (a.phases) {
      const ph = [[r.startMs, r.startMs + a.phases.outMs], [r.startMs + a.phases.outMs + a.phases.peakMs, r.endMs]];
      for (const s of stationary) if ((r.side === null || s.side === r.side || E.getExercise(c.ex).laterality === "bilateral") && ph.some(([x, y]) => s.t0 < y && s.t1 > x)) { overlaps++; console.log("UN3 overlap", c.name, JSON.stringify(s), Math.round(r.startMs), Math.round(r.endMs)); }
    }
  }
  const bySide = new Map<string, number[]>();
  for (const s of stationary) bySide.set(s.side, [...(bySide.get(s.side) ?? []), s.noise]);
  for (const ns of bySide.values()) if (ns.length >= 2 && Math.min(...ns) > 0) ratios.push(Math.max(...ns) / Math.min(...ns));
  console.log(c.name.padEnd(24), "reps", result.reps.length, "segments", stationary.length, "noise", stationary.map((s: any) => s.noise).join(","));
}
console.log(`\nAV3: cycle excursion assessed on ${cyc}/${confOk} reps with confidence ok (${((100 * cyc) / confOk).toFixed(1)}%); not assessed reasons ${JSON.stringify(reasons)}`);
console.log(`availability (all ${reps} reps): rest-before-rep ${rest}, cycle ${reps - (confOk - cyc) - (reps - confOk)}, session reference ${sess}, at least one ${any}`);
console.log(`AV6: cycle - rest excursion (deg) n ${diffs.length}: p5 ${q(diffs, 0.05)} p50 ${q(diffs, 0.5)} p95 ${q(diffs, 0.95)} min ${Math.min(...diffs)} max ${Math.max(...diffs)}`);
console.log(`UN3: stationary segments ${segTotal}; overlapping an out/return phase: ${overlaps}`);
console.log(`UN4: clips/sides with >= 2 segments: ${ratios.length}; largest/smallest noise median ${q(ratios, 0.5).toFixed(2)} (p90 ${q(ratios, 0.9).toFixed(2)})`);
console.log(`noise per rep (deg): n ${noises.length} p50 ${q(noises, 0.5)} p90 ${q(noises, 0.9)}`);
