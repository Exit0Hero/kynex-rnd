// Measurement-validity review of the A1 lag estimate, on saved runs only (no new tests).
import { readFileSync } from "node:fs";
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], Y = (a, k) => a[2 * K.indexOf(k) + 1];
const J = { hip: [23, 24], knee: [25, 26], wrist: [15, 16] };
const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))]; };
const sd = (a) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };
function series(dir) {
  const run = JSON.parse(readFileSync(`${dir}/diag.json`, "utf8")).runs.at(-1);
  const T0 = run.events.find((e) => e.kind === "stream").t;
  const fr = run.frames.filter((f) => f.capture != null && f.pose).map((f) => ({ ...f, it: (f.capture - T0) / 1000 }));
  const M = fr.filter((f) => f.it >= 10.5 && f.it < 24.5);
  const bh = q(M.map((f) => (Y(f.raw, 27) + Y(f.raw, 28)) / 2 - Y(f.raw, 0)), 0.5);
  return { M, bh };
}
// cross-correlation lag on a 1 ms grid, parabolic peak refinement, over [a,b) seconds of input time
function lag(M, ks, a = 10.5, b = 24.5) {
  const P = M.filter((f) => f.it >= a && f.it < b), t = P.map((f) => f.start);
  const r = P.map((f) => ks.reduce((s, k) => s + Y(f.raw, k), 0) / ks.length), d = P.map((f) => ks.reduce((s, k) => s + Y(f.drawnPts, k), 0) / ks.length);
  const g = []; for (let x = t[0]; x <= t.at(-1); x += 1) g.push(x);
  const I = (v) => { let j = 0; return g.map((x) => { while (j < t.length - 2 && t[j + 1] < x) j++; const w = (x - t[j]) / (t[j + 1] - t[j] || 1); return v[j] + w * (v[j + 1] - v[j]); }); };
  const A = I(r), B = I(d), ma = A.reduce((s, x) => s + x) / A.length, mb = B.reduce((s, x) => s + x) / B.length;
  const sa = sd(A), sb = sd(B), C = [];
  for (let L = 0; L <= 200; L++) { let c = 0; for (let i = 0; i + L < B.length; i++) c += (A[i] - ma) * (B[i + L] - mb); C.push(c / (B.length - L) / (sa * sb)); }
  let L = C.indexOf(Math.max(...C));
  const fine = L > 0 && L < 200 ? L + (C[L - 1] - C[L + 1]) / (2 * (C[L - 1] - 2 * C[L] + C[L + 1])) : L;
  const flat = C.filter((c) => c >= C[L] - 0.001).length; // ms within 0.001 of the peak
  return { lag: fine, peak: C[L], flatMs: flat };
}
const rows = [];
for (const [set, root] of [["baseline", "p2out"], ["attempt2", "p2out_fix2"]])
  for (const c of ["002_squat_good_front", "003_squat_good_front", "004_squat_good_front", "002_squat_good_side"])
    for (const e of ["Original", "Experimental"]) for (const rep of [1, 2, 3]) {
      const { M, bh } = series(`${root}/${c}_${e}_${rep}`);
      // input sampling: source frames are 15 fps; count distinct raw values per second
      const distinct = M.filter((f, i) => i === 0 || f.raw[1] !== M[i - 1].raw[1]).length / 14;
      for (const [jn, ks] of Object.entries(J)) {
        const raw = M.map((f) => ks.reduce((s, k) => s + Y(f.raw, k), 0) / ks.length / bh * 100);
        const amp = q(raw, 0.95) - q(raw, 0.05);
        const noise = sd(raw.slice(2).map((v, i) => v - 2 * raw[i + 1] + raw[i])) / Math.sqrt(6); // second-difference noise estimate
        const all = lag(M, ks);
        const jk = [0, 1, 2, 3, 4].map((i) => { const a = 10.5 + i * 2.8; return lag(M.filter((f) => f.it < a || f.it >= a + 2.8), ks).lag; });
        const m = jk.reduce((s, x) => s + x) / 5, se = Math.sqrt((4 / 5) * jk.reduce((s, x) => s + (x - m) ** 2, 0));
        rows.push({ set, c: c.replace("_squat_good", ""), e, rep, j: jn, amp, snr: amp / noise, srcFps: distinct, ...all, se });
      }
    }
const fx = (v, n = 1) => v.toFixed(n);
console.log("set | case | engine | joint | raw range %BH | range/noise | distinct raw samples/s | lag ms (3 repeats) | jackknife SE ms | 95% CI (rep 1) | peak r | flat peak ms");
const grp = {};
for (const r of rows) (grp[[r.set, r.c, r.e, r.j].join("|")] ??= []).push(r);
for (const [k, a] of Object.entries(grp)) {
  const r0 = a[0];
  console.log([k.replaceAll("|", " | "), fx(r0.amp), fx(r0.snr, 0), fx(r0.srcFps, 0), a.map((r) => fx(r.lag)).join(", "), a.map((r) => fx(r.se)).join(", "), `${fx(r0.lag - 1.96 * r0.se, 0)}-${fx(r0.lag + 1.96 * r0.se, 0)}`, fx(r0.peak, 3), r0.flatMs].join(" | "));
}
