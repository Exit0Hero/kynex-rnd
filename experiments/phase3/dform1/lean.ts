// D-FORM-1 cause analysis: for every rep frame of each squat log, body turn (world hip line), the image-plane trunk lean the
// rule uses (trunkLean), and the trunk's sideways and forward lean in body coordinates from the 3D world landmarks.
// Development data; no ground truth. usage: node lean.ts <engine src>
import { readFileSync, readdirSync } from "node:fs"; import { gunzipSync } from "node:zlib"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const src = process.argv[2]!;
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const H = await import(pathToFileURL(resolve(src, "exercises/helpers.ts")).href);
const dir = "C:/Users/lenovo/OneDrive/Desktop/hinge investigation/experiments/regression/data/mendeley_squat";
const q = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
const R = 180 / Math.PI;
type V = { x: number; y: number; z: number };
const sub = (a: V, b: V) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), mid = (a: V, b: V) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
const dot = (a: V, b: V) => a.x * b.x + a.y * b.y + a.z * b.z, norm = (a: V) => { const n = Math.hypot(a.x, a.y, a.z); return { x: a.x / n, y: a.y / n, z: a.z / n }; };
console.log("clip                      reps faulted | turn med | image lean |p90| | 3D side lean |p90| | 3D forward lean p90 | corr(image, fwd*sin(turn))");
for (const f of readdirSync(dir).filter((f) => f.endsWith("_full.json.gz") && !f.includes("_side_")).sort()) {
  const log = JSON.parse(gunzipSync(readFileSync(resolve(dir, f))).toString());
  const frames = E.framesFromReplayLog(log);
  const { result } = E.replay(E.getExercise("squat"), frames);
  const sm = new E.PoseSmoother();
  const rows: { turn: number; img: number; side: number; fwd: number }[] = [];
  for (const raw of frames) {
    if (!raw) continue;
    const fr = sm.apply(raw);
    if (!result.reps.some((r: any) => fr.t >= r.startMs && fr.t <= r.endMs)) continue;
    const w = fr.world;
    const lat = norm(sub(w[23], w[24])); // right hip -> left hip
    const up = { x: 0, y: -1, z: 0 };
    const lat2 = norm(sub(lat, { x: up.x * dot(lat, up), y: up.y * dot(lat, up), z: up.z * dot(lat, up) }));
    const fwd = norm({ x: lat2.y * up.z - lat2.z * up.y, y: lat2.z * up.x - lat2.x * up.z, z: lat2.x * up.y - lat2.y * up.x });
    const T = sub(mid(w[11], w[12]), mid(w[23], w[24]));
    rows.push({ turn: E.bodyTurn(fr) ?? NaN, img: H.trunkLean(fr), side: Math.atan2(dot(T, lat2), dot(T, up)) * R, fwd: Math.abs(Math.atan2(dot(T, fwd), dot(T, up)) * R) });
  }
  const faulted = result.reps.filter((r: any) => r.faults.includes("trunk-side-lean")).length;
  const xs = rows.map((r) => r.fwd * Math.sin((r.turn * Math.PI) / 180)), ys = rows.map((r) => Math.abs(r.img));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const corr = xs.reduce((s, x, i) => s + (x - mx) * (ys[i]! - my), 0) / Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0) * ys.reduce((s, y) => s + (y - my) ** 2, 0));
  const e = rows.map((r) => Math.abs(Math.atan(Math.tan((r.fwd * Math.PI) / 180) * Math.sin((r.turn * Math.PI) / 180)) * R));
  const ee = (p: number) => q(e, p).toFixed(1);
  process.stdout.write(`proj.err p50 ${ee(0.5)} p90 ${ee(0.9)} share>=6 ${(e.filter((x) => x >= 6).length / e.length).toFixed(2)} || `);
  console.log(`${f.replace("_full.json.gz", "").padEnd(25)} ${String(result.reps.length).padStart(3)} ${String(faulted).padStart(4)} | ${q(rows.map((r) => r.turn), 0.5).toFixed(0).padStart(5)} | ${q(rows.map((r) => Math.abs(r.img)), 0.9).toFixed(1).padStart(6)} | ${q(rows.map((r) => Math.abs(r.side)), 0.9).toFixed(1).padStart(6)} | ${q(rows.map((r) => r.fwd), 0.9).toFixed(1).padStart(6)} | ${corr.toFixed(2)}`);
}
