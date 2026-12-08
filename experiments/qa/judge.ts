// Agent D (independent QA): mechanical verdicts on two run_suite.sh output folders (baseline, candidate).
//   node judge.ts e3      <base dir> <cand dir> [cand test dir] [base test dir]
//   node judge.ts general <base dir> <cand dir> [cand test dir] [base test dir]
// e3: Defect E attempt 3 frozen criteria E3-1..E3-4 (CAMERA_ROADMAP.md). E3-5 and the unit-test half of E3-4 need the
// full check of a worktree and are reported NOT EVALUATED here.
// general: regression gate for any candidate (no expected change): every difference is listed and fails the gate.
// Exit code: 0 when every evaluated item passes, 1 otherwise. No thresholds are tuned here; criteria are as frozen.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const [mode, baseDir, candDir, candTest, baseTest] = process.argv.slice(2);
if (!["e3", "general"].includes(mode!) || !baseDir || !candDir) {
  console.error("usage: node judge.ts e3|general <base dir> <cand dir> [cand test dir] [base test dir]");
  process.exit(2);
}
const here = fileURLToPath(new URL(".", import.meta.url));
const read = (d: string, f: string) => readFileSync(resolve(d, f), "utf8");
let failed = 0;
const verdict = (id: string, pass: boolean | null, what: string, evidence: string[]) => {
  const v = pass === null ? "NOT EVALUATED" : pass ? "PASS" : "FAIL";
  if (pass === false) failed++;
  console.log(`\n[${v}] ${id}: ${what}`);
  for (const e of evidence) console.log(`    ${e}`);
};

// ---- phone replay ------------------------------------------------------------------------------------------------
type Run = { key: string; replay: string[]; live: string[] };
function parsePhone(text: string): Run[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const runs: Run[] = [];
  const seen = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i]!.match(/^(.*?)\s+replay:\s*(.*)$/);
    if (!m) continue;
    const l = lines[i + 1]?.match(/^\s*live:\s*(.*)$/);
    const base = m[1]!.trim();
    const n = (seen.get(base) ?? 0) + 1; seen.set(base, n);
    const toks = (s: string) => (s.trim() === "none" ? [] : s.trim().split(/\s+/));
    runs.push({ key: n > 1 ? `${base} #${n}` : base, replay: toks(m[2]!), live: l ? toks(l[1]!) : [] });
  }
  return runs;
}
const pb = parsePhone(read(baseDir, "phone.txt")), pc = parsePhone(read(candDir, "phone.txt"));
const E3_RUN = "original_diag_1.json original 231s", E3_REP = "F@120.6";
const fmt = (a: string[]) => a.join(" ") || "none";

function phoneDiff(exclude?: { run: string; tok: string }) {
  const ev: string[] = [];
  let ok = true;
  if (pb.map((r) => r.key).join("|") !== pc.map((r) => r.key).join("|")) {
    ok = false; ev.push(`run list differs: base [${pb.map((r) => r.key).join(", ")}] cand [${pc.map((r) => r.key).join(", ")}]`);
  }
  for (const b of pb) {
    const c = pc.find((r) => r.key === b.key);
    if (!c) { ok = false; ev.push(`${b.key}: missing in candidate`); continue; }
    const strip = (a: string[]) => (exclude && b.key === exclude.run ? a.filter((t) => t !== exclude.tok) : a);
    const same = fmt(strip(b.replay)) === fmt(strip(c.replay));
    if (fmt(b.live) !== fmt(c.live)) { ok = false; ev.push(`${b.key}: LIVE line differs (input data changed?)`); }
    if (!same) {
      ok = false;
      const rm = b.replay.filter((t) => !c.replay.includes(t)), add = c.replay.filter((t) => !b.replay.includes(t));
      ev.push(`${b.key}: DIFFERS  base: ${fmt(b.replay)}  cand: ${fmt(c.replay)}  (-${fmt(rm)} / +${fmt(add)})`);
    } else ev.push(`${b.key}: identical${exclude && b.key === exclude.run ? ` apart from ${exclude.tok}` : ""} (${strip(c.replay).length} events)`);
  }
  return { ok, ev };
}

// ---- recordings --------------------------------------------------------------------------------------------------
const rb = JSON.parse(read(baseDir, "regress.json")).results, rc = JSON.parse(read(candDir, "regress.json")).results;
let cmpOut = "", cmpCode = 0;
try { cmpOut = execFileSync(process.execPath, [resolve(here, "../phase3/compare.ts"), resolve(baseDir, "regress.json"), resolve(candDir, "regress.json")], { encoding: "utf8" }); }
catch (e: any) { cmpOut = String(e.stdout ?? ""); cmpCode = e.status ?? 1; }
const cmpLast = cmpOut.trim().split(/\r?\n/).at(-1) ?? "";
const checkLast = (d: string) => read(d, "check.txt").trim().split(/\r?\n/).at(-1) ?? "";
const nReps = (r: any) => Object.values(r).reduce((s: number, v: any) => s + (v.reps?.length ?? 0), 0);
const ARM = ["owner_0512_abduction", "owner_0512_flexion", "owner_0512_rec1_flexion"];
const fp = (v: any) => (v ? `${v.full}+${v.partial}` : "missing");

