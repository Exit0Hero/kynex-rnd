// Compares two regress.ts outputs: counting fields per rep (start, end, full, side, progress, faults).
//   node compare.ts <before.json> <after.json>
import { readFileSync } from "node:fs";
const [a, b] = process.argv.slice(2).map((p) => JSON.parse(readFileSync(p!, "utf8")).results);
type Rep = { startMs: number; endMs: number; full: boolean; side: string | null; progress: number; faults: string[] };
let diffs = 0;
for (const k of Object.keys(a)) {
  const ra: Rep[] = a[k].reps ?? [], rb: Rep[] = b[k]?.reps ?? [];
  const key = (r: Rep) => `${r.startMs}-${r.endMs} ${r.full ? "full" : "partial"} ${r.side ?? ""} ${r.progress.toFixed(3)} [${r.faults.join(",")}]`;
  const sa = ra.map(key), sb = rb.map(key);
  if (sa.join("|") !== sb.join("|")) {
    diffs++;
    console.log(`${k}: before ${a[k].full}+${a[k].partial}, after ${b[k]?.full}+${b[k]?.partial}`);
    for (const x of sa) if (!sb.includes(x)) console.log("   - " + x);
    for (const x of sb) if (!sa.includes(x)) console.log("   + " + x);
  }
}
console.log(diffs ? `${diffs} recording(s) differ` : "identical counting on every recording");
process.exit(diffs ? 1 : 0);
