// Replays a bench v3.2+ CSV (raw world landmarks, columns w<j>_x/_y/_z/_v/_in) through Kynex's
// actual SegmentLengthGuard, loaded from the fork at run time (no Kynex source is copied here).
//
//   node segment_noise.ts <kynex>/lib/motion/src <recording.csv>
//
// Reports, per body segment, how far real lengths deviate from the guard's own running reference
// (|ln(len/ref)| percentiles) and how many joint-frames each candidate tolerance would withhold.
// There is no ground truth in a phone recording: a withheld joint is either a real landmark error
// or a false exclusion. Use alongside the video to judge which; do not read it as accuracy.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [src, csvPath] = process.argv.slice(2);
if (!src || !csvPath) {
  console.error("usage: node segment_noise.ts <kynex>/lib/motion/src <recording.csv>");
  process.exit(2);
}
const { SegmentLengthGuard, BODY_SEGMENTS } = await import(pathToFileURL(resolve(src, "index.ts")).href);

const lines = readFileSync(csvPath, "utf8").trim().split(/\r?\n/);
const head = lines[0]!.split(",");
const col = new Map(head.map((h, i) => [h, i]));
const JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
if (!col.has("w11_x")) {
  console.error("This CSV has no raw world columns (w11_x …). Record with bench v3.2 or later.");
  process.exit(1);
}
const NAMES: Record<number, string> = { 11: "shL", 12: "shR", 13: "elL", 14: "elR", 15: "wrL", 16: "wrR", 23: "hipL", 24: "hipR", 25: "knL", 26: "knR", 27: "anL", 28: "anR" };
const segName = ([a, b]: readonly [number, number]) => `${NAMES[a]}-${NAMES[b]}`;

type P = { x: number; y: number; z: number; visibility: number };
const frames: { world: P[]; observed: boolean[] }[] = [];
for (const line of lines.slice(1)) {
  const c = line.split(",");
  const num = (k: string) => (c[col.get(k)!] === "" || c[col.get(k)!] === undefined ? NaN : Number(c[col.get(k)!]));
  const world: P[] = Array.from({ length: 33 }, () => ({ x: NaN, y: NaN, z: NaN, visibility: 0 }));
  const observed = new Array(33).fill(false);
  for (const j of JOINTS) {
    const p = { x: num(`w${j}_x`), y: num(`w${j}_y`), z: num(`w${j}_z`), visibility: num(`w${j}_v`) };
    world[j] = p;
    // Same "usable" rule as PoseSmoother: on screen, finite, visibility >= 0.2.
    observed[j] = num(`w${j}_in`) === 1 && [p.x, p.y, p.z, p.visibility].every(Number.isFinite) && p.visibility >= 0.2;
  }
  frames.push({ world, observed });
}

// 1) Noise: deviation from the guard's reference at the default tolerance (what ships today).
const dev: number[][] = BODY_SEGMENTS.map(() => []);
{
  const g = new SegmentLengthGuard();
  for (const f of frames) {
    BODY_SEGMENTS.forEach(([a, b]: [number, number], s: number) => {
      const ref = g.reference(s);
      const p = f.world[a]!, q = f.world[b]!;
      if (ref === null || !f.observed[a] || !f.observed[b]) return;
      const len = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
      if (len > 0) dev[s]!.push(Math.abs(Math.log(len / ref)));
    });
    g.check(f.world, f.observed);
  }
}
const pct = (v: number[], q: number) => {
  if (!v.length) return NaN;
  const s = [...v].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};
const asPct = (x: number) => (Number.isFinite(x) ? `${((Math.exp(x) - 1) * 100).toFixed(1)}%` : "—");
console.log(`frames: ${frames.length}`);
console.log("segment      n     p50     p90     p95     p99     max   (deviation from own reference)");
BODY_SEGMENTS.forEach((seg: [number, number], s: number) => {
  const v = dev[s]!;
  console.log(`${segName(seg).padEnd(10)} ${String(v.length).padStart(4)}  ${[0.5, 0.9, 0.95, 0.99, 1].map((q) => asPct(pct(v, q)).padStart(6)).join("  ")}`);
});

// 2) Effect: joint-frames withheld at candidate tolerances.
console.log("\ntolerance  withheld joint-frames  frames with >=1 withheld  observed joint-frames");
const observedTotal = frames.reduce((n, f) => n + JOINTS.filter((j) => f.observed[j]).length, 0);
for (const r of [1.15, 1.2, 1.25, 1.35, 1.5]) {
  const g = new SegmentLengthGuard({ tolerance: Math.log(r) });
  let withheld = 0, anyFrames = 0;
  const perJoint = new Map<number, number>();
  for (const f of frames) {
    const out: Set<number> = g.check(f.world, f.observed);
    withheld += out.size;
    if (out.size) anyFrames++;
    for (const j of out) perJoint.set(j, (perJoint.get(j) ?? 0) + 1);
  }
  const top = [...perJoint].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([j, n]) => `${NAMES[j]}:${n}`).join(" ");
  console.log(`±${Math.round((r - 1) * 100)}%`.padEnd(10) + `${withheld}`.padStart(8) + ` (${((withheld / Math.max(1, observedTotal)) * 100).toFixed(2)}%)`.padEnd(14) + `${anyFrames}`.padStart(12) + `${observedTotal}`.padStart(22) + `   ${top}`);
}
