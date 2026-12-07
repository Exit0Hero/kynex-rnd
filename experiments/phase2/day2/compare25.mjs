// 2.5 controlled comparison (PHYSICAL): node compare25.mjs <label=diag.json[:runIndex]>...  -> one row per run.
// Same definitions as phone_profile.mjs / w25_detail.mjs. Camera rate is printed first: rows below ~27 fps are not the
// agreed 30 fps condition.
import { readFileSync } from "node:fs";
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], X = (a, k) => a[2 * K.indexOf(k)], Y = (a, k) => a[2 * K.indexOf(k) + 1];
const q = (a, p) => { a = a.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? a[Math.floor(p * (a.length - 1))] : NaN; };
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "n/a");
const rows = [];
for (const arg of process.argv.slice(2)) {
  const [label, spec] = arg.split("="); const [file, idx] = spec.split(":");
  const d = JSON.parse(readFileSync(file, "utf8")); const run = d.runs[idx === undefined ? d.runs.length - 1 : +idx];
  const F = run.frames.slice(1), t0 = F[0].start, t1 = F.at(-1).start, span = (t1 - t0) / 1000;
  const vf = run.videoFrames.filter(([t]) => t >= t0 && t <= t1);
  const gaps = F.slice(1).map((f, i) => f.start - F[i].start), camInt = 1000 / (vf.length / span);
  const lat = F.filter((f) => f.capture != null).map((f) => f.drawn - f.capture);
  const lt = run.longTasks.filter(([s]) => s >= t0 && s <= t1);
  const P = F.filter((f) => f.pose && f.raw && f.drawnPts);
  const bh = q(P.map((f) => (Y(f.raw, 27) + Y(f.raw, 28)) / 2 - Y(f.raw, 0)), 0.5);
  const res = (key) => { const o = []; for (let i = 1; i + 1 < P.length; i++) { const a = P[i].start - P[i - 1].start, b = P[i + 1].start - P[i].start; if (a > 1.5 * camInt || b > 1.5 * camInt) continue; for (const k of [15, 16, 25, 26, 27, 28]) o.push(Math.hypot(X(P[i][key], k) - (X(P[i - 1][key], k) * b + X(P[i + 1][key], k) * a) / (a + b), Y(P[i][key], k) - (Y(P[i - 1][key], k) * b + Y(P[i + 1][key], k) * a) / (a + b)) / bh * 100); } return o; };
  const ev = (k) => run.events.find((e) => e.kind === k)?.value;
  rows.push({ label, engine: run.engine, delegate: ev("delegate"), cameraFps: f1(vf.length / span), processedFps: f1(F.length / span), neverProcessedPct: f1(Math.max(0, vf.length - F.length) / vf.length * 100),
    updateGapsOver1_5FramesPct: f1(gaps.filter((g) => g > 1.5 * camInt).length / gaps.length * 100), inferMs: `${f1(q(F.map((f) => f.inferMs), .5))}/${f1(q(F.map((f) => f.inferMs), .95))}`,
    captureToDrawnMs: `${f1(q(lat, .5))}/${f1(q(lat, .95))}`, longTasksPerMin: f1(lt.length / span * 60), maxLongTaskMs: f1(Math.max(0, ...lt.map(([, x]) => x))),
    distalResidualP95RawDrawn: `${f1(q(res("raw"), .95))}/${f1(q(res("drawnPts"), .95))}`, reps: run.events.filter((e) => e.kind === "rep").length, partials: run.events.filter((e) => e.kind === "partial").length, seconds: f1(span) });
}
console.table(rows);
