// Camera sprint B: frozen offline evaluation of display filters (CAMERA_ROADMAP.md, b5549ee) on the owner's PHYSICAL
// raw model output. Every filter sees the identical raw stream (frames with a pose, in order; reset after a gap > 500 ms).
//   node eval_display.ts <engine src> <original_diag_1.json> <experimental_diag_3.json> [filter names...]
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const [src, origFile, expFile, ...names] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const O = JSON.parse(readFileSync(origFile!, "utf8")).runs, X = JSON.parse(readFileSync(expFile!, "utf8")).runs;
const SEG = {
  stillO: { run: O[1], from: 4, to: 17 }, stillX: { run: X[0], from: 87, to: 132 },
  moveO: { run: O[2], from: 15, to: 55 }, moveX: { run: X[1], from: 10, to: 43 },
};
const B8 = [11, 12, 23, 24, 25, 26, 27, 28];
const makers: Record<string, () => { apply(f: any): any; reset(): void }> = {
  current: () => new E.DisplaySmoother(),
  original: () => new E.PoseSmoother(),
  raw: () => ({ apply: (f: any) => f, reset() {} }),
};
if (E.AdaptiveDisplaySmoother) makers.adaptive = () => new E.AdaptiveDisplaySmoother();
const use = names.length ? names : Object.keys(makers);
const q = (a: number[], p: number) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.floor(p * (s.length - 1))]! : NaN; };
function stream(seg: any, mk: () => any) {
  const flt = mk(); const t0 = seg.run.frames[0].start; const out: { s: number; t: number; raw: any; dr: any; ms: number }[] = [];
  let last = -Infinity;
  for (const fr of seg.run.frames) {
    if (!fr.pf) continue;
    const f = E.unpackDiagFrame(fr.pf);
    if (f.t - last > 500) flt.reset(); last = f.t;
    const a = performance.now(); const d = flt.apply(f); const ms = performance.now() - a;
    const s = (fr.start - t0) / 1000;
    if (s >= seg.from && s <= seg.to) out.push({ s, t: f.t, raw: f, dr: d, ms });
  }
  return out;
}
const P = (f: any, i: number) => ({ x: f.image[i].x * f.aspect, y: f.image[i].y });
const bodyH = (S: any[]) => q(S.map((x) => (P(x.raw, 27).y + P(x.raw, 28).y) / 2 - P(x.raw, 0).y), 0.5);
function jitter(S: any[]) {
  const bh = bodyH(S); const st: number[] = [];
  for (let i = 1; i < S.length; i++) st.push(Math.sqrt(B8.reduce((s, k) => s + (P(S[i].dr, k).x - P(S[i - 1].dr, k).x) ** 2 + (P(S[i].dr, k).y - P(S[i - 1].dr, k).y) ** 2, 0) / 8) / bh * 100);
  return [q(st, 0.5), q(st, 0.95)];
}
function lagOf(S: any[], get: (f: any) => number) {
  const t = S.map((x) => x.t), r = S.map((x) => get(x.raw)), d = S.map((x) => get(x.dr));
  const g: number[] = []; for (let x = t[0]!; x <= t.at(-1)!; x += 1) g.push(x);
  const I = (v: number[]) => { let j = 0; return g.map((x) => { while (j < t.length - 2 && t[j + 1]! < x) j++; const w = (x - t[j]!) / (t[j + 1]! - t[j]! || 1); return v[j]! + w * (v[j + 1]! - v[j]!); }); };
  const A = I(r), B = I(d), ma = A.reduce((s, x) => s + x) / A.length, mb = B.reduce((s, x) => s + x) / B.length, C: number[] = [];
  for (let L = -50; L <= 300; L++) { let c = 0, n = 0; for (let i = Math.max(0, -L); i + L < B.length && i < A.length; i++) { c += (A[i]! - ma) * (B[i + L]! - mb); n++; } C.push(c / n); }
  const k = C.indexOf(Math.max(...C)); const L = k - 50;
  return k > 0 && k < C.length - 1 ? L + (C[k - 1]! - C[k + 1]!) / (2 * (C[k - 1]! - 2 * C[k]! + C[k + 1]!)) : L;
}
const hipY = (f: any) => (f.image[23].y + f.image[24].y) / 2, kneeY = (f: any) => (f.image[25].y + f.image[26].y) / 2;
function overshoot(S: any[], get: (f: any) => number) {
  const bh = bodyH(S); const o: number[] = [];
  for (let i = 0; i < S.length; i++) { const W = S.filter((x) => Math.abs(x.t - S[i].t) <= 100).map((x) => get(x.raw)); const v = get(S[i].dr); o.push(Math.max(0, v - Math.max(...W), Math.min(...W) - v) / bh * 100); }
  return q(o, 0.99);
}
function frozen(S: any[]) {
  const bh = bodyH(S); let n = 0;
  for (const k of B8) for (let i = 0; i < S.length; i++) { const j = S.findIndex((x) => x.t >= S[i].t - 300); if (j >= i) continue;
    const rm = Math.hypot(P(S[i].raw, k).x - P(S[j].raw, k).x, P(S[i].raw, k).y - P(S[j].raw, k).y) / bh, dm = Math.hypot(P(S[i].dr, k).x - P(S[j].dr, k).x, P(S[i].dr, k).y - P(S[j].dr, k).y) / bh;
    if (rm > 0.03 && dm < 0.005) { n++; i += 10; } }
  return n;
}
function distortion(S: any[]) {
  const r: number[] = []; const len = (f: any, a: number, b: number) => Math.hypot(P(f, a).x - P(f, b).x, P(f, a).y - P(f, b).y);
  for (const x of S) for (const [a, b] of [[23, 25], [24, 26], [25, 27], [26, 28]]) r.push(len(x.dr, a!, b!) / len(x.raw, a!, b!));
  return [q(r, 0.01), q(r, 0.99)];
}
const f2 = (x: number) => x.toFixed(2);
console.log("filter    J still O (p50/p95)  J still X (p50/p95)  L hip O/X, knee O/X (ms) -> median   O p99 O/X   Z   D p1-p99      cost ms p95");
for (const n of use) {
  const so = stream(SEG.stillO, makers[n]!), sx = stream(SEG.stillX, makers[n]!), mo = stream(SEG.moveO, makers[n]!), mx = stream(SEG.moveX, makers[n]!);
  const [jo5, jo95] = jitter(so), [jx5, jx95] = jitter(sx);
  const L = [lagOf(mo, hipY), lagOf(mx, hipY), lagOf(mo, kneeY), lagOf(mx, kneeY)];
  const Lm = [...L].sort((a, b) => a - b); const Lmed = (Lm[1]! + Lm[2]!) / 2;
  const d = distortion([...mo, ...mx]);
  console.log(n.padEnd(9), `${f2(jo5)}/${f2(jo95)}`.padEnd(20), `${f2(jx5)}/${f2(jx95)}`.padEnd(20), `${L.map((x) => x.toFixed(0)).join(",")} -> ${Lmed.toFixed(1)}`.padEnd(26),
    `${f2(Math.max(overshoot(mo, hipY), overshoot(mo, kneeY)))}/${f2(Math.max(overshoot(mx, hipY), overshoot(mx, kneeY)))}`.padEnd(11), String(frozen([...mo, ...mx]) + frozen(so) + frozen(sx)).padEnd(3), `${d[0]!.toFixed(3)}-${d[1]!.toFixed(3)}`.padEnd(13), q([...so, ...mo].map((x) => x.ms), 0.95).toFixed(3));
}