function recordingsEvidence() {
  const nb = Object.keys(rb).length, nc = Object.keys(rc).length;
  const ev = [
    `recordings: base ${nb}, cand ${nc}; reps: base ${nReps(rb)}, cand ${nReps(rc)}`,
    `compare.ts (exit ${cmpCode}): ${cmpLast}`,
    ...cmpOut.trim().split(/\r?\n/).slice(0, -1).slice(0, 40).map((l) => "  " + l),
    `arm recordings (full+partial) base/cand: ${ARM.map((k) => `${k} ${fp(rb[k])}/${fp(rc[k])}`).join("; ")}`,
    `check_analysis base: ${checkLast(baseDir)}`,
    `check_analysis cand: ${checkLast(candDir)}`,
  ];
  return { nb, nc, ev };
}

// ---- robustness --------------------------------------------------------------------------------------------------
function parseRobust(d: string) {
  const lines = read(d, "robust.txt").split(/\r?\n/).filter((l) => l.trim()).slice(1);
  const rows = lines.map((l) => {
    const cells = l.trimEnd().split(/\s+/).slice(-3);
    return { line: l, name: l.slice(0, 62).trim(), cells, bad: cells.filter((c) => c.startsWith("*")).length };
  });
  return { rows, cells: rows.reduce((s, r) => s + r.cells.length, 0), bad: rows.reduce((s, r) => s + r.bad, 0) };
}
const robB = parseRobust(baseDir), robC = parseRobust(candDir);
const robEv = (r: ReturnType<typeof parseRobust>, tag: string) => [
  `${tag}: ${r.rows.length} scenarios, ${r.cells} runs, expected ${r.cells - r.bad}/${r.cells}, unexpected (*) ${r.bad}`,
  ...r.rows.filter((x) => x.bad).map((x) => `  * ${x.line.trim()}`),
];

// ---- existing test files (unchanged = no baseline line removed or altered) -----------------------------------------
function testsEvidence(): { ok: boolean | null; ev: string[] } {
  if (!candTest || !baseTest) return { ok: null, ev: ["test dirs not given"] };
  const ev: string[] = []; let ok = true;
  for (const f of readdirSync(baseTest).filter((f) => f.endsWith(".ts")).sort()) {
    const cf = resolve(candTest, f);
    if (!existsSync(cf)) { ok = false; ev.push(`${f}: REMOVED in candidate`); continue; }
    const bl = readFileSync(resolve(baseTest, f), "utf8").split(/\r?\n/), cl = readFileSync(cf, "utf8").split(/\r?\n/);
    // every baseline line must still appear in order (additions allowed, deletions/edits not)
    let j = 0, missing = 0;
    for (const line of bl) { const k = cl.indexOf(line, j); if (k < 0) missing++; else j = k + 1; }
    if (missing) { ok = false; ev.push(`${f}: ${missing} baseline line(s) removed or changed`); }
    else if (cl.length !== bl.length) ev.push(`${f}: unchanged baseline lines, +${cl.length - bl.length} added line(s)`);
  }
  const added = readdirSync(candTest).filter((f) => f.endsWith(".ts") && !existsSync(resolve(baseTest, f)));
  if (added.length) ev.push(`new test file(s) in candidate: ${added.join(", ")}`);
  if (!ev.length) ev.push("all baseline test files byte-for-byte line-identical");
  return { ok, ev };
}

console.log(`baseline:  ${read(baseDir, "engine.txt").trim().replace(/\r?\n/g, " | ")}`);
console.log(`candidate: ${read(candDir, "engine.txt").trim().replace(/\r?\n/g, " | ")}`);

