// Phase 4 investigation (CAMERA_ROADMAP.md): LR-TIE and camera-perspective dependence of the per-rep measurements.
// RECORDED VIDEO, development data only (Mendeley dev split; owner's 5 Dec arm recordings; licensed leg extension).
// Engine behaviour on recordings, no ground truth. Writes a JSON of per-rep rows and prints summaries.
//   node investigate.ts <engine src> <out.json>
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const [src, out] = process.argv.slice(2);
const E = await import(pathToFileURL(resolve(src!, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const data = resolve(here, "../regression/data");
type Case = { name: string; ex: string; file: string; from?: number; to?: number; view?: string; person?: string; form?: string };
const cases: Case[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  const [, p, form, view] = f.replace("_full.json.gz", "").split("_");
  if (SEALED.has(p!)) throw new Error("sealed");
  cases.push({ name: f.replace("_full.json.gz", ""), ex: "squat", file: resolve(data, "mendeley_squat", f), person: p, form, view });
}
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
cases.push({ name: "owner_abduction", ex: "shoulder-abduction", file: arm, from: 8000, to: 17600, view: "front" });
cases.push({ name: "owner_flexion", ex: "shoulder-flexion", file: arm, from: 17000, to: 26000, view: "side" });
cases.push({ name: "owner_rec1_flexion", ex: "shoulder-flexion", file: resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz"), view: "side" });
for (const m of ["full", "lite", "heavy"]) cases.push({ name: `legext_${m}`, ex: "seated-knee-extension", file: resolve(data, `licensed_leg_extension_oblique/${m}.json.gz`), view: "oblique" });

const sd = (xs: number[]) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const med = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)]! : NaN; };
const rows: any[] = [];
for (const c of cases) {
  const log = JSON.parse(gunzipSync(readFileSync(c.file)).toString("utf8"));
  if (c.from !== undefined) log.frames = log.frames.filter((fr: any) => fr.t >= c.from! && fr.t < c.to!);
  const def = E.getExercise(c.ex);
  const raw = E.framesFromReplayLog(log).filter(Boolean);
  const sm = new E.PoseSmoother();
  const frames = raw.map((f: any) => sm.apply(f));
  const { result } = E.replay(def, raw, { tracker: { placement: c.ex !== "seated-knee-extension" } });
  const per = (f: any, s: string) => {
    if (!E.reliable(f, def.required(s))) return null;
    const v = (def.metric.perSide ?? def.metric.compute)(f, s, { baseline: null });
    return v === null || v === undefined || !Number.isFinite(v) ? null : v;
  };
  // Frame jitter per side outside reps: robust SD of frame-to-frame differences / sqrt(2).
  const inRep = (t: number) => result.reps.some((r: any) => t >= r.startMs - 300 && t <= r.endMs + 300);
  const jit: Record<string, number> = {};
  for (const s of ["left", "right"]) {
    const d: number[] = [];
    for (let k = 1; k < frames.length; k++) {
      if (inRep(frames[k].t) || inRep(frames[k - 1].t)) continue;
      const a = per(frames[k - 1], s), b = per(frames[k], s);
      if (a !== null && b !== null) d.push(Math.abs(b - a));
    }
    jit[s] = d.length > 10 ? (med(d) * 1.4826) / Math.SQRT2 : NaN;
  }
  for (const r of result.reps) {
    const F = frames.filter((f: any) => f.t >= r.startMs && f.t <= r.endMs);
    const exc: Record<string, number | null> = {};
    for (const s of ["left", "right"]) {
      const vs = F.map((f: any) => per(f, s)).filter((v: any) => v !== null) as number[];
      exc[s] = vs.length >= F.length / 2 && vs.length ? Math.max(...vs.map((v) => Math.abs(v - vs[0]!))) : null;
    }
    const turns = F.map((f: any) => E.bodyTurn(f)).filter((x: any) => x !== null) as number[];
    rows.push({
      case: c.name, ex: c.ex, person: c.person, form: c.form, view: c.view, side: r.side, full: r.full,
      excL: exc.left, excR: exc.right, diff: exc.left !== null && exc.right !== null ? Math.abs(exc.left - exc.right) : null,
      jitL: jit.left, jitR: jit.right, turn: turns.length ? med(turns.map(Math.abs)) : null,
      excursion: r.analysis?.rom.excursion, peak: r.peak, rest: r.analysis?.rom.rest, conf: r.analysis?.confidence.level,
      durMs: r.endMs - r.startMs, phases: r.analysis?.phases, sideCheck: r.analysis?.sideCheck ?? null,
    });
  }
}
writeFileSync(out!, JSON.stringify(rows, null, 1));
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "-");
console.log("== LR: |excL - excR| (deg) and frame jitter, by case group");
for (const g of ["squat front", "squat diagonal", "squat side", "shoulder-abduction", "shoulder-flexion", "seated-knee-extension"]) {
  const R = rows.filter((r) => (g.startsWith("squat") ? r.ex === "squat" && r.view === g.split(" ")[1] : r.ex === g));
  const d = R.map((r) => r.diff).filter((x) => x !== null);
  const j = R.flatMap((r) => [r.jitL, r.jitR]).filter((x) => Number.isFinite(x));
  const m = R.map((r) => Math.max(r.excL ?? 0, r.excR ?? 0));
  console.log(g.padEnd(22), "reps", R.length, "diff n", d.length, "p50", f1(q(d, 0.5)), "p90", f1(q(d, 0.9)), "p95", f1(q(d, 0.95)), "max", f1(Math.max(...d)),
    "| larger exc p50", f1(q(m, 0.5)), "| jitter p50", f1(q(j, 0.5)), "p90", f1(q(j, 0.9)));
}
console.log("== one-limb recordings: per rep excursion of the moving and the other limb");
for (const r of rows.filter((r) => r.ex !== "squat")) console.log(r.case.padEnd(20), r.side, "L", f1(r.excL ?? NaN), "R", f1(r.excR ?? NaN), "diff", f1(r.diff ?? NaN), "flag", r.sideCheck?.mismatch, "moved", r.sideCheck?.moved);
console.log("== perspective: same person, different recordings and views (good form, full-depth reps): median excursion / peak / body turn");
for (const p of [...new Set(rows.filter((r) => r.ex === "squat").map((r) => r.person))]) {
  const line = ["front", "diagonal", "side"].map((v) => {
    const R = rows.filter((r) => r.person === p && r.view === v && r.form === "good" && r.excursion != null);
    return R.length ? `${v} n${R.length} exc ${f1(med(R.map((r) => r.excursion)))} peak ${f1(med(R.map((r) => r.peak)))} rest ${f1(med(R.map((r) => r.rest)))} turn ${f1(med(R.map((r) => r.turn ?? NaN)))}` : "";
  }).filter(Boolean);
  if (line.length > 1) console.log(p, line.join(" | "));
}
