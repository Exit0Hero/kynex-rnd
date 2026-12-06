import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], X = (a, k) => a[2 * K.indexOf(k)], Y = (a, k) => a[2 * K.indexOf(k) + 1];
const q = (a, p) => { a = a.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? +a[Math.floor(p * (a.length - 1))].toFixed(1) : NaN; };
d.runs.forEach((r) => {
  const F = r.frames.slice(1), P = F.filter((f) => f.pose && f.raw && f.drawnPts);
  const bh = q(P.map((f) => (Y(f.raw, 27) + Y(f.raw, 28)) / 2 - Y(f.raw, 0)), 0.5);
  const ks = [15, 16, 25, 26, 27, 28];
  const hf = (key, sel) => { const o = []; for (let i = 1; i + 1 < P.length; i++) { const a = P[i].start - P[i - 1].start, b = P[i + 1].start - P[i].start; if (!sel(a, b)) continue; for (const k of ks) o.push(Math.hypot(X(P[i][key], k) - (X(P[i - 1][key], k) * b + X(P[i + 1][key], k) * a) / (a + b), Y(P[i][key], k) - (Y(P[i - 1][key], k) * b + Y(P[i + 1][key], k) * a) / (a + b)) / bh * 100); } return o; };
  const even = (a, b) => a < 75 && b < 75, uneven = (a, b) => (a < 75) !== (b < 75);
  const spikes = F.map((f, i) => [i, f.start, f.onFrameMs]).filter(([, , m]) => m > 10);
  const sg = spikes.slice(1).map((s, i) => s[1] - spikes[i][1]);
  console.log(`${r.engine} ${F[0]?.inferMs !== undefined ? "" : ""}distal-joint residual p95 (raw/drawn): even 1-frame ${q(hf("raw", even), .95)}/${q(hf("drawnPts", even), .95)}; around a skipped frame ${q(hf("raw", uneven), .95)}/${q(hf("drawnPts", uneven), .95)} %body | onFrame>10ms spikes every ${q(sg, .5)} ms (med)`);
});
