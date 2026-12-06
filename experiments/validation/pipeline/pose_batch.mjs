// Headless pose runs over decoded frame folders (pipeline/extract_frames.py output).
//   PLAYWRIGHT=<path to playwright package> node pose_batch.mjs <root served by serve.py> <models comma> <dir1> <dir2> ...
// Opens http://127.0.0.1:8765/run.html in headless Chromium, reloads the page for every video (WASM memory),
// skips logs that already exist, and prints ONLY frame/detection counts: never landmark values, so generating
// validation/test logs reveals nothing about either engine's behaviour.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const [root, models, ...dirs] = process.argv.slice(2);
if (!root || !models || !dirs.length) { console.error("usage: node pose_batch.mjs <root> <models> <dir...>"); process.exit(2); }
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
for (const d of dirs) {
  for (const m of models.split(",")) {
    if (existsSync(join(root, "out", `${d}_${m}.json`))) { console.log("skip", d, m); continue; }
    await page.goto("http://127.0.0.1:8765/run.html");
    await page.waitForFunction(() => window.ready === true);
    try {
      const r = await page.evaluate((c) => window.runPose(c), { name: `${d}_${m}`, dir: d, model: m, source: `${process.env.SOURCE ?? "unspecified"}, ${d}` });
      console.log(r.name, `${r.detected}/${r.frames}`);
    } catch (e) { console.log("ERROR", d, m, String(e).slice(0, 200)); }
  }
}
await browser.close();
