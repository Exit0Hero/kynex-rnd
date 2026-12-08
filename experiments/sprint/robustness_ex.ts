// Day 1: SIMULATED perturbation matrix across priority exercises the synthetic generators can draw (squat and shoulder
// abduction front-facing; seated knee extension, glute bridge, forward lunge side-on). Expected = the clean count at the
// same fps; "pose lost 1.2 s at a peak" expects one rep fewer (defect A rule). Engine logic only, no accuracy claim.
//   node robustness_ex.ts <engine src>
import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const src = resolve(process.argv[2]!);
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const S = await import(pathToFileURL(resolve(src, "../test/synthetic.ts")).href);
const SS = await import(pathToFileURL(resolve(src, "../test/side-synthetic.ts")).href);
let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const ramp = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const N = 4, START = 1500, HOLD = 2000, CYC = 3000 + HOLD;
const lift = (t: number) => { if (t < START) return 0; const k = Math.floor((t - START) / CYC); if (k >= N) return 0; const u = (t - START) % CYC; return u < 1000 ? ramp(u / 1000) : u < 1000 + HOLD ? 1 : ramp((2000 + HOLD - u) / 1000); };
const peakOf = (k: number) => START + k * CYC + 1000 + HOLD / 2;
const END = START + N * CYC + 1000;
/** Side-on sit-to-stand: u = 0 seated (thigh level, shin vertical), 1 standing; ankles fixed, hips rise over the feet. */
function sitStand(t: number, u: number) {
  const ankle: [number, number] = [0.45, 0];
  const hip: [number, number] = [0.42 * u, -0.45 - 0.43 * u];
  const knee = SS.kneeFor(hip, ankle, true);
  const both = <T,>(x: T) => ({ left: x, right: x });
  return SS.sideFrame(t, { shoulder: [hip[0] + 0.18 * Math.sin(Math.PI * u), hip[1] - 0.5], hip: both(hip), knee: both(knee), ankle: both(ankle) });
}
type Ex = { id: string; opts: any; make: (t: number) => any };
const EX: Ex[] = [
  { id: "squat", opts: {}, make: (t) => S.makeFrame(t, { kneeFlex: 95 * lift(t) }) },
  { id: "shoulder-abduction", opts: { side: "left" }, make: (t) => S.makeFrame(t, { abdL: 10 + 150 * lift(t) }) },
  { id: "seated-knee-extension", opts: { side: "left" }, make: (t) => SS.seated(t, 90 + 80 * lift(t), 90) },
  { id: "glute-bridge", opts: {}, make: (t) => SS.bridge(t, 0.18 * lift(t), 0.14 * lift(t)) },
  { id: "forward-lunge", opts: {}, make: (t) => SS.lunge(t, "right", 0.6 * lift(t)) },
  { id: "shoulder-flexion", opts: { side: "left" }, make: (t) => S.makeFrame(t, { turn: 80, abdL: 10 + 150 * lift(t) }) },
  { id: "sit-to-stand", opts: {}, make: (t) => sitStand(t, lift(t)) },
  // Alternating: rep k bends to the person's left (even k) or right (odd k).
  { id: "side-bend", opts: {}, make: (t) => S.makeFrame(t, { trunkSide: (Math.floor(Math.max(0, t - START) / CYC) % 2 ? -1 : 1) * 40 * lift(t) }) },
];
const clone = (f: any) => ({ ...f, image: f.image.map((p: any) => ({ ...p })), world: f.world.map((p: any) => ({ ...p })) });
const frames = (ex: Ex, fps: number, jitterTs = 0) => { const o: any[] = []; for (let t = 0; t <= END; t += 1000 / fps) { const tt = jitterTs ? t + (rnd() - 0.5) * jitterTs * (1000 / fps) : t; o.push({ ...ex.make(t), t: Math.round(tt * 10) / 10 }); } return o.sort((a, b) => a.t - b.t); };
const jit = (s: number) => (f: any) => { const g = clone(f); for (const p of g.image) { p.x += gauss() * s; p.y += gauss() * s; } for (const p of g.world) { p.x += gauss() * s * 2.4; p.y += gauss() * s * 2.4; p.z += gauss() * s * 2.4; } return g; };
const P: [string, (ex: Ex, fps: number) => any[], number][] = [
  ["clean", (ex, fps) => frames(ex, fps), 0],
  ["jitter 0.4% body height", (ex, fps) => frames(ex, fps).map(jit(0.003)), 0],
  ["jitter 0.9% body height", (ex, fps) => frames(ex, fps).map(jit(0.006)), 0],
  ["30% random frame drops", (ex, fps) => frames(ex, fps).filter(() => rnd() >= 0.3), 0],
  ["irregular timing +-40%", (ex, fps) => frames(ex, fps, 0.8), 0],
  ["all confidence 0.6", (ex, fps) => frames(ex, fps).map((f) => { const g = clone(f); for (const p of [...g.image, ...g.world]) p.visibility = 0.6; return g; }), 0],
  ["pose lost 500 ms at rep 2 peak", (ex, fps) => frames(ex, fps).filter((f) => Math.abs(f.t - peakOf(1)) >= 250), 0],
  ["pose lost 1.2 s at rep 2 peak", (ex, fps) => frames(ex, fps).filter((f) => Math.abs(f.t - peakOf(1)) >= 600), -1],
];
const count = (ex: Ex, fr: any[]) => { const tr = new E.ExerciseTracker(E.getExercise(ex.id), ex.opts); const sm = new E.PoseSmoother(); for (const f of fr) tr.update(sm.apply(f)); const r = tr.finish().reps; return [r.filter((x: any) => x.full).length, r.filter((x: any) => !x.full).length]; };
let bad = 0, total = 0;
console.log("exercise".padEnd(24), "perturbation".padEnd(32), "15fps  20fps  30fps   (full+partial; * = not as expected)");
for (const ex of EX) {
  const clean: Record<number, number[]> = {};
  for (const [name, make, delta] of P) {
    const cells = [15, 20, 30].map((fps) => { seed = 11 + fps; const c = count(ex, make(ex, fps)); if (name === "clean") clean[fps] = c; const exp = [clean[fps]![0]! + delta, clean[fps]![1]!]; const ok = c[0] === exp[0] && c[1] === exp[1] && (name !== "clean" || c[0] === N); total++; if (!ok) bad++; return `${ok ? " " : "*"}${c[0]}+${c[1]}`.padStart(6); });
    console.log(ex.id.padEnd(24), name.padEnd(32), cells.join(" "));
  }
}
console.log(`\n${total - bad}/${total} as expected`);
