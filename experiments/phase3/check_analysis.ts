// Checks DF2, PH1, TR1, CF1 on a regress.ts output, and lists per recording: reps with full movement depth that are not
// counted because of form, low-confidence reps, side flags, feet travel. Development data; behaviour, not accuracy.
import { readFileSync } from "node:fs";
const res = JSON.parse(readFileSync(process.argv[2]!, "utf8")).results;
let bad = 0, n = 0;
const fail = (k: string, m: string) => { bad++; console.log(`FAIL ${k}: ${m}`); };
for (const [k, v] of Object.entries(res) as [string, any][]) {
  const lines: string[] = [];
  for (const r of v.reps ?? []) {
    n++;
    const a = r.analysis;
    if (!a) { fail(k, `rep ${r.index} has no analysis`); continue; }
    if (a.counted !== r.full) fail(k, `rep ${r.index} counted != full`);
    if (!a.movement || typeof a.depth !== "number" || !a.form) fail(k, `rep ${r.index} missing movement/depth/form`);
    // Phase 4 PV1: phases are null when timing is not assessed (low confidence); they must be present otherwise.
    if (!a.phases) { if (a.confidence?.level !== "low") fail(k, `rep ${r.index} phases missing with confidence ok`); }
    else { const { outMs, peakMs, returnMs } = a.phases;
    if (outMs < 0 || peakMs < 0 || returnMs < 0 || Math.abs(outMs + peakMs + returnMs - (r.endMs - r.startMs)) > 1) fail(k, `rep ${r.index} phases ${JSON.stringify(a.phases)}`); }
    if (a.trajectory.length !== 21) fail(k, `rep ${r.index} trajectory ${a.trajectory.length}`);
    const better = r.exerciseFalls ?? (v.exercise === "squat");
    const ext = better ? Math.min(...a.trajectory) : Math.max(...a.trajectory);
    if (better ? ext < r.peak - 0.05 : ext > r.peak + 0.05) fail(k, `rep ${r.index} trajectory beyond the peak ${ext} vs ${r.peak}`);
    if (!a.confidence || !["ok", "low"].includes(a.confidence.level)) fail(k, `rep ${r.index} confidence`);
  }
  const reps = v.reps ?? [];
  const formOnly = reps.filter((r: any) => r.analysis?.movement.depth === "full" && !r.analysis.counted);
  const low = reps.filter((r: any) => r.analysis?.confidence.level === "low");
  const same = reps.filter((r: any) => r.analysis?.sideCheck?.sameAsPrevious);
  const mism = reps.filter((r: any) => r.analysis?.sideCheck?.mismatch);
  const feet = reps.map((r: any) => r.analysis?.feetTravel).filter((x: any) => typeof x === "number");
  const peaks = reps.map((r: any) => r.analysis?.phases?.peakMs).filter((x: any) => typeof x === "number");
  console.log(`${k.padEnd(26)} reps ${String(reps.length).padStart(2)} | full depth, not counted (form): ${formOnly.length} ${formOnly.length ? "[" + [...new Set(formOnly.flatMap((r: any) => r.faults))].join(",") + "]" : ""} | low conf ${low.length} | same side again ${same.length} | arm mismatch ${mism.length} | feet max ${feet.length ? Math.max(...feet).toFixed(2) : "-"} | peak ms med ${peaks.length ? [...peaks].sort((a: number, b: number) => a - b)[peaks.length >> 1] : "-"}`);
}
console.log(bad ? `${bad} failure(s) over ${n} reps` : `DF2, PH1, TR1, CF1: all ${n} reps pass`);
