// node phone_config.mjs <tabId> <original|exp-noworker|exp-worker>: sets the engine and worker switch in the Kynex tab,
// keeps camera diag on, and reloads the home page. Touches only Kynex's own localStorage keys.
const [id, cfg] = process.argv.slice(2);
const set = { original: ["original", null], "exp-noworker": ["experimental", null], "exp-worker": ["experimental", "on"] }[cfg];
if (!set) { console.log("config must be original | exp-noworker | exp-worker"); process.exit(1); }
const expr = `(() => { localStorage.setItem("kynex-camera-diag", "1"); localStorage.setItem("kynex-motion-engine", ${JSON.stringify(set[0])});
  ${set[1] ? `localStorage.setItem("kynex-pose-worker", ${JSON.stringify(set[1])});` : `localStorage.removeItem("kynex-pose-worker");`}
  setTimeout(() => (location.href = location.origin + "/"), 100); return ${JSON.stringify(cfg)}; })()`;
const ws = new WebSocket(`ws://localhost:9222/devtools/page/${id}`);
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: expr, returnByValue: true } }));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) { console.log("set", JSON.stringify(d.result?.result?.value)); ws.close(); } };
