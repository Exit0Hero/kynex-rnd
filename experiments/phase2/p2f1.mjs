import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8")); const r = d.runs[+(process.argv[3] ?? 0)];
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], P = (a, k) => [a[2 * K.indexOf(k)], a[2 * K.indexOf(k) + 1]];
const box = { x0: 0.06, y0: 0.02, x1: 0.94, y1: 0.98 }, PTS = [0, 11, 12, 23, 24, 25, 26, 27, 28];
const t0 = r.frames[0].start;
const bySec = new Map();
for (const f of r.frames) {
  const s = Math.floor((f.start - t0) / 1000); const b = bySec.get(s) ?? { n: 0, pose: 0, out0: {}, out5: {}, nose: [], ank: [], xs: [] }; bySec.set(s, b); b.n++;
  const a = f.drawn ? (f.drawnPts ?? f.raw) : null; const src = f.raw; if (!f.pose || !src) continue; b.pose++;
  for (const k of PTS) { const [x, y] = P(src, k); const o = (sl) => x < box.x0 - sl ? "L" : x > box.x1 + sl ? "R" : y < box.y0 - sl ? "T" : y > box.y1 + sl ? "B" : null;
    const o0 = o(0), o5 = o(0.05); if (o0) b.out0[k + o0] = (b.out0[k + o0] ?? 0) + 1; if (o5) b.out5[k + o5] = (b.out5[k + o5] ?? 0) + 1; }
  b.nose.push(P(src, 0)[1]); b.ank.push(Math.max(P(src, 27)[1], P(src, 28)[1])); b.xs.push(...[11, 12, 23, 24, 27, 28].map((k) => P(src, k)[0]));
}
const ev = r.events.filter((e) => ["placement", "lost", "rep", "counting"].includes(e.kind)).map((e) => [Math.floor((e.t - t0) / 1000), e.kind + (e.value === false ? "-" : "")]);
const md = (a) => a.length ? a.sort((x, y) => x - y)[a.length >> 1].toFixed(2) : "-";
for (const [s, b] of [...bySec].sort((a, b) => a[0] - b[0])) {
  console.log(String(s).padStart(3), `pose ${b.pose}/${b.n}`.padEnd(11), `nose y ${md(b.nose)} ankle y ${md(b.ank)} x ${b.xs.length ? Math.min(...b.xs).toFixed(2) + ".." + Math.max(...b.xs).toFixed(2) : "-"}`.padEnd(44),
    "out(0):", JSON.stringify(b.out0).padEnd(40), "out(.05):", JSON.stringify(b.out5), ev.filter((e) => e[0] === s).map((e) => e[1]).join(" "));
}
