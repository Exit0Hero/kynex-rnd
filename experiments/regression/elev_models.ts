// Peak arm elevation per rep window, 3D world (Kynex armElevation) vs image-plane, per pose model.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [src, ...logs] = process.argv.slice(2);
const H = await import(pathToFileURL(src + "/exercises/helpers.ts").href);
const G = await import(pathToFileURL(src + "/geometry.ts").href);
const wins = [[7.9, 10.8], [12.5, 15.0], [16.6, 19.0], [20.1, 22.8], [25.8, 30.5], [32.1, 34.5], [36.1, 38.3]];
const elev2 = (f: any, s: string) => { // upper arm vs trunk midline, image plane, aspect-corrected
  const sh = G.imgS(f, s, "Shoulder"), el = G.imgS(f, s, "Elbow");
  const sm = G.mid2(G.img(f, 11), G.img(f, 12)), hm = G.mid2(G.img(f, 23), G.img(f, 24));
  return G.angle2(el, sh, { x: sh.x + hm.x - sm.x, y: sh.y + hm.y - sm.y });
};
const res: Record<string, { d3: number[]; d2: number[] }> = {};
for (const lp of logs) {
  const log = JSON.parse(readFileSync(lp, "utf8")); const t0 = log.frames[0].t; const name = lp.split(/[\/]/).pop()!.split("_")[0]!;
  const d3 = wins.map(() => -1), d2 = wins.map(() => -1);
  for (const fr of log.frames) {
    if (!fr.poses.length) continue; const s = (fr.t - t0) / 1000; const w = wins.findIndex(([a, b]) => s >= a! && s <= b!); if (w < 0) continue;
    const p = fr.poses[0];
    const image = p.i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v })), world = p.w.map(([x, y, z]: number[]) => ({ x, y, z, visibility: 1 }));
    const f = { t: fr.t, aspect: log.aspect, image, world };
    d3[w] = Math.max(d3[w]!, H.armElevation(f, "right") ?? -1); d2[w] = Math.max(d2[w]!, elev2(f, "right"));
  }
  res[name] = { d3, d2 };
  console.log(`${lp.split(/[\/]/).pop()!.padEnd(22)} 3D peaks ${d3.map((v) => v.toFixed(0)).join(" ")} | 2D peaks ${d2.map((v) => v.toFixed(0)).join(" ")}`);
}
const names = Object.keys(res);
for (const k of ["d3", "d2"] as const) {
  const spread = wins.map((_, i) => { const v = names.map((n) => res[n]![k][i]!); return Math.max(...v) - Math.min(...v); });
  console.log(`${k === "d3" ? "3D" : "2D"} inter-model spread per rep: ${spread.map((v) => v.toFixed(0)).join(" ")}  (mean ${(spread.reduce((a, b) => a + b) / spread.length).toFixed(1)}°)`);
}
