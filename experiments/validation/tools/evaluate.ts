// Protocol-v1 evaluation harness.
//   node tools/evaluate.ts --split dev|validation|test --engine baseline=<checkout> --engine <name>=<checkout> [--model full|lite] [--unseal-test]
// <checkout> = root of a Kynex git checkout. <name> is an engine listed in manifest/engines.json, or
// "variant:<commit>" (= the baseline plus that single commit; see tools/isolate.sh), which is verified by
// git: parent == baseline commit and patch-id == patch-id of <commit>.
// The harness refuses to run if: any frozen file changed (manifest/FREEZE.json), the criteria contain an unknown
// or waiver key, a checkout is dirty or at the wrong commit, or the test split is requested without
// --unseal-test, or the test split was already opened for this engine commit (results/test_access_log.jsonl).
// Accuracy is computed ONLY from truth files whose truth_source is listed in criteria.truth_sources_for_accuracy.
// Recordings without such truth are listed by name, with no metrics.
import { readFileSync, existsSync, appendFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname, join } from "node:path";
import { verifyFreeze, validateCriteria, recordingMetrics, aggregate, verdict, baselineBetter, sha256File, sha256,
  type Truth, type EngineRun, type RecMetrics } from "./lib.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = resolve(ROOT, "../..");
const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const split = opt("--split") as "dev" | "validation" | "test";
const model = opt("--model") ?? "full";
const engineArgs = args.flatMap((a, i) => (a === "--engine" ? [args[i + 1]!] : []));
if (!["dev", "validation", "test"].includes(split) || engineArgs.length < 2) {
  console.error("usage: node tools/evaluate.ts --split dev|validation|test --engine baseline=<dir> --engine <name>=<dir> [--model full|lite] [--unseal-test]");
  process.exit(2);
}
const die = (m: string): never => { console.error("REFUSED: " + m); process.exit(3); };
const git = (dir: string, ...a: string[]) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8" }).trim();

// 1. frozen inputs
let freeze;
try { freeze = verifyFreeze(ROOT); } catch (e) { die(String((e as Error).message)); }
const criteriaPath = resolve(ROOT, "criteria/criteria.v1.json");
let C;
try { C = validateCriteria(JSON.parse(readFileSync(criteriaPath, "utf8"))); } catch (e) { die(String((e as Error).message)); }
const engines = JSON.parse(readFileSync(resolve(ROOT, "manifest/engines.json"), "utf8")).engines as { name: string; commit: string }[];
const registry = JSON.parse(readFileSync(resolve(ROOT, "manifest/registry.json"), "utf8"));
const baseCommit = engines.find((e) => e.name === C!.baseline_engine)!.commit;

// 2. engines: exact commit, clean tree
const pinned = engineArgs.map((s) => {
  const [name, dir] = [s.slice(0, s.indexOf("=")), s.slice(s.indexOf("=") + 1)];
  if (!existsSync(join(dir, "lib/motion/src/index.ts"))) die(`${name}: ${dir} is not a Kynex checkout`);
  const head = git(dir, "rev-parse", "HEAD");
  if (git(dir, "status", "--porcelain", "--untracked-files=all")) die(`${name}: ${dir} has uncommitted or untracked changes`);
  if (name.startsWith("variant:")) {
    const c = name.slice(8);
    if (git(dir, "rev-parse", "HEAD^") !== baseCommit) die(`${name}: parent of HEAD is not the baseline ${baseCommit.slice(0, 7)}`);
    const pid = (rev: string) => execFileSync("git", ["-C", dir, "patch-id", "--stable"], { input: git(dir, "show", rev), encoding: "utf8" }).split(" ")[0];
    if (pid("HEAD") !== pid(c)) die(`${name}: HEAD is not exactly commit ${c} applied to the baseline (patch-id differs)`);
  } else {
    const e = engines.find((x) => x.name === name);
    if (!e) die(`${name}: not listed in manifest/engines.json`);
    if (head !== e!.commit) die(`${name}: checkout is at ${head.slice(0, 7)}, engines.json pins ${e!.commit.slice(0, 7)}`);
  }
  return { name, dir, head };
});
const base = pinned.find((p) => p.name === C!.baseline_engine) ?? die(`the baseline engine '${C!.baseline_engine}' must be one of the --engine arguments`);
const cands = pinned.filter((p) => p !== base);

