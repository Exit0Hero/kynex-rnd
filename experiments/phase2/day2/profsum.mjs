// Busy stretches (>= 40 ms of continuous non-idle main-thread samples) in a .cpuprofile, with the functions using the time.
import { readFileSync } from "node:fs";
const p = JSON.parse(readFileSync(process.argv[2], "utf8"));
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map(); for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const name = (n) => `${n.callFrame.functionName || "(anon)"} ${(n.callFrame.url || "").split("/").pop()}:${n.callFrame.lineNumber + 1}`;
let t = p.startTime; const S = p.samples.map((id, i) => { t += p.timeDeltas[i]; return { id, t }; });
const idle = (id) => ["(idle)", "(program)", "(garbage collector)"].includes(byId.get(id).callFrame.functionName) && byId.get(id).callFrame.functionName !== "(garbage collector)";
const runs = []; let cur = null;
for (const s of S) { if (!idle(s.id)) { if (!cur) cur = { a: s.t, b: s.t, ids: [] }; cur.b = s.t; cur.ids.push(s.id); } else if (cur) { runs.push(cur); cur = null; } }
if (cur) runs.push(cur);
for (const r of runs.filter((r) => (r.b - r.a) / 1000 >= 40)) {
  const self = new Map(), top = new Map();
  for (const id of r.ids) {
    self.set(name(byId.get(id)), (self.get(name(byId.get(id))) ?? 0) + 1);
    let x = id, chain = []; while (x !== undefined) { chain.push(byId.get(x)); x = parent.get(x); }
    const root = chain.reverse().slice(1, 4).map(name).join(" > "); top.set(root, (top.get(root) ?? 0) + 1);
  }
  const tot = r.ids.length;
  console.log(`\n${((r.a - p.startTime) / 1000).toFixed(0)} ms after profiler start: busy ${((r.b - r.a) / 1000).toFixed(0)} ms`);
  console.log("  self:", [...self].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(0)}%`).join(" | "));
  console.log("  entry:", [...top].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(0)}%`).join(" || "));
}
