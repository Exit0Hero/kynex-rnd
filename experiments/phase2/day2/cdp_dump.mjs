// node cdp_dump.mjs <targetId> <out.json>: saves window.__kynexDiag from the phone tab
import { writeFileSync } from "node:fs";
const [id, out] = process.argv.slice(2);
const ws = new WebSocket(`ws://localhost:9222/devtools/page/${id}`);
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: "JSON.stringify({diag: window.__kynexDiag ?? null, vis: document.visibilityState, build: document.querySelector('script[src*=index-]')?.src})", returnByValue: true } }));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) { const v = d.result?.result?.value; if (!v) { console.log(JSON.stringify(d).slice(0, 300)); process.exit(1); } const o = JSON.parse(v); writeFileSync(out, JSON.stringify(o.diag)); console.log("vis", o.vis, "build", o.build, "runs", o.diag?.runs?.map((r) => `${r.engine}:${r.frames.length}f`).join(" ")); ws.close(); } };
ws.onerror = (e) => { console.log("ws error", e.message); process.exit(1); };
