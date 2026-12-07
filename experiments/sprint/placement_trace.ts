// Camera sprint C: per-frame placement test (framing issue, start position) during a walk-in. PHYSICAL diagnostics.
//   node placement_trace.ts <engine src> <diag.json> <run> <from s> <to s>
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const [src, file, idx, from, to] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const F = await import(pathToFileURL(resolve(src!, "framing.ts")).href);
const run = JSON.parse(readFileSync(file!, "utf8")).runs[Number(idx)]; const t0 = run.frames[0].start;
const def = E.getExercise("squat"); const fr = E.framingFor(def);
const pts: number[] = (E.countingPoints ?? F.countingPoints)(def, fr); const sm = new E.PoseSmoother(); let prev = "";
for (const x of run.frames) {
  const s = (x.start - t0) / 1000;
  if (!x.pf) { if (s >= Number(from) && s <= Number(to) && prev !== "nopose") { console.log(s.toFixed(2), "no pose"); prev = "nopose"; } continue; }
  const f = sm.apply(E.unpackDiagFrame(x.pf));
  if (s < Number(from) || s > Number(to)) continue;
  const iss = F.framingIssue(f, Array.isArray(pts) ? pts : [], def.position, def.view);
  const k = `${iss ? "issue " + iss.edges.join("+") + ":" + iss.missing.join(",") : "frame ok"} start ${E.inStartPosition(f, def.position)} turn ${Math.round(E.bodyTurn(f) ?? -1)}`;
  if (k !== prev) { console.log(s.toFixed(2), k); prev = k; }
}
