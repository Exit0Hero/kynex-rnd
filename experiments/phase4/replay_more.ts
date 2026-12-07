// Phase 4 step 2, Priority 5: replay the sit-to-stand and side-bend recordings (and the two licensed squat clips)
// through the experimental engine. RECORDED VIDEO; no ground truth (content notes in each LICENSE.md come from an
// earlier visual review and are context, not verified counts). Side-bend subjects 005-008 are held-out validation and
// are refused. Full model logs only.
//   node replay_more.ts <engine src> <out.json>
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const [src, out] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const data = resolve(here, "../regression/data");
const HELD_OUT = new Set(["005", "006", "007", "008"]);
const cases: { name: string; exercise: string; file: string }[] = [
  { name: "stand_to_sit_side", exercise: "sit-to-stand", file: resolve(data, "licensed_stand_to_sit/full.json.gz") },
  { name: "squat_side_licensed", exercise: "squat", file: resolve(data, "licensed_squat_side/full.json.gz") },
  { name: "cdc_half_squat", exercise: "squat", file: resolve(data, "licensed_cdc_half_squat/full.json.gz") },
];
for (const f of readdirSync(resolve(data, "mendeley_side_bend")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  const subj = f.slice(3, 6);
  if (HELD_OUT.has(subj)) continue; // never opened
  cases.push({ name: f.replace("_full.json.gz", ""), exercise: "side-bend", file: resolve(data, "mendeley_side_bend", f) });
}
const count = (xs: string[]) => Object.entries(xs.reduce((m: Record<string, number>, x) => ((m[x] = (m[x] ?? 0) + 1), m), {})).map(([k, v]) => `${k} ${v}`).join(", ");
// Diagnostic only: metric per side on smoothed frames, baseline = median of baselineOf after the first 3 s, peaks also after 3 s (diagnostic only; not the engine baseline).
function peakPerSide(def: any, raw: any[]) {
  const sm = new E.PoseSmoother(); const F = raw.filter(Boolean).map((f: any) => sm.apply(f));
  const b0 = F.filter((f: any) => f.t - F[0].t > 3000).map((f: any) => def.metric.baselineOf?.(f)).filter(Number.isFinite).sort((a: number, b: number) => a - b);
  const baseline = b0.length ? b0[Math.floor(b0.length / 2)] : undefined;
  const out: Record<string, number> = {};
  for (const side of ["left", "right"]) { const v = F.filter((f: any) => f.t - F[0].t > 3000).map((f: any) => def.metric.compute(f, side, { baseline })).filter(Number.isFinite).sort((a: number, b: number) => a - b); out[side] = Math.round((v[Math.floor(v.length * 0.98)] ?? NaN) * 10) / 10; }
  return out;
}
const results: Record<string, unknown> = {};
for (const c of cases) {
  const log = JSON.parse(gunzipSync(readFileSync(c.file)).toString("utf8"));
  const def = E.getExercise(c.exercise);
  const { result, events } = E.replay(def, E.framesFromReplayLog(log));
  const reps = result.reps;
  const A = reps.map((r: any) => r.analysis).filter(Boolean);
  const r1 = (x: any) => (typeof x === "number" ? Math.round(x * 10) / 10 : null);
  results[c.name] = {
    exercise: c.exercise, frames: log.frames.length, durationS: r1((log.frames.at(-1).t - log.frames[0].t) / 1000),
    full: reps.filter((r: any) => r.full).length, partial: reps.filter((r: any) => !r.full).length,
    faultCues: events.filter((e: any) => e.type === "fault").length,
    faults: count(events.filter((e: any) => e.type === "fault").map((e: any) => e.fault?.id ?? "?")),
    confidence: count(A.map((a: any) => a.confidence?.level ?? "?")),
    rest: count(A.map((a: any) => a.assessed?.rom ?? (a.rom?.excursion != null ? "ok" : "none"))),
    cycle: count(A.map((a: any) => a.cycle?.assessed ?? "none")),
    session: count(A.map((a: any) => a.session?.assessed ?? "none")),
    cycleExcursion: A.map((a: any) => r1(a.cycle?.excursion)),
    restExcursion: A.map((a: any) => r1(a.rom?.excursion)),
    durationMs: A.map((a: any) => a.durationMs ?? null),
    turnDeg: A.map((a: any) => a.view?.turnDeg ?? null),
    placementOk: events.filter((e: any) => e.type === "placement" && e.ok).length,
    placementIssues: count(events.filter((e: any) => e.type === "placement" && !e.ok).map((e: any) => e.issue?.kind ?? e.issue?.id ?? JSON.stringify(e.issue ?? null).slice(0, 40))),
    baselineReadyAt: (() => { const i = events.findIndex((e: any) => e.type === "baseline-ready"); return i < 0 ? null : "yes"; })(),
    baselineRetries: events.filter((e: any) => e.type === "baseline-retry").length,
    wrongView: events.filter((e: any) => e.type === "view" && !e.ok).length,
    peak: peakPerSide(def, E.framesFromReplayLog(log)),
  };
}
writeFileSync(out!, JSON.stringify({ engine: src, results }, null, 1));
for (const [k, v] of Object.entries(results) as [string, any][])
  console.log(`${k.padEnd(26)} ${v.exercise.padEnd(13)} ${String(v.durationS).padStart(5)}s full ${v.full} partial ${v.partial} | conf ${v.confidence} | rest ${v.rest} | cycle ${v.cycle} | session ${v.session} | place ok ${v.placementOk} not ${v.placementIssues || 0} | baseline ${v.baselineReadyAt ?? "never"} retries ${v.baselineRetries} wrong-view ${v.wrongView} | peak98 L ${v.peak.left} R ${v.peak.right} | turn ${JSON.stringify(v.turnDeg)} | faults ${v.faultCues}${v.faults ? " (" + v.faults + ")" : ""}\n${"".padEnd(27)}cycle exc ${JSON.stringify(v.cycleExcursion)} rest exc ${JSON.stringify(v.restExcursion)}`);