// 3. sealed test split
if (split === "test") {
  if (!args.includes("--unseal-test")) die("the test split is sealed; pass --unseal-test only for the single pre-registered test run of an engine");
  const logp = resolve(ROOT, "results/test_access_log.jsonl");
  const prior = existsSync(logp) ? readFileSync(logp, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
  for (const c of cands) if (prior.some((p: any) => p.engines.some((e: any) => e.head === c.head && e.name !== C!.baseline_engine) && p.model === model))
    die(`test split already opened for ${c.name} @ ${c.head.slice(0, 7)} (${model}); one test run per engine commit`);
  appendFileSync(logp, JSON.stringify({ at: new Date().toISOString(), model, engines: pinned.map(({ name, head }) => ({ name, head })),
    criteria_sha256: sha256File(criteriaPath) }) + "\n");
}

// 4. recordings of this split
type Rec = { id: string; person: string; exercise: string; view: string; inVerdict: boolean; log: string | null };
const stem = (id: string) => id.replace(/^mendeley:subject_/, "");
function logPath(r: any): string | null {
  const s = stem(r.id); // e.g. 009_squat_good_front
  const [sid, ...rest] = s.split("_");
  const q = rest[rest.length - 2], view = rest[rest.length - 1], ex = rest.slice(0, -2).join("_");
  const cands = split === "dev"
    ? [ex === "squat" && `experiments/regression/data/mendeley_squat/sq_${sid}_${q}_${view}_${model}.json.gz`,
       ex === "abs" && `experiments/regression/data/mendeley_side_bend/sb_${sid}_${q}_${view}_${model}.json.gz`]
    : [`experiments/validation/poselogs/${split}/${s}_${model}.json.gz`];
  for (const c of cands) if (c && existsSync(resolve(REPO, c))) return c;
  return null;
}
const recs: Rec[] = [];
const noKynex: string[] = [];
for (const p of registry.persons) {
  if (p.split !== split) continue;
  for (const r of p.recordings) {
    if (!r.kynex_exercise || !String(r.id).startsWith("mendeley:")) { noKynex.push(r.id); continue; }
    recs.push({ id: r.id, person: p.person, exercise: r.kynex_exercise, view: r.view, inVerdict: !!r.in_verdict, log: logPath(r) });
  }
}

// 5. truth (independent files only; several reviewers need an adjudicated file)
function loadTruth(id: string): { t: Truth | null; files: string[]; problem?: string } {
  const dir = resolve(ROOT, "truth/independent", id.replace(/[^A-Za-z0-9._-]/g, "_"));
  if (!existsSync(dir)) return { t: null, files: [] };
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f));
  const adj = files.find((f) => f.endsWith("adjudicated.json"));
  if (files.length > 1 && !adj) return { t: null, files, problem: `${files.length} reviews, no adjudicated.json` };
  return { t: JSON.parse(readFileSync(adj ?? files[0]!, "utf8")), files };
}

