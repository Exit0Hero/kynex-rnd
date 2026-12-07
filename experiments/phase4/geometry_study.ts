// Phase 4 step 2, Priority 4: why the knee angle reads 158-162 deg standing, why the right knee shows more excursion,
// and why front and diagonal views differ. Compares geometric representations of the same knee angle on the Mendeley
// development squats (no sealed subject). RECORDED VIDEO; engine and pose model unchanged; no ground truth.
//   node geometry_study.ts <engine src>
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const E = await import(pathToFileURL(resolve(process.argv[2]!, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const dir = resolve(here, "../regression/data/mendeley_squat");
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V) => Math.hypot(...a);
const ang = (a: V, b: V) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b) || 1)))) * 180) / Math.PI;
const unit = (a: V): V => { const n = norm(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const proj = (v: V, n: V): V => { const k = dot(v, n); return [v[0] - k * n[0], v[1] - k * n[1], v[2] - k * n[2]]; };
const med = (xs: number[]) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)]! : NaN; };
const LM = E.LM;
/** Knee interior angle (180 = straight) per representation, side s. */
function reps(f: any, s: "left" | "right") {
  const H = LM[`${s}Hip`], K = LM[`${s}Knee`], A = LM[`${s}Ankle`];
  const w = (i: number): V => [f.world[i].x, f.world[i].y, f.world[i].z];
  const asp = f.aspect;
  // Image: x in width units, y in height units, z roughly in width units (MediaPipe). Scale x and z by width/height.
  const im = (i: number, z: boolean, a: boolean): V => [f.image[i].x * (a ? asp : 1), f.image[i].y, z ? f.image[i].z * asp : 0];
  const at = (p: (i: number) => V) => ang(sub(p(H), p(K)), sub(p(A), p(K)));
  // Body axes from world landmarks: lateral = hip line levelled (y down); forward = lateral x up.
  const lat = unit([f.world[LM.leftHip].x - f.world[LM.rightHip].x, 0, f.world[LM.leftHip].z - f.world[LM.rightHip].z]);
  const fwd = cross(lat, [0, -1, 0]);
  const th = sub(w(H), w(K)), sh = sub(w(A), w(K));
  return {
    world3d: ang(th, sh), // engine definition
    worldSag: ang(proj(th, lat), proj(sh, lat)), // flexion plane only
    worldFront: ang(proj(th, fwd), proj(sh, fwd)), // frontal plane (varus/valgus appearance)
    img2d: at((i) => im(i, false, true)),
    img2dNoAspect: at((i) => im(i, false, false)),
    img3d: at((i) => im(i, true, true)),
  };
}
const KEYS = ["world3d", "worldSag", "worldFront", "img2d", "img2dNoAspect", "img3d"] as const;
const rows: any[] = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  const [, person, form, view] = file.replace("_full.json.gz", "").split("_");
  if (SEALED.has(person!)) throw new Error("sealed");
  const log = JSON.parse(gunzipSync(readFileSync(resolve(dir, file))).toString("utf8"));
  const raw = E.framesFromReplayLog(log).filter(Boolean);
  const sm = new E.PoseSmoother();
  const F = raw.map((f: any) => sm.apply(f));
  const { result } = E.replay(E.getExercise("squat"), raw);
  const turn = med(F.map((f: any) => E.bodyTurn(f) ?? NaN));
  const hipX = med(F.map((f: any) => (f.image[LM.leftHip].x + f.image[LM.rightHip].x) / 2));
  const per = F.map((f: any) => ({ t: f.t, L: reps(f, "left"), R: reps(f, "right") }));
  // Standing: each clip's most extended 10% of frames by the engine angle (mean of both knees); same frames for every column.
  const eng = per.map((x: any) => (x.L.world3d + x.R.world3d) / 2).filter(Number.isFinite).sort((a: number, b: number) => a - b);
  const cut = eng[Math.floor(eng.length * 0.9)] ?? Infinity;
  const standF = per.filter((x: any) => (x.L.world3d + x.R.world3d) / 2 >= cut);
  const stand: any = {}, exc: any = {}, jit: any = {}, rng: any = {};
  for (const s of ["L", "R"]) for (const k of KEYS) {
    stand[s + k] = med(standF.map((x: any) => x[s][k]));
    { const v = per.map((x: any) => x[s][k]).filter(Number.isFinite).sort((a: number, b: number) => a - b); rng[s + k] = stand[s + k] - (v[Math.floor(v.length * 0.05)] ?? NaN); }
    const d: number[] = []; for (let i = 1; i < per.length; i++) if (per[i].t - per[i - 1].t < 100) d.push(Math.abs(per[i][s][k] - per[i - 1][s][k]));
    jit[s + k] = (med(d) * 1.4826) / Math.SQRT2;
    exc[s + k] = med(result.reps.map((r: any) => { const inR = per.filter((x: any) => x.t >= r.startMs && x.t <= r.endMs); return stand[s + k] - Math.min(...inR.map((x: any) => x[s][k])); }));
  }
  const visL = med(F.map((f: any) => f.image[LM.leftKnee].visibility)), visR = med(F.map((f: any) => f.image[LM.rightKnee].visibility));
  rows.push({ person, form, view, reps: result.reps.length, turn, hipX, stand, exc, jit, rng, visL, visR, aspect: F[0]?.aspect });
}
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "-");
console.log("aspect ratios in the logs:", [...new Set(rows.map((r) => r.aspect?.toFixed(3)))].join(", "));
console.log("\n== 1. Standing knee interior angle (median of each clip's most extended 10% of frames), deg, median over clips; L/R");
console.log("view      n  " + KEYS.map((k) => k.padEnd(14)).join(""));
for (const v of ["front", "diagonal", "side"]) {
  const R = rows.filter((r) => r.view === v && r.stand.Lworld3d);
  console.log(v.padEnd(9), String(R.length).padStart(2), " " + KEYS.map((k) => `${f1(med(R.map((r) => r.stand["L" + k])))}/${f1(med(R.map((r) => r.stand["R" + k])))}`.padEnd(14)).join(""));
}
console.log("\n== 2. Left minus right excursion (front views with reps), deg, per clip; hip position x (0.5 = centre)");
console.log("clip            hipX   " + KEYS.map((k) => k.padEnd(12)).join(""));
for (const r of rows.filter((r) => r.view === "front" && r.reps)) console.log(`${r.person}_${r.form}`.padEnd(15), f1(r.hipX * 100 / 100).padStart(5), " " + KEYS.map((k) => f1(r.exc["L" + k] - r.exc["R" + k]).padEnd(12)).join(""));
console.log("\n== 3. Same person and form, front vs diagonal: median excursion (front / diagonal), deg");
for (const r of rows.filter((r) => r.view === "front" && r.reps)) {
  const d = rows.find((x) => x.person === r.person && x.form === r.form && x.view === "diagonal" && x.reps);
  if (!d) continue;
  console.log(`${r.person}_${r.form}`.padEnd(15), `turn ${f1(r.turn)}/${f1(d.turn)}`.padEnd(16), KEYS.map((k) => `${k} ${f1((r.exc["L" + k] + r.exc["R" + k]) / 2)}/${f1((d.exc["L" + k] + d.exc["R" + k]) / 2)}`).join("  "));
}
console.log("\n== 4. Frame-to-frame noise, all frames (robust SD of differences / sqrt2), deg, p50 over front+diagonal clips: " + KEYS.map((k) => `${k} ${f1(med(rows.filter((r) => r.view !== "side").flatMap((r) => [r.jit["L" + k], r.jit["R" + k]])))}`).join("  "));
console.log("\n== 5. Near / far side: knee visibility median L / R and engine-knee jitter L / R, by view");
for (const v of ["front", "diagonal", "side"]) {
  const R = rows.filter((r) => r.view === v);
  console.log(v.padEnd(9), R.map((r) => `${r.person}${r.form[0]} vis ${f1(r.visL * 100)}/${f1(r.visR * 100)} jit ${f1(r.jit.Lworld3d)}/${f1(r.jit.Rworld3d)}`).join(" | "));
}
console.log("\n== 6. Cross-view proxy (NOT ground truth): clip range = most-extended-10% median minus 5th percentile, deg. Side view: near-side (left) 2D image, flexion plane = image plane");
console.log("person_form     side-img2d(L)  side-world3d(L)  front-world3d(L/R)  diag-world3d(L/R)  front-img2d(L/R)  diag-img2d(L/R)");
const lr = (r: any, k: string) => (r ? `${f1(r.rng["L" + k])}/${f1(r.rng["R" + k])}` : "-");
for (const s of rows.filter((r) => r.view === "side")) {
  const fr = rows.find((x) => x.person === s.person && x.form === s.form && x.view === "front");
  const dg = rows.find((x) => x.person === s.person && x.form === s.form && x.view === "diagonal");
  console.log(`${s.person}_${s.form}`.padEnd(15), f1(s.rng.Limg2d).padStart(13), f1(s.rng.Lworld3d).padStart(16), lr(fr, "world3d").padStart(19), lr(dg, "world3d").padStart(18), lr(fr, "img2d").padStart(17), lr(dg, "img2d").padStart(16));
}
