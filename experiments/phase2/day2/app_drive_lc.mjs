// Drive the real Kynex app (https://192.168.31.75:3443) in headless Chromium with a recorded video as the camera.
//   node app_drive.mjs <y4m> <outdir> <step...>   steps: "goto:/path" "click:<text>" "wait:<ms>" "shot:<name>"
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.LOCALAPPDATA + "/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const [y4m, out, ...steps] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: !process.env.HEADED, args: ["--mute-audio", ...(process.env.GPU ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : []), "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${y4m}`] });
const { existsSync } = await import("node:fs");
const STATE = new URL(process.env.STATE ?? "./state_https.json", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const ctx = await browser.newContext({ ...(existsSync(STATE) ? { storageState: STATE } : {}), viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, permissions: ["camera", "microphone"], ignoreHTTPSErrors: true });
// Log every voice output (speech synthesis and voice clips) with time, page and visibility; audio itself is muted.
await ctx.addInitScript(() => {
  const log = (kind, text) => console.log(`[voice] ${Date.now()} ${kind} vis=${document.visibilityState} path=${location.pathname} ${String(text).slice(0, 80)}`);
  if (window.speechSynthesis) {
    const sp = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => { log("tts", u.text); u.volume = 0; return sp(u); };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (this instanceof HTMLAudioElement) log("clip", this.src.split("/").slice(-1)[0]); return play.call(this); };
});
await ctx.addInitScript(() => {
  const lc = (window.__lc = { gum: 0, tracks: [], workersCreated: 0, workersTerminated: 0 });
  const md = navigator.mediaDevices;
  if (md?.getUserMedia) { const g = md.getUserMedia.bind(md); md.getUserMedia = async (c) => { lc.gum++; const s = await g(c); lc.tracks.push(...s.getTracks()); return s; }; }
  const W = window.Worker;
  window.Worker = class extends W { constructor(...a) { super(...a); lc.workersCreated++; } terminate() { lc.workersTerminated++; return super.terminate(); } };
  window.__lcSnap = () => ({ gum: lc.gum, liveTracks: lc.tracks.filter((t) => t.readyState === "live").length, workersCreated: lc.workersCreated, workersTerminated: lc.workersTerminated });
});
const page = await ctx.newPage();
let cdp = null;
let other = null;
const logs = [];
page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto("https://192.168.31.75:3443/");
const me = await page.request.get("https://192.168.31.75:3443/api/auth/me");
if (process.env.NOAUTH) logs.push("no auto sign-in");
else if (me.status() !== 200) {
  const r1 = await page.request.post("https://192.168.31.75:3443/api/auth/code", { data: { mobile: "+919999900001" } });
  const r2 = await page.request.post("https://192.168.31.75:3443/api/auth/code/verify", { data: { mobile: "+919999900001", code: "123456" } });
  logs.push(`auth ${r1.status()} ${r2.status()}`);
  if (r2.status() === 200) await ctx.storageState({ path: STATE });
} else logs.push("auth reused");
for (const s of steps) {
  const [k, ...rest] = s.split(":"); const v = rest.join(":");
  try {
    if (k === "goto") await page.goto("https://192.168.31.75:3443" + v);
    else if (k === "click") await page.getByText(v, { exact: false }).first().click({ timeout: 8000 });
    else if (k === "role") await page.getByRole("button", { name: v }).first().click({ timeout: 8000 });
    else if (k === "check") await page.getByRole("checkbox").nth(Number(v)).click({ timeout: 8000 });
    else if (k === "exact") await page.getByRole("button", { name: v, exact: true }).first().click({ timeout: 8000 });
    else if (k === "fill") { const [lab, val] = v.split("="); await page.getByRole("textbox").nth(Number(lab)).fill(val); }
    else if (k === "ls") { const [key, val] = v.split("="); await page.evaluate(([a, b]) => localStorage.setItem(a, b), [key, val]); }
    else if (k === "diag") writeFileSync(`${out}/${v}.json`, JSON.stringify(await page.evaluate(() => window.__kynexDiag ?? null)));
    else if (k === "hide") { other = await ctx.newPage(); await other.goto("about:blank"); await other.bringToFront(); logs.push(`[mark] ${Date.now()} hidden; kynex vis=${await page.evaluate(() => document.visibilityState)}`); }
    else if (k === "show") { await page.bringToFront(); await other?.close(); logs.push(`[mark] ${Date.now()} shown`); }
    else if (k === "back") await page.goBack();
    else if (k === "probe") logs.push(`[probe] ${Date.now()} ${v} ` + JSON.stringify(await page.evaluate(() => ({ path: location.pathname, vis: document.visibilityState, speaking: speechSynthesis.speaking, pending: speechSynthesis.pending, clips: [...document.querySelectorAll("audio")].length }))));
    else if (k === "begin") {
      // From home: resume an open session, or start an extra one (pain check 0).
      const cont = page.getByText("Continue session", { exact: false }).first();
      if (await cont.isVisible().catch(() => false)) await cont.click();
      else {
        const fresh = page.getByText("Start session", { exact: false }).first();
        if (await fresh.isVisible().catch(() => false)) await fresh.click();
        else await page.getByText("Do an extra session", { exact: false }).first().click({ timeout: 8000 });
        await page.waitForTimeout(2500);
        await page.getByText("0", { exact: false }).first().click({ timeout: 8000 });
        await page.getByRole("button", { name: "Continue" }).first().click({ timeout: 8000 });
      }
    }
    else if (k === "evalfile") { const [file, json] = v.split("|"); const src = (await import("node:fs")).readFileSync(file, "utf8"); logs.push("EVAL " + JSON.stringify(await page.evaluate(`(${src})(${json})`))); }
    else if (k === "lc") logs.push(`[lc] ${Date.now()} ${v} ` + JSON.stringify(await page.evaluate(() => window.__lcSnap())));
    else if (k === "profon") { cdp ??= await ctx.newCDPSession(page); await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start"); logs.push(`[mark] ${Date.now()} profiler on`); }
    else if (k === "profoff") { const { profile } = await cdp.send("Profiler.stop"); writeFileSync(`${out}/${v}.cpuprofile`, JSON.stringify(profile)); }
    else if (k === "mark") logs.push(`[mark] ${Date.now()} ${v}`);
    else if (k === "wait") await page.waitForTimeout(Number(v));
    else if (k === "shot") await page.screenshot({ path: `${out}/${v}.png` });
    else if (k === "text") logs.push(`TEXT ${v}: ` + (await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 600));
    logs.push(`ok ${s}`);
  } catch (e) { logs.push(`FAIL ${s}: ${String(e).split("\n")[0]}`); }
}
await ctx.storageState({ path: STATE });
writeFileSync(`${out}/log.txt`, logs.join("\n"));
await browser.close();
console.log(logs.filter((l) => !l.startsWith("[debug]")).join("\n"));
