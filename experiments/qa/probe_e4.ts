// Agent D (independent QA): probes around the defect E attempt-4 tests (sprint-e4.test.ts), SIMULATED, read-only on the
// engine. Same synthetic squat set and helpers as the tests; scenarios the T1-T5 tests do not cover, to check whether the
// tests discriminate. Prints full+partial, confidence levels and visibility guidance events per scenario and fps.
//   node probe_e4.ts <lib/motion-experimental dir>
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const dir = process.argv[2];
if (!dir) { console.error("usage: node probe_e4.ts <lib/motion-experimental dir>"); process.exit(2); }
const imp = (p: string) => import(pathToFileURL(resolve(dir, p)).href);
const { getExercise } = await imp("src/exercises/index.ts");
const { LM } = await imp("src/landmarks.ts");
const { ExerciseTracker } = await imp("src/tracker.ts");
const { run } = await imp("test/synthetic.ts");

const ANKLES = [LM.leftAnkle, LM.rightAnkle, LM.leftHeel, LM.rightHeel, LM.leftFootIndex, LM.rightFootIndex];
const L_ANKLE = [LM.leftAnkle, LM.leftHeel, LM.leftFootIndex];
const dim = (f: any, vis: number, ids: number[] = ANKLES) => ({ ...f, image: f.image.map((p: any, i: number) => (ids.includes(i) ? { ...p, visibility: vis } : p)) });
const C = 4000;
const flex = (t: number) => { if (t < 1500) return 0; const u = (t - 1500) % C; return u < 1000 ? (u / 1000) * 95 : u < 1600 ? 95 : u < 2600 ? ((2600 - u) / 1000) * 95 : 0; };
const bottom = (k: number) => 1500 + k * C + 1300;
const squats = (fps: number, n = 3) => run(1500 + C * n, (t: number) => ({ kneeFlex: flex(t) }), fps);
// slow squat with a 2 s hold at the bottom (tempo / paused squat): 1 s down, 2 s hold, 1 s up, 1.5 s standing
const C2 = 5500;
const flexHold = (t: number) => { if (t < 1500) return 0; const u = (t - 1500) % C2; return u < 1000 ? (u / 1000) * 95 : u < 3000 ? 95 : u < 4000 ? ((4000 - u) / 1000) * 95 : 0; };
const holdSquats = (fps: number) => run(1500 + C2 * 3, (t: number) => ({ kneeFlex: flexHold(t) }), fps);

function feed(frames: any[]) {
  const tr = new ExerciseTracker(getExercise("squat")!, {});
  const ev: any[] = [];
  for (const f of frames) for (const e of tr.update(f)) ev.push({ ...e, at: f.t });
  const reps = tr.finish().reps;
  const full = reps.filter((r: any) => r.full).length, part = reps.length - full;
  const conf = reps.map((r: any) => r.analysis?.confidence?.level ?? "-").join(",");
  const vis = ev.filter((e) => e.type === "visibility" && !e.ok).map((e) => (e.at / 1000).toFixed(1));
  return `${full}+${part}  conf [${conf}]  guidance(visibility !ok) at [${vis.join(" ")}]`;
}
const near = (t: number, c: number, half: number) => Math.abs(t - c) < half;
const sc: [string, (fps: number) => any[]][] = [
  ["T1-T3 ref: clean 3 squats", (fps) => squats(fps)],
  ["T2 as committed: left ankle vis 0.05, 300 ms at bottom of rep 2", (fps) => squats(fps).map((f: any) => (near(f.t, bottom(1), 150) ? dim(f, 0.05, [LM.leftAnkle]) : f))],
  ["Q1 one side's ankle (L ankle/heel/foot) vis 0.05 for 1.5 s at bottom of rep 2", (fps) => squats(fps).map((f: any) => (near(f.t, bottom(1), 750) ? dim(f, 0.05, L_ANKLE) : f))],
  ["Q2 one side's ankle vis 0.05 for the WHOLE set", (fps) => squats(fps).map((f: any) => dim(f, 0.05, L_ANKLE))],
  ["Q3 T3 with flag check: both ankles 0.05 twice 400 ms in rep 2", (fps) => squats(fps).map((f: any) => ((f.t >= bottom(1) - 900 && f.t < bottom(1) - 500) || (f.t >= bottom(1) && f.t < bottom(1) + 400) ? dim(f, 0.05) : f))],
  ["Q4 both ankles 0.05 for 900 ms at bottom of rep 2 (just under 1000 ms)", (fps) => squats(fps).map((f: any) => (near(f.t, bottom(1), 450) ? dim(f, 0.05) : f))],
  ["Q5 both ankles 0.05 for 1.1 s at bottom of rep 2 (just over 1000 ms)", (fps) => squats(fps).map((f: any) => (near(f.t, bottom(1), 550) ? dim(f, 0.05) : f))],
  ["Q6 flicker: ankles 0.05 for 2.4 s in rep 2 except one frame at 0.3 every 800 ms", (fps) => squats(fps).map((f: any) => { if (!near(f.t, bottom(1), 1200)) return f; const k = Math.round((f.t - (bottom(1) - 1200)) / 800); const tk = bottom(1) - 1200 + k * 800; return Math.abs(f.t - tk) < 1000 / fps / 2 ? dim(f, 0.3) : dim(f, 0.05); })],
  ["Q7 cumulative: three 700 ms ankle losses in rep 2, 150 ms seen between", (fps) => squats(fps).map((f: any) => { const s = bottom(1) - 1225; const u = f.t - s; return u >= 0 && u < 2550 && u % 850 < 700 ? dim(f, 0.05) : f; })],
  ["Q8 paused squats (2 s hold), ankles vis 0.25 (tracked, unreliable) during the hold", (fps) => holdSquats(fps).map((f: any) => (flexHold(f.t) >= 95 ? dim(f, 0.25) : f))],
  ["Q9 paused squats (2 s hold), ankles vis 0.05 (untracked) during the hold", (fps) => holdSquats(fps).map((f: any) => (flexHold(f.t) >= 95 ? dim(f, 0.05) : f))],
  ["Q10 T5 shape but knees also 0.05 (legs incl. knees out) 1.5 s at bottom", (fps) => squats(fps).map((f: any) => (near(f.t, bottom(1), 750) ? dim(f, 0.05, [...ANKLES, LM.leftKnee, LM.rightKnee]) : f))],
];
console.log(`engine: ${dir}`);
for (const [name, make] of sc) {
  console.log(name);
  for (const fps of [30, 15]) console.log(`   ${fps} fps: ${feed(make(fps))}`);
}
