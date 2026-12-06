// Protocol rule 11: a regression test only counts as evidence against an engine if it fails on BEHAVIOUR, not
// because a function name the test imports doesn't exist in that engine.
//   node tools/crosscheck_tests.mjs <checkout providing tests> <checkout providing lib/motion/src> [test file ...]
// Copies the first checkout's lib/motion/test next to the second checkout's lib/motion/src in a temp folder, runs
// each test file on its own, and classifies every failure:
//   API-ABSENT  the file could not load, or a test threw because a name is missing (export/function absent)
//   BEHAVIOUR   an assertion about results failed (real behavioural difference)
// Exit 0 always; the table is the output. Nothing in either checkout is modified.
import { cpSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const [testsFrom, srcFrom, ...only] = process.argv.slice(2);
if (!testsFrom || !srcFrom) { console.error("usage: node tools/crosscheck_tests.mjs <tests checkout> <src checkout> [files]"); process.exit(2); }
const tmp = mkdtempSync(join(tmpdir(), "crosscheck-"));
cpSync(join(srcFrom, "lib/motion/src"), join(tmp, "src"), { recursive: true });
cpSync(join(testsFrom, "lib/motion/test"), join(tmp, "test"), { recursive: true });
const files = only.length ? only : readdirSync(join(tmp, "test")).filter((f) => f.endsWith(".test.ts"));
const API = /does not provide an export named|is not a function|is not a constructor|Cannot find module|ERR_MODULE_NOT_FOUND|is not defined|Cannot read properties of undefined/;
const rows = [];
for (const f of files) {
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", join("test", f)], { cwd: tmp, encoding: "utf8" });
  const out = r.stdout + r.stderr;
  const blocks = out.split(/\n(?=\s*(?:not ok|ok) \d+ - )/);
  for (const b of blocks) {
    const m = b.match(/^\s*(not ok|ok) \d+ - (.+)$/m);
    if (!m || /# Subtest/.test(m[2])) continue;
    if (m[1] === "ok") { rows.push([f, m[2], "PASS"]); continue; }
    // A file that fails to load reports one "not ok" named after the file; its error is printed BEFORE that
    // line, so judge it on the file's whole output.
    const fileLevel = /^test[\\/]/.test(m[2].replace(/\\\\/g, "\\"));
    rows.push([f, m[2], API.test(fileLevel ? out : b) ? "API-ABSENT" : "BEHAVIOUR"]);
  }
}
const n = (k) => rows.filter((r) => r[2] === k).length;
console.log(`tests from ${testsFrom}\nsource from ${srcFrom}\n`);
for (const [f, t, k] of rows) console.log(`${k.padEnd(10)} ${f} :: ${t}`);
console.log(`\nPASS ${n("PASS")}  BEHAVIOUR-FAIL ${n("BEHAVIOUR")}  API-ABSENT ${n("API-ABSENT")} (API-ABSENT failures are not behavioural evidence)`);
console.log("Caveat: BEHAVIOUR means an assertion failed. If the test passes an option the source does not know (e.g. a " +
  "constructor option it silently ignores), read the test before treating the failure as behavioural evidence.");
