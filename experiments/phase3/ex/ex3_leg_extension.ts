// Phase 3 EX3 (CAMERA_ROADMAP.md): replays the licensed leg-extension landmark log (CC BY-SA 4.0, Wikimedia Commons; see
// regression/data/licensed_leg_extension_oblique/LICENSE.md) through seated-knee-extension in an engine checkout.
// Placement on (as the app) and off (diagnosis: the source framing has the left shoulder at the frame edge).
// Engine behaviour only: no ground truth, no accuracy claim.
//   node ex3_leg_extension.ts <engine src> <out.json>
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error("usage: node ex3_leg_extension.ts <engine src> <out.json>"); process.exit(2); }
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const def = E.getExercise("seated-knee-extension");
const res: Record<string, unknown> = {};
for (const model of ["full", "lite", "heavy"]) {
  const log = JSON.parse(gunzipSync(readFileSync(resolve(here, "../../regression/data/licensed_leg_extension_oblique", `${model}.json.gz`))).toString("utf8"));
  for (const placement of [true, false]) {
    for (const side of [undefined, "left", "right"] as const) {
      const tracker = { placement, ...(side ? { side } : {}) };
      const { result, events, fed } = E.replay(def, E.framesFromReplayLog(log), { tracker });
      const key = `${model} placement=${placement ? "on" : "off"} side=${side ?? "auto"}`;
      const reps = result.reps.map((r: any) => ({ side: r.side, start: Math.round(r.startMs), end: Math.round(r.endMs), full: r.full, progress: r.progress, peak: r.peak, heldMs: Math.round(r.heldMs), faults: r.faults, analysis: r.analysis ?? null }));
      res[key] = { fed, full: reps.filter((r: any) => r.full).length, partial: reps.filter((r: any) => !r.full).length, wrongSide: events.filter((e: any) => e.type === "wrong-side").length, reps };
      console.log(key.padEnd(38), "full", (res[key] as any).full, "partial", (res[key] as any).partial, "wrong-side", (res[key] as any).wrongSide,
        reps.map((r: any) => `${r.side}@${(r.start / 1000).toFixed(1)}-${(r.end / 1000).toFixed(1)}${r.full ? "F" : "p"}${r.analysis ? "+a" : ""}`).join(" "));
    }
  }
}
writeFileSync(out, JSON.stringify({ engine: src, res }, null, 1));
