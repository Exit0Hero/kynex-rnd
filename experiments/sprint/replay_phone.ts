// Camera sprint: replay the owner's PHYSICAL phone diagnostics (full model output per frame, MR5) through an
// experimental-engine checkout, feeding frames only while the app was counting, as the app does. Compares with what
// happened live. Squat only. The owner's own counts are the ground truth for real squats (supplied separately).
//   node replay_phone.ts <engine src> <diag.json>...
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const [src, ...files] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const seen = new Set<string>();
for (const file of files) {
  const d = JSON.parse(readFileSync(file, "utf8"));
  for (const run of d.runs) {
    const key = `${run.engine}:${run.startedAt}`;
    if (seen.has(key)) continue; // the same run can appear in several dumps
    seen.add(key);
    const t0 = run.frames[0]?.start ?? 0;
    // counting intervals from the live events
    const cnt: [number, boolean][] = run.events.filter((e: any) => e.kind === "counting").map((e: any) => [e.t, e.value]);
    const countingAt = (t: number) => { let v = false; for (const [et, ev] of cnt) { if (et <= t) v = ev; else break; } return v; };
    const frames = run.frames.filter((f: any) => countingAt(f.start)).map((f: any) => (f.pf ? E.unpackDiagFrame(f.pf) : null));
    const { events } = E.replay(E.getExercise("squat"), frames);
    const tOf = (at: number) => { const f = run.frames.find((x: any) => x.pf && x.pf[0] === at); return f ? ((f.start - t0) / 1000).toFixed(1) : "?"; };
    const rep = events.filter((e: any) => e.type === "rep" || e.type === "partial").map((e: any) => `${e.rep.full ? "F" : "p"}@${tOf(e.at)}`);
    const live = run.events.filter((e: any) => e.kind === "rep" || e.kind === "partial").map((e: any) => `${e.kind === "rep" ? "F" : "p"}@${((e.t - t0) / 1000).toFixed(1)}`);
    console.log(`${file.split(/[\/]/).pop()} ${run.engine} ${((run.frames.at(-1).start - t0) / 1000).toFixed(0)}s  replay: ${rep.join(" ") || "none"}\n${"".padEnd(30)}live:   ${live.join(" ") || "none"}`);
  }
}
