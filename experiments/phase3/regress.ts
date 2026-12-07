// Phase 3 replay regression (CAMERA_ROADMAP.md, item 8). Replays a fixed set of saved landmark logs through an
// experimental-engine checkout and writes every rep. Compare two outputs with compare.ts.
// Development data only (Mendeley dev split 001-008, 010-014, 016-022; the owner's own 5 Dec arm recordings). The
// validation (009, 015) and test (023, 024, 026) subjects are refused. No ground truth: this checks behaviour, not accuracy.
//   node regress.ts <engine src dir> <out.json> [--no-planted-feet]
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [src, out, ...flags] = process.argv.slice(2);
if (!src || !out) { console.error("usage: node regress.ts <engine src> <out.json> [--no-planted-feet]"); process.exit(2); }
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const data = resolve(here, "../regression/data");

type Case = { name: string; exercise: string; file: string; from?: number; to?: number };
const cases: Case[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  const subj = f.slice(3, 6);
  if (SEALED.has(subj)) throw new Error(`sealed subject ${subj} in the log folder`);
  cases.push({ name: f.replace("_full.json.gz", ""), exercise: "squat", file: resolve(data, "mendeley_squat", f) });
}
// Owner's 5 Dec phone screen recording 2 (segments as in regression/data/2026-12-05_arm_raises_video/README.md).
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
cases.push({ name: "owner_0512_abduction", exercise: "shoulder-abduction", file: arm, from: 8000, to: 17600 });
cases.push({ name: "owner_0512_flexion", exercise: "shoulder-flexion", file: arm, from: 17000, to: 26000 });
cases.push({ name: "owner_0512_rec1_flexion", exercise: "shoulder-flexion", file: resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz") });

const results: Record<string, unknown> = {};
for (const c of cases) {
  if (!existsSync(c.file)) { results[c.name] = { missing: true }; continue; }
  const log = JSON.parse(gunzipSync(readFileSync(c.file)).toString("utf8"));
  if (c.from !== undefined) log.frames = log.frames.filter((fr: { t: number }) => fr.t >= c.from! && fr.t < c.to!);
  const def = E.getExercise(c.exercise);
  const tracker = flags.includes("--no-planted-feet") ? { overrides: { reps: { plantedFeet: 0 } } } : {};
  const { result, events, fed } = E.replay(def, E.framesFromReplayLog(log), { tracker });
  results[c.name] = {
    exercise: c.exercise, frames: log.frames.length, fed,
    full: result.reps.filter((r: { full: boolean }) => r.full).length,
    partial: result.reps.filter((r: { full: boolean }) => !r.full).length,
    placements: events.filter((e: { type: string }) => e.type === "placement").length,
    faultCues: events.filter((e: { type: string }) => e.type === "fault").length,
    reps: result.reps,
  };
}
writeFileSync(out, JSON.stringify({ engine: src, flags, results }, null, 1));
for (const [k, v] of Object.entries(results) as [string, { full?: number; partial?: number; faultCues?: number }][])
  console.log(k.padEnd(28), "full", v.full, "partial", v.partial, "fault cues", v.faultCues);
