// Phase 4: summary of the per-rep measurements on the 36 regression recordings (output of phase3/regress.ts).
// CP1 consistency of form.checks, assessed shares (PV1), symmetry on front views (BM5), rest-value change (BM6 attempt 2).
// Engine behaviour on recordings, no ground truth.   node summary.ts <before.json> <after.json>
import { readFileSync } from "node:fs";
const [b, a] = process.argv.slice(2).map((p) => JSON.parse(readFileSync(p!, "utf8")).results);
let reps = 0, cpBad = 0, cnt: Record<string, Record<string, number>> = { range: {}, speed: {}, timing: {}, symmetry: {} };
const symFront: number[] = [], within: boolean[] = [], restDelta: number[] = [], excDelta: number[] = [];
for (const [k, v] of Object.entries<any>(a)) {
  if (!v.reps) continue;
  v.reps.forEach((r: any, i: number) => {
    reps++;
    const an = r.analysis;
    for (const [id, st] of Object.entries<string>(an.form.checks)) {
      const want = r.faults.includes(id) ? "fault" : (r.unassessed ?? []).includes(id) ? "not-assessed" : "ok";
      if (st !== want) cpBad++;
    }
    for (const m of ["range", "speed", "timing", "symmetry"]) { const s = an.assessed[m] ?? "n/a"; cnt[m]![s] = (cnt[m]![s] ?? 0) + 1; }
    if (an.symmetry && k.includes("front")) { symFront.push(an.symmetry.rel); within.push(an.symmetry.within); }
    const o = b[k]?.reps?.[i]?.analysis;
    if (o?.rom.rest != null && an.rom.rest != null) restDelta.push(Math.abs(an.rom.rest - o.rom.rest));
    if (o?.rom.excursion != null && an.rom.excursion != null) excDelta.push(Math.abs(an.rom.excursion - o.rom.excursion));
  });
}
const q = (xs: number[], p: number) => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
console.log("reps", reps, "| CP1 check states inconsistent with faults/unassessed:", cpBad);
console.log("PV1 assessed states:", JSON.stringify(cnt));
console.log("BM5 front-view squat symmetry: n", symFront.length, "rel p50", q(symFront, 0.5), "p95", q(symFront, 0.95), "within", within.filter(Boolean).length);
console.log("BM6 attempt 2 effect: |rest change| p50", q(restDelta, 0.5), "p95", q(restDelta, 0.95), "max", Math.max(...restDelta), "| |excursion change| p95", q(excDelta, 0.95), "max", Math.max(...excDelta));
