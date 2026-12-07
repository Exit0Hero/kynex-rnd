// Final sprint, Section 10: SIMULATED robustness matrix for squat counting. Synthetic front-facing squats (8 reps; 1 s
// down, 0.4 s bottom, 1 s up, 1.6 s standing) through an engine checkout with the app's tracker options (placement and
// framing on, PoseSmoother as in replay), under perturbations. Expected: 8 full, 0 partial, unless noted. SIMULATED only:
// says how the logic reacts to each perturbation, nothing about accuracy on people.
//   node robustness.ts <engine src>
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const src = resolve(process.argv[2]!);
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const S = await import(pathToFileURL(resolve(src, "../test/synthetic.ts")).href);
const LM = E.LM;
let seed = 1;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const CYCLE = 4000, START = 2500, N = 8;
// A 5 s pause (standing) after rep 4, for the interruption and repositioning scenarios.
const PAUSE = 5000, PAUSE_AT = START + 4 * CYCLE;
const squat = (t0: number) => { const t = t0 >= PAUSE_AT + PAUSE ? t0 - PAUSE : t0 >= PAUSE_AT ? PAUSE_AT - 1 : t0; if (t < START) return 0; const k = Math.floor((t - START) / CYCLE); if (k >= N) return 0; const u = (t - START) % CYCLE; return u < 1000 ? (u / 1000) * 95 : u < 1400 ? 95 : u < 2400 ? ((2400 - u) / 1000) * 95 : 0; };
const END = START + CYCLE * N + PAUSE + 1500;
const inPause = (t: number, a: number, b: number) => t >= PAUSE_AT + a && t < PAUSE_AT + b;
const bottom = (k: number) => START + k * CYCLE + 1200; // middle of rep k's bottom
type F = any;
const clone = (f: F): F => ({ ...f, image: f.image.map((p: any) => ({ ...p })), world: f.world.map((p: any) => ({ ...p })) });
function frames(fps: number, params: (t: number) => any = (t) => ({ kneeFlex: squat(t) }), jitterTs = 0): F[] {
  const out: F[] = [];
  for (let t = 0; t <= END; t += 1000 / fps) { const tt = jitterTs ? t + (rnd() - 0.5) * jitterTs * (1000 / fps) : t; out.push(S.makeFrame(Math.round(tt * 10) / 10, params(t))); }
  return out.sort((a, b) => a.t - b.t);
}
const LEGS = ["leftHip", "rightHip", "leftKnee", "rightKnee", "leftAnkle", "rightAnkle", "leftHeel", "rightHeel", "leftFootIndex", "rightFootIndex"].map((n) => LM[n]);
function count(fr: F[]) {
  const def = E.getExercise("squat");
  const { result } = E.replay(def, fr);
  return `${result.reps.filter((r: any) => r.full).length}+${result.reps.filter((r: any) => !r.full).length}`;
}
type Sc = { name: string; expect: string; make: (fps: number) => F[] };
const sc: Sc[] = [
  { name: "clean", expect: "8+0", make: (fps) => frames(fps) },
  ...[0.003, 0.006, 0.012].map((s) => ({ name: `landmark jitter sd ${(s * 100 / 0.7).toFixed(1)}% body height`, expect: "8+0", make: (fps: number) => frames(fps).map((f) => { const g = clone(f); for (const p of g.image) { p.x += gauss() * s; p.y += gauss() * s; } for (const p of g.world) { p.x += gauss() * s * 2.4; p.y += gauss() * s * 2.4; p.z += gauss() * s * 2.4; } return g; }) })),
  ...[0.1, 0.3].map((d) => ({ name: `random frame drops ${d * 100}%`, expect: "8+0", make: (fps: number) => frames(fps).filter(() => rnd() >= d) })),
  { name: "irregular frame timing (+-40% of interval)", expect: "8+0", make: (fps) => frames(fps, undefined, 0.8) },
  { name: "legs low confidence (vis 0.3) 300 ms at each bottom", expect: "8+0", make: (fps) => frames(fps).map((f) => { if (![...Array(N).keys()].some((k) => Math.abs(f.t - bottom(k)) < 150)) return f; const g = clone(f); for (const i of LEGS) { g.image[i].visibility = 0.3; g.world[i].visibility = 0.3; } return g; }) },
  { name: "all landmarks confidence 0.6 throughout", expect: "8+0", make: (fps) => frames(fps).map((f) => { const g = clone(f); for (const p of [...g.image, ...g.world]) p.visibility = 0.6; return g; }) },
  { name: "pose lost 500 ms at the bottom of rep 4", expect: "8+0", make: (fps) => frames(fps).filter((f) => !(Math.abs(f.t - bottom(3)) < 250)) },
  { name: "pose lost 1.2 s at the bottom of rep 4 (rep abandoned)", expect: "7+0", make: (fps) => frames(fps).filter((f) => !(Math.abs(f.t - bottom(3)) < 600)) },
  { name: "pose lost 3 s while standing after rep 4", expect: "8+0", make: (fps) => frames(fps).filter((f) => !inPause(f.t, 1000, 4000)) },
  { name: "walk out of frame (x+0.6) 3 s after rep 4 and back", expect: "8+0", make: (fps) => frames(fps).map((f) => { if (!inPause(f.t, 1000, 4000)) return f; const g = clone(f); for (const p of g.image) p.x += 0.6; return g; }) },
  { name: "walk out half-way (x+0.35, half out) 3 s after rep 4 and back", expect: "8+0", make: (fps) => frames(fps).map((f) => { if (!inPause(f.t, 1000, 4000)) return f; const g = clone(f); for (const p of g.image) { p.x += 0.35; if (p.x > 1) p.visibility = 0.1; } return g; }) },
  { name: "comes too close (image 1.6x, legs out) 3 s after rep 4, back", expect: "8+0", make: (fps) => frames(fps).map((f) => { if (!inPause(f.t, 1000, 4000)) return f; const g = clone(f); for (const p of g.image) { p.x = 0.5 + (p.x - 0.5) * 1.6; p.y = 0.2 + (p.y - 0.2) * 1.6; if (p.y > 1) p.visibility = 0.2; } return g; }) },
  { name: "too close + crouch (knees 95 deg) while legs out of frame, back", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: inPause(t, 1500, 3500) ? 95 : squat(t) })).map((f) => { if (!inPause(f.t, 1000, 4000)) return f; const g = clone(f); for (const p of g.image) { p.x = 0.5 + (p.x - 0.5) * 1.6; p.y = 0.2 + (p.y - 0.2) * 1.6; if (p.y > 1) p.visibility = 0.2; } return g; }) },
  { name: "step forward with a knee bend (stepping), in the pause", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: inPause(t, 1000, 2500) ? S.wave(t - PAUSE_AT - 1000, 0, 40, 1500) : squat(t), liftR: inPause(t, 1000, 2500) ? S.wave(t - PAUSE_AT - 1000, 0, 0.12, 1500) : 0 })) },
  { name: "arm raises (abduction 0-150) between reps 4 and 5", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: squat(t), abdL: inPause(t, 1000, 3100) ? S.wave(t - PAUSE_AT - 1000, 0, 150, 1050) : 0, abdR: 0 })) },
  { name: "turn 60 deg and back between reps 4 and 5", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: squat(t), turn: inPause(t, 1000, 3100) ? S.wave(t - PAUSE_AT - 1000, 0, 60, 2100) : 0 })) },
  { name: "half squats only (55 deg), 8 times", expect: "0+8", make: (fps) => frames(fps, (t) => ({ kneeFlex: squat(t) * 55 / 95 })) },
  { name: "shallow dips (25 deg) between reps 4 and 5", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: inPause(t, 1000, 4000) ? S.wave(t - PAUSE_AT - 1000, 0, 25, 1500) : squat(t) })) },
  { name: "too close whole set (legs below the frame)", expect: "0+0", make: (fps) => frames(fps).map((f) => { const g = clone(f); for (const p of g.image) { p.x = 0.5 + (p.x - 0.5) * 1.6; p.y = 0.2 + (p.y - 0.2) * 1.6; if (p.y > 1) p.visibility = 0.2; } return g; }) },
  { name: "continuous reps, no pause at the top", expect: "8+0", make: (fps) => frames(fps, (t) => ({ kneeFlex: t < START || t > START + 8 * 2400 ? 0 : S.wave(t - START, 0, 95, 2400) })) },
  { name: "pose lost 3 s at the start position before rep 1, then 8 reps", expect: "8+0", make: (fps) => frames(fps).filter((f) => !(f.t > 300 && f.t < 2200)) },
];
const fpsList = [15, 20, 30];
console.log("scenario".padEnd(62), "expect ", fpsList.map((f) => `${f}fps`.padStart(7)).join(""));
for (const s of sc) {
  const res = fpsList.map((fps) => { seed = 7 + fps; return count(s.make(fps)); });
  console.log(s.name.padEnd(62), s.expect.padEnd(7), res.map((r) => (r === s.expect ? r : `*${r}`).padStart(7)).join(""));
}
