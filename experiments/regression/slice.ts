// Cut a kynex-replay-v1 log to a time window (ms, same clock as frame.t).
//   node slice.ts <in.json> <out.json> <fromMs> <toMs>
import { readFileSync, writeFileSync } from "node:fs";
const [inp, out, a, b] = process.argv.slice(2);
const log = JSON.parse(readFileSync(inp!, "utf8"));
log.frames = log.frames.filter((f: { t: number }) => f.t >= Number(a) && f.t < Number(b));
log.meta = { ...log.meta, slice_ms: [Number(a), Number(b)] };
writeFileSync(out!, JSON.stringify(log));
console.log(`${out}: ${log.frames.length} frames`);
