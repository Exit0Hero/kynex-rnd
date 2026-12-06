import { readFileSync } from "node:fs";
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28], P = (a, k) => [a[2 * K.indexOf(k)], a[2 * K.indexOf(k) + 1]];
for (const dir of process.argv.slice(2)) {
  const run = JSON.parse(readFileSync(dir + "/diag.json", "utf8")).runs.at(-1); const T0 = run.events.find((e) => e.kind === "stream").t;
  console.log("==", dir.split("/").pop(), run.events.filter((e) => ["placement", "lost"].includes(e.kind)).map((e) => `${e.kind}${e.value === false ? "-" : ""}@${((e.t - T0) / 1000).toFixed(1)}`).join(" "));
  for (const sec of [22, 24, 25.5, 26.5, 27.5, 28.5, 29.5, 31]) {
    const fs = run.frames.filter((f) => f.capture != null && f.pose && Math.abs((f.capture - T0) / 1000 - sec) < 0.35);
    if (!fs.length) { console.log(sec, "no pose"); continue; }
    const f = fs[0]; const s = (k) => P(f.raw, k).map((v) => v.toFixed(2)).join(",");
    console.log(String(sec).padEnd(5), `nose ${s(0)} hip ${s(23)}/${s(24)} knee ${s(25)}/${s(26)} ankle ${s(27)}/${s(28)}`);
  }
}
