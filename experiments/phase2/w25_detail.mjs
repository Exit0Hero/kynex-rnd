import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], X = (a, k) => a[2 * K.indexOf(k)], Y = (a, k) => a[2 * K.indexOf(k) + 1];
const q = (a, p) => { a = a.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? +a[Math.floor(p * (a.length - 1))].toFixed(1) : NaN; };
const names = ["squat", "shoulder flexion", "shoulder abduction"];
d.runs.forEach((r, ri) => {
  const F = r.frames.slice(1);
  const busy = F.map((f) => f.drawn - f.start);
  const gaps = F.slice(1).map((f, i) => f.start - F[i].start);
  const P = F.filter((f) => f.pose && f.raw && f.drawnPts);
  const bh = q(P.map((f) => (Y(f.raw, 27) + Y(f.raw, 28)) / 2 - Y(f.raw, 0)), 0.5);
  // high-frequency shake: distance of each point from the mean of its neighbours (prev, next), % body height
  const hf = (key, ks) => { const o = []; for (let i = 1; i + 1 < P.length; i++) { if (P[i + 1].start - P[i - 1].start > 140) continue; for (const k of ks) o.push(Math.hypot(X(P[i][key], k) - (X(P[i - 1][key], k) + X(P[i + 1][key], k)) / 2, Y(P[i][key], k) - (Y(P[i - 1][key], k) + Y(P[i + 1][key], k)) / 2) / bh * 100); } return o; };
  const sets = { shoulders: [11, 12], wrists: [15, 16], hips: [23, 24], knees: [25, 26], ankles: [27, 28] };
  console.log(`\n=== ${names[ri]}  frames ${F.length}  body height ${(bh * 100).toFixed(0)}% of frame`);
  console.log(`send->drawn ms med/p95/p99 ${q(busy, .5)}/${q(busy, .95)}/${q(busy, .99)}; >50 ms ${(busy.filter((b) => b > 50).length / busy.length * 100).toFixed(1)}%`);
  console.log(`update gaps: ~1 frame (<75 ms) ${(gaps.filter((g) => g < 75).length / gaps.length * 100).toFixed(1)}%, 2 frames ${(gaps.filter((g) => g >= 75 && g < 125).length / gaps.length * 100).toFixed(1)}%, longer ${(gaps.filter((g) => g >= 125).length / gaps.length * 100).toFixed(1)}%`);
  const of = F.map((f) => f.onFrameMs); console.log(`onFrame ms >10: ${(of.filter((x) => x > 10).length / of.length * 100).toFixed(1)}% of frames; p99 ${q(of, .99)}`);
  for (const [n, ks] of Object.entries(sets)) console.log(`  shake ${n.padEnd(9)} raw p50/p95 ${q(hf("raw", ks), .5)}/${q(hf("raw", ks), .95)}  drawn ${q(hf("drawnPts", ks), .5)}/${q(hf("drawnPts", ks), .95)} % body`);
  if (ri === 2) { // wrist raises per arm: wrist above shoulder
    for (const [w, s] of [[15, 11], [16, 12]]) { let up = false, n = 0; const t = []; for (const f of P) { const h = (Y(f.raw, s) - Y(f.raw, w)) / bh; if (!up && h > 0.05) { up = true; n++; t.push(((f.start - r.frames[0].start) / 1000).toFixed(0)); } else if (up && h < -0.1) up = false; } console.log(`  landmark ${w} wrist above shoulder: ${n} times at s ${t.join(",")}`); }
  }
});
