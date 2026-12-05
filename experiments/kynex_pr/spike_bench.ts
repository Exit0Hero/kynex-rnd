// Head-to-head: M1 PoseSmoother spike guard vs LandmarkConfidence, identical synthetic inputs.
// Usage: node spike_bench.ts <kynex lib/motion/src> <path to confidence.ts>
import { pathToFileURL } from "node:url";
import { join } from "node:path";
const [SRC, CONF] = process.argv.slice(2);
const { PoseSmoother } = await import(pathToFileURL(join(SRC, "filters.ts")).href);
const { LandmarkConfidence } = await import(pathToFileURL(CONF).href);

const N = 33, J = 25, DT = 1000 / 30, M_PER_UNIT = 2.8; // ~1.7 m person fills ~0.6 of frame height
type P = { x: number; y: number; z: number; visibility: number };
function frame(t: number, x: number, y: number, wx: number, wy: number) {
  const image: P[] = Array.from({ length: N }, (_, i) => ({ x: 0.3 + 0.01 * i, y: 0.5, z: 0, visibility: 0.9 }));
  const world: P[] = Array.from({ length: N }, (_, i) => ({ x: 0.01 * i, y: 0, z: 0, visibility: 0.9 }));
  image[J] = { x, y, z: 0, visibility: 0.9 };
  world[J] = { x: wx, y: wy, z: 0, visibility: 0.9 };
  return { t, aspect: 1, image, world };
}
type Cfg = "M1" | "Mine" | "M1+Mine";
function runner(cfg: Cfg) {
  const sm = new PoseSmoother(), lc = new LandmarkConfidence();
  return (f: any): boolean => { // returns true if joint J is HIDDEN (excluded) on this frame
    if (cfg === "Mine") return lc.update(f)[J] < 0.2;
    const s = sm.apply(f);
    if ((s.image[J].visibility ?? 1) < 0.2) return true;
    if (cfg === "M1+Mine") return lc.update(s)[J] < 0.2;
    return false;
  };
}
const CFGS: Cfg[] = ["M1", "Mine", "M1+Mine"];
const out: string[] = [];

// S1: legitimate fast motion, sinusoidal sweep, peak speed v (image units/s). Count false exclusions.
out.push("S1 false exclusions during legit motion (90 frames, sinusoid, peak speed units/s)");
for (const v of [0.5, 1, 2, 4, 6, 8]) {
  const row = [`  v=${v}`];
  for (const c of CFGS) {
    const r = runner(c); let fe = 0;
    const A = Math.min(0.35, v / (2 * Math.PI * 1.5)), w = v / A;      // amplitude capped in-frame
    for (let k = 0; k < 90; k++) { const t = k * DT, x = 0.5 + A * Math.sin(w * t / 1000);
      if (r(frame(t, x, 0.5, (x - 0.5) * M_PER_UNIT, 0)) && k > 2) fe++; }
    row.push(`${c}=${fe}`);
  }
  out.push(row.join("  "));
}
// S2: single-frame spike of magnitude m. "both" = image+world jump; "2D-only" = world stays put.
for (const kind of ["both", "2D-only"] as const) {
  out.push(`S2 single-frame spike detected? (${kind})  [Y = excluded on spike frame]`);
  for (const m of [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5]) {
    const row = [`  m=${m}`];
    for (const c of CFGS) {
      const r = runner(c);
      for (let k = 0; k < 20; k++) r(frame(k * DT, 0.4, 0.5, 0, 0));
      const hit = r(frame(20 * DT, 0.4 + m, 0.5, kind === "both" ? m * M_PER_UNIT : 0, 0));
      // recovery: frames after the spike until the joint is usable again (cap 10)
      let rec = 0; for (let k = 21; k < 31; k++) { if (!r(frame(k * DT, 0.4, 0.5, 0, 0))) break; rec++; }
      row.push(`${c}=${hit ? "Y" : "n"}/rec${rec}`);
    }
    out.push(row.join("  "));
  }
}
// S4: genuine relocation (person steps sideways 0.3 units and stays). Frames until accepted.
out.push("S4 genuine relocation by 0.3 units (both image+world): frames excluded before re-accepted");
{ const row = ["  "]; for (const c of CFGS) { const r = runner(c);
    for (let k = 0; k < 20; k++) r(frame(k * DT, 0.4, 0.5, 0, 0));
    let ex = 0; for (let k = 20; k < 50; k++) { if (r(frame(k * DT, 0.7, 0.5, 0.3 * M_PER_UNIT, 0))) ex++; else break; }
    row.push(`${c}=${ex}`); } out.push(row.join("  ")); }
console.log(out.join("\n"));
