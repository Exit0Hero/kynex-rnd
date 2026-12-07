// Camera sprint B: where does the still-standing shake come from? PHYSICAL phone diagnostics (raw model output, MR5).
// Still frames: raw hip height moved < 0.5% of body height over the last 0.5 s (the phone_profile definition).
//   node jitter_source.ts <diag.json> <run index> [fromS toS]
import { readFileSync } from "node:fs";
const [file, idx, from, to] = process.argv.slice(2);
const run = JSON.parse(readFileSync(file!, "utf8")).runs[Number(idx)];
const t0 = run.frames[0].start;
// pf: [t, aspect, 33 x (x,y,z,vis,presence) image, 33 x 4 world]
const F = run.frames.filter((f: any) => f.pf).map((f: any) => {
  const a = f.pf, img = (i: number) => ({ x: a[2 + i * 5]! * a[1]!, y: a[3 + i * 5]!, v: a[5 + i * 5]!, p: a[6 + i * 5]! });
  return { s: (f.start - t0) / 1000, t: a[0], img, drawn: f.drawnPts as number[] | null, start: f.start };
}).filter((f: any) => from === undefined || (f.s >= Number(from) && f.s <= Number(to)));
const J = { lSh: 11, rSh: 12, lWr: 15, rWr: 16, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnk: 27, rAnk: 28, nose: 0 };
const bh = (() => { const v = F.map((f: any) => (f.img(27).y + f.img(28).y) / 2 - f.img(0).y).sort((a: number, b: number) => a - b); return v[v.length >> 1]; })();
const q = (a: number[], p: number) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.floor(p * (s.length - 1))]! : NaN; };
const still: number[] = [];
for (let i = 1; i < F.length; i++) { let j = i; while (j > 0 && F[j - 1].start >= F[i].start - 500) j--; if (j < i && Math.abs((F[i].img(23).y + F[i].img(24).y) / 2 - (F[j].img(23).y + F[j].img(24).y) / 2) / bh < 0.005 && F[i].start - F[i - 1].start < 100) still.push(i); }
console.log(`frames ${F.length}, still ${still.length}, body height ${bh.toFixed(3)} (image height units)`);
console.log("joint     step p50/p95/p99 (% body)   lag-1 autocorr of step   vis p50   p95-steps at vis<0.9");
for (const [name, k] of Object.entries(J)) {
  const st = still.map((i) => Math.hypot(F[i].img(k).x - F[i - 1].img(k).x, F[i].img(k).y - F[i - 1].img(k).y) / bh * 100);
  const dx = still.map((i) => F[i].img(k).y - F[i - 1].img(k).y);
  let num = 0, den = 0; for (let n = 1; n < dx.length; n++) { num += dx[n]! * dx[n - 1]!; den += dx[n]! * dx[n]!; }
  const p95 = q(st, 0.95); const big = still.filter((i, n) => st[n]! >= p95);
  const lowVis = big.filter((i) => F[i].img(k).v < 0.9).length;
  console.log(`${name.padEnd(8)} ${q(st, 0.5).toFixed(2)} / ${p95.toFixed(2)} / ${q(st, 0.99).toFixed(2)}`.padEnd(38), (num / den).toFixed(2).padStart(6), "".padEnd(17), q(still.map((i) => F[i].img(k).v), 0.5).toFixed(2), "    ", `${lowVis}/${big.length}`);
}
// frame interval vs step size (all 8 body joints)
const B = [11, 12, 23, 24, 25, 26, 27, 28];
const step8 = still.map((i) => Math.hypot(...B.flatMap((k) => [F[i].img(k).x - F[i - 1].img(k).x, F[i].img(k).y - F[i - 1].img(k).y])) / Math.sqrt(8) / bh * 100);
const gap = still.map((i) => F[i].start - F[i - 1].start);
const longG = step8.filter((_, n) => gap[n]! > 45), shortG = step8.filter((_, n) => gap[n]! <= 45);
console.log(`8-joint step p50/p95: frame gap <= 45 ms ${q(shortG, 0.5).toFixed(2)}/${q(shortG, 0.95).toFixed(2)} (n ${shortG.length}); > 45 ms ${q(longG, 0.5).toFixed(2)}/${q(longG, 0.95).toFixed(2)} (n ${longG.length})`);
// slow wander vs flicker: std of position around 1 s moving mean vs around 0.2 s moving mean
const res = (w: number) => { const out: number[] = []; for (const i of still) { const W = F.filter((f: any) => Math.abs(f.start - F[i].start) <= w / 2); const m = W.reduce((s: number, f: any) => s + (f.img(25).y + f.img(26).y) / 2, 0) / W.length; out.push(((F[i].img(25).y + F[i].img(26).y) / 2 - m) / bh * 100); } return Math.sqrt(out.reduce((s, x) => s + x * x, 0) / out.length); };
console.log(`knee height residual SD around a moving mean: 0.2 s window ${res(200).toFixed(2)}%, 1 s ${res(1000).toFixed(2)}%, 3 s ${res(3000).toFixed(2)}%`);
// drawn (live) vs raw on still frames
const dr = still.filter((i) => F[i].drawn && F[i - 1].drawn).map((i) => Math.hypot(...[1, 2, 5, 6, 7, 8, 9, 10].flatMap((n) => [(F[i].drawn![2 * n]! - F[i - 1].drawn![2 * n]!) * run.frames[0].pf[1], F[i].drawn![2 * n + 1]! - F[i - 1].drawn![2 * n + 1]!])) / Math.sqrt(8) / bh * 100);
console.log(`live drawn 8-joint step p50/p95 ${q(dr, 0.5).toFixed(2)}/${q(dr, 0.95).toFixed(2)}; raw ${q(step8, 0.5).toFixed(2)}/${q(step8, 0.95).toFixed(2)}`);
