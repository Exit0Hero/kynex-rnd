// Phase 4 UN diagnosis (after the attempt): why 1 s windows outside reps are not stationary on recordings.
// Counts, per window that lies outside every rep (+-300 ms): unreliable frame, gap, or fitted change > residual SD; and
// the distribution of fitted change / residual SD. Engine behaviour only.   node stationary_diag.ts <engine src>
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const E = await import(pathToFileURL(resolve(process.argv[2]!, "index.ts")).href);
const data = resolve(here, "../regression/data");
const files = readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz") && !f.includes("_side")).sort();
const files2 = [["owner_rec1", resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz"), "shoulder-flexion"]];
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
const why: Record<string, number> = { unreliable: 0, gap: 0, moving: 0, stationary: 0 };
const ratio: number[] = [], noise: number[] = [], change: number[] = [];
for (const [name, file, ex] of [...files.map((f) => [f, resolve(data, "mendeley_squat", f), "squat"]), ...files2]) {
  const def = E.getExercise(ex);
  const raw = E.framesFromReplayLog(JSON.parse(gunzipSync(readFileSync(file!)).toString("utf8"))).filter(Boolean);
  const { result } = E.replay(def, raw);
  const sm = new E.PoseSmoother();
  const side = result.reps[0]?.side ?? "left";
  const S = raw.map((f: any) => sm.apply(f)).map((f: any) => {
    const s = def.laterality === "bilateral" ? E.nearSide(f) : side;
    const v = def.metric.compute(f, s, { baseline: null });
    return { t: f.t, v: v ?? NaN, p: 0, ok: Number.isFinite(v) && E.reliable(f, def.required(s)) };
  });
  const busy = (t0: number, t1: number) => result.reps.some((r: any) => t0 < r.endMs + 300 && t1 > r.startMs - 300);
  for (let i = 0; i < S.length; i += 5) {
    const w = S.filter((x: any) => x.t >= S[i].t && x.t < S[i].t + 1000);
    if (w.length < 8 || w[w.length - 1].t - w[0].t < 900 || busy(w[0].t, w[w.length - 1].t)) continue;
    if (!w.every((x: any) => x.ok)) { why.unreliable!++; continue; }
    if (w.some((x: any, k: number) => k && x.t - w[k - 1].t > 500)) { why.gap!++; continue; }
    // Same fit as stationaryWindow, reporting the ratio.
    const t0 = (w[0].t + w[w.length - 1].t) / 2, sc = (w[w.length - 1].t - w[0].t) / 2;
    const X = w.map((x: any) => (x.t - t0) / sc), Y = w.map((x: any) => x.v);
    const n = X.length; let best = { ss: Infinity, lo: 0, hi: 0 };
    // Normal equations via the library function: stationary or not, plus our own ratio.
    const st = E.stationaryWindow(w);
    const m = (k: number) => X.reduce((a: number, x: number) => a + x ** k, 0);
    const A = [[n, m(1), m(2)], [m(1), m(2), m(3)], [m(2), m(3), m(4)]], B = [0, 1, 2].map((k) => X.reduce((a: number, x: number, j: number) => a + Y[j] * x ** k, 0));
    for (let c = 0; c < 3; c++) for (let r = c + 1; r < 3; r++) { const f = A[r]![c]! / A[c]![c]!; for (let k = 0; k < 3; k++) A[r]![k]! -= f * A[c]![k]!; B[r]! -= f * B[c]!; }
    const co = [0, 0, 0]; for (let r = 2; r >= 0; r--) co[r] = (B[r]! - [0, 1, 2].filter((k) => k > r).reduce((a, k) => a + A[r]![k]! * co[k]!, 0)) / A[r]![r]!;
    const fit = X.map((x: number) => co[0]! + co[1]! * x + co[2]! * x * x);
    const ss = Y.reduce((a: number, y: number, j: number) => a + (y - fit[j]!) ** 2, 0);
    const sd = Math.sqrt(ss / (n - 3)), ch = Math.max(...fit) - Math.min(...fit);
    void best;
    ratio.push(ch / sd); noise.push(sd); change.push(ch);
    why[st ? "stationary" : "moving"]!++;
  }
}
console.log("windows outside reps:", JSON.stringify(why));
console.log("fitted change / residual SD: p10", q(ratio, 0.1).toFixed(2), "p50", q(ratio, 0.5).toFixed(2), "p90", q(ratio, 0.9).toFixed(2));
console.log("residual SD deg: p50", q(noise, 0.5).toFixed(2), "| fitted change deg: p10", q(change, 0.1).toFixed(1), "p50", q(change, 0.5).toFixed(1), "p90", q(change, 0.9).toFixed(1));