// 6. engine replay: app wiring, public API only
async function run(dir: string, exercise: string, logRel: string): Promise<EngineRun> {
  const mod = await import(pathToFileURL(resolve(dir, "lib/motion/src/index.ts")).href);
  const def = mod.getExercise(exercise);
  const tr = new mod.ExerciseTracker(def, { placement: true, framing: mod.framingFor(def) });
  const sm = new mod.PoseSmoother();
  const raw = readFileSync(resolve(REPO, logRel));
  const log = JSON.parse((logRel.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8"));
  const out: EngineRun = { reps: [], cues: [], measurable: 0, frames: 0 };
  for (const fr of log.frames) {
    out.frames++;
    if (!fr.poses.length) continue;
    const image = fr.poses[0].i.map(([x, y, z, v]: number[]) => ({ x, y, z, visibility: v }));
    const world = fr.poses[0].w.map(([x, y, z]: number[], k: number) => ({ x, y, z, visibility: image[k].visibility }));
    for (const e of tr.update(sm.apply({ t: fr.t, aspect: log.aspect, image, world }))) {
      if (e.type === "rep" || e.type === "partial") out.reps.push({ startMs: e.rep.startMs, endMs: e.rep.endMs, side: e.rep.side ?? null, full: !!e.rep.full });
      if (e.type === "fault") out.cues.push(fr.t);
    }
    if (["ready", "active", "holding"].includes(tr.snapshot().status)) out.measurable++;
  }
  return out;
}

// 7. evaluate
const report: any = { protocol: "v1", at: new Date().toISOString(), split, model, criteria_sha256: sha256File(criteriaPath), frozen_at: freeze!.frozen_at,
  engines: pinned.map(({ name, head }) => ({ name, head })), recordings: [], verdicts: [], separately_reported: [], without_truth: [], no_log: [], not_kynex: noKynex };
const accSources = new Set(C!.truth_sources_for_accuracy);
const rows: Record<string, { person: string; exercise: string; inVerdict: boolean; source: string; m: Record<string, RecMetrics> }[]> = {};
for (const r of recs) {
  const { t, files, problem } = loadTruth(r.id);
  if (!t) { report.without_truth.push(problem ? `${r.id} (${problem})` : r.id); continue; }
  if (!r.log) { report.no_log.push(r.id); continue; }
  const m: Record<string, RecMetrics> = {};
  for (const e of pinned) m[e.name] = recordingMetrics(t, await run(e.dir, r.exercise, r.log), C!.matching.tolerance_ms);
  const counted = accSources.has(t.truth_source);
  (rows[counted ? "accuracy" : t.truth_source] ??= []).push({ person: r.person, exercise: r.exercise, inVerdict: r.inVerdict, source: t.truth_source, m });
  report.recordings.push({ id: r.id, person: r.person, exercise: r.exercise, view: r.view, in_verdict: r.inVerdict, truth_source: t.truth_source,
    counted_for_accuracy: counted, truth_files_sha256: files.map((f) => sha256File(f)), log: r.log, log_sha256: sha256File(resolve(REPO, r.log)), metrics: m,
    baseline_better: Object.fromEntries(cands.map((c) => [c.name, baselineBetter(m[c.name]!, m[base.name]!)])) });
}
const fmt = (a: ReturnType<typeof aggregate>) => `persons ${a.persons}, truth reps ${a.truthReps}, F1 ${a.f1.toFixed(3)}, |count err| ${a.countAbsErr}, false cues ${a.falseCues}, fault recall ${a.recall == null ? "n/a" : a.recall.toFixed(3)} (${a.faultReps} fault reps)`;
console.log(`# protocol v1 · split ${split} · model ${model} · criteria ${report.criteria_sha256.slice(0, 12)} · frozen ${freeze!.frozen_at}`);
for (const e of pinned) console.log(`#   ${e.name} @ ${e.head}`);
for (const [group, list] of Object.entries(rows)) {
  const counted = group === "accuracy";
  console.log(counted ? `\n## ACCURACY (truth: ${[...accSources].join(", ")})` : `\n## REPORTED SEPARATELY, NOT COUNTED (truth: ${group})`);
  for (const ex of [...new Set(list.map((x) => x.exercise))]) for (const scope of ["verdict view", "other views"]) {
    const sel = list.filter((x) => x.exercise === ex && x.inVerdict === (scope === "verdict view"));
    if (!sel.length) continue;
    const b = aggregate(sel.map((x) => ({ person: x.person, m: x.m[base.name]! })));
    console.log(`\n### ${ex} — ${scope} — ${sel.length} recordings\n  ${base.name}: ${fmt(b)}`);
    for (const c of cands) {
      const a = aggregate(sel.map((x) => ({ person: x.person, m: x.m[c.name]! })));
      const v = counted && scope === "verdict view" ? verdict(C!, split, a, b) : null;
      console.log(`  ${c.name}: ${fmt(a)}${v ? `\n  VERDICT ${c.name} vs ${base.name}: ${v.verdict} — ${v.reasons.join("; ")}` : ""}`);
      if (v) report.verdicts.push({ exercise: ex, candidate: c.name, ...v, cand: a, base: b });
      else report.separately_reported.push({ group, exercise: ex, scope, candidate: c.name, cand: a, base: b });
    }
  }
}
console.log(`\n## BASELINE BETTER (every recording and metric, nothing waived)`);
let nbb = 0;
for (const r of report.recordings) for (const [c, list] of Object.entries<string[]>(r.baseline_better)) if (list.length) { nbb++; console.log(`  ${r.id} [${r.truth_source}] ${c}: ${list.join("; ")}`); }
if (!nbb) console.log("  none");
console.log(`\n## EXCLUDED FROM ACCURACY: ${report.without_truth.length} recordings without independent truth, ${report.no_log.length} with truth but no pose log, ${noKynex.length} not mapped to a Kynex exercise`);
for (const id of report.without_truth) console.log(`  no truth: ${id}`);
for (const id of report.no_log) console.log(`  no log:   ${id}`);
if (!report.verdicts.length) console.log(`\nNO VERDICT: no independently reviewed recording in the ${split} split (${model}).`);
mkdirSync(resolve(ROOT, "results"), { recursive: true });
const out = resolve(ROOT, `results/${report.at.replace(/[:.]/g, "-")}_${split}_${model}_${cands.map((c) => c.name.replace(/[^A-Za-z0-9-]/g, "_")).join("+")}.json`);
writeFileSync(out, JSON.stringify(report, null, 1));
console.log(`\nresult file: ${out.slice(REPO.length + 1)} (sha256 ${sha256(readFileSync(out)).slice(0, 16)})`);
