// node prof_start.mjs <tabId> <out.cpuprofile>: CPU profile of the Kynex tab from now until 8 s after the next camera
// start (window.__kynexDiag run with "running"); measurement only. Sampling 1 ms.
import { writeFileSync } from "node:fs";
const [id, out] = process.argv.slice(2);
const ws = new WebSocket(`ws://localhost:9222/devtools/page/${id}`);
let n = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++n; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } };
ws.onopen = async () => {
  const runs0 = (await send("Runtime.evaluate", { expression: "window.__kynexDiag?.runs?.length ?? 0", returnByValue: true })).result.value;
  await send("Profiler.enable"); await send("Profiler.setSamplingInterval", { interval: 1000 }); await send("Profiler.start");
  console.log("profiling; runs before", runs0);
  for (let i = 0; i < 900; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const v = (await send("Runtime.evaluate", { expression: `(() => { const r = window.__kynexDiag?.runs?.[${runs0}]; return r && r.running ? performance.now() - r.running : -1; })()`, returnByValue: true })).result.value;
    if (v > 8000) break;
  }
  const { profile } = await send("Profiler.stop"); writeFileSync(out, JSON.stringify(profile)); console.log("saved", out); ws.close();
};