if (mode === "e3") {
  console.log("Defect E attempt 3: frozen criteria E3-1..E3-5 (CAMERA_ROADMAP.md, 8 Dec 2026)");
  const b = pb.find((r) => r.key === E3_RUN), c = pc.find((r) => r.key === E3_RUN);
  verdict("E3-1", !!c && !c.replay.includes(E3_REP),
    `the false full rep ${E3_REP} (${E3_RUN}) is not counted by the candidate [PHYSICAL replay]`,
    [`baseline replay: ${b ? fmt(b.replay) : "RUN NOT FOUND"}${b && !b.replay.includes(E3_REP) ? "  (WARNING: false rep absent in baseline)" : ""}`,
     `cand     replay: ${c ? fmt(c.replay) : "RUN NOT FOUND"}`, `live:           ${c ? fmt(c.live) : "-"}`]);
  const pd = phoneDiff({ run: E3_RUN, tok: E3_REP });
  verdict("E3-2", pd.ok, `every other phone-replay rep and partial identical to baseline (all runs) [PHYSICAL replay]`, pd.ev);
  const r = recordingsEvidence();
  verdict("E3-3", r.nb === 36 && r.nc === 36 && cmpCode === 0 && cmpLast === "identical counting on every recording"
    && /all 314 reps pass$/.test(checkLast(candDir)),
    "36 recordings identical counting (incl. arm raises); check_analysis all 314 reps pass [RECORDED VIDEO]", r.ev);
  const t = testsEvidence();
  verdict("E3-4 (matrix)", robC.rows.length === 24 && robC.cells === 72 && robC.bad === 0,
    "synthetic robustness matrix 72/72 as expected [SIMULATED]", [...robEv(robC, "cand"), ...robEv(robB, "base")]);
  verdict("E3-4 (existing tests unchanged)", t.ok, "baseline test files not removed or edited (source diff only)", t.ev);
  verdict("E3-4 (tests passing: L3, continuous reps)", null, "covered by the full check; run separately on the candidate worktree", []);
  verdict("E3-5", null, "full check passes; Original unchanged: run `npx -y pnpm@10.20.0 run check` on the candidate worktree and diff the Original engine", []);
} else {
  console.log("General regression gate: candidate vs baseline (any difference fails; intended changes must be argued separately)");
  const pd = phoneDiff();
  verdict("G1 phone replay", pd.ok, "every phone-replay rep and partial identical [PHYSICAL replay]", pd.ev);
  const r = recordingsEvidence();
  verdict("G2 recordings", r.nb === r.nc && cmpCode === 0 && cmpLast === "identical counting on every recording",
    "identical counting on every recording [RECORDED VIDEO]", r.ev);
  const okCheck = (d: string) => /^DF2, PH1, TR1, CF1: all \d+ reps pass$/.test(checkLast(d));
  verdict("G3 check_analysis", okCheck(candDir) && nReps(rc) === nReps(rb),
    "check_analysis passes on every rep, same rep total as baseline [RECORDED VIDEO]",
    [`base: ${checkLast(baseDir)}`, `cand: ${checkLast(candDir)}`, ...read(candDir, "check.txt").split(/\r?\n/).filter((l) => l.startsWith("FAIL")).slice(0, 20)]);
  verdict("G4 robustness", robC.bad <= robB.bad && robC.cells === robB.cells,
    "no more unexpected (*) runs than baseline, same matrix size [SIMULATED]", [...robEv(robC, "cand"), ...robEv(robB, "base")]);
  // per-recording changes in the matrix too
  const robDiff = robC.rows.filter((x, i) => robB.rows[i] && robB.rows[i]!.cells.join(" ") !== x.cells.join(" "));
  if (robDiff.length) for (const x of robDiff) console.log(`    changed: ${x.name}: base ${robB.rows.find((y) => y.name === x.name)?.cells.join(" ")} -> cand ${x.cells.join(" ")}`);
  const t = testsEvidence();
  verdict("G5 existing tests unchanged", t.ok, "baseline test files not removed or edited (source diff only)", t.ev);
  // per-exercise table
  console.log("\nPer-exercise counts from regress (full+partial, reps total), base -> cand:");
  const ex = new Map<string, number[]>();
  for (const [res, off] of [[rb, 0], [rc, 4]] as const)
    for (const v of Object.values(res) as any[]) {
      const a = ex.get(v.exercise) ?? [0, 0, 0, 0, 0, 0, 0, 0];
      a[off] += 1; a[off + 1] += v.full; a[off + 2] += v.partial; a[off + 3] += v.reps?.length ?? 0;
      ex.set(v.exercise, a);
    }
  console.log(`  ${"exercise".padEnd(20)} ${"recs".padStart(9)} ${"full".padStart(11)} ${"partial".padStart(11)} ${"reps".padStart(11)}`);
  for (const [k, a] of [...ex].sort()) {
    const c = (i: number) => `${a[i]}->${a[i + 4]}${a[i] !== a[i + 4] ? "!" : ""}`.padStart(i ? 11 : 9);
    console.log(`  ${k.padEnd(20)} ${c(0)} ${c(1)} ${c(2)} ${c(3)}`);
  }
}
console.log(`\nSUMMARY: ${failed ? `${failed} FAIL` : "all evaluated items PASS"}`);
process.exit(failed ? 1 : 0);
