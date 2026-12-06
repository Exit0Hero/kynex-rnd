import { readFileSync } from "node:fs";
const load = (f) => Object.fromEntries(readFileSync(f, "utf8").trim().split("\n").map(JSON.parse).map((r) => [r.run, r]));
const B = load("p2_all.jsonl"), X = load("p2_fix.jsonl");
const caseOf = (run) => run.replace(/_(Original|Experimental)_\d$/, "");
const range = (a) => { a = a.filter((v) => typeof v === "number").sort((x, y) => x - y); return a.length ? (a[0] === a.at(-1) ? `${a[0]}` : `${a[0]}-${a.at(-1)}`) : String(a); };
const fails = [];
const rows = {};
for (const [run, x] of Object.entries(X)) {
  const b = B[run], side = run.includes("side"), exp = x.engine === "experimental", k = run.replace(/_\d$/, "");
  const lag = Math.max(...Object.values(x.drawnLagMs));
  const [hip, wr] = [x.drawnVsRawPct_medP95.hips[1], x.drawnVsRawPct_medP95.wrists[1]];
  const chk = (id, ok, msg) => { if (!ok) fails.push(`${run} ${id}: ${msg}`); };
  // A4 counting and guidance identical to the same repeat of the baseline
  const bCase = Object.values(B).filter((r) => r.run.replace(/_\d$/, "") === k);
  const reps = new Set(bCase.map((r) => r.reps));
  chk("A4 reps", reps.has(x.reps) && reps.size === 1, `reps ${x.reps}, baseline ${[...reps]}`);
  const near = (v, list) => typeof v !== "number" ? list.every((u) => u === v) : list.some((u) => typeof u === "number" && Math.abs(u - v) <= 0.1);
  chk("A4 crop alert", near(x.C_alertS, bCase.map((r) => r.C_alertS)), `${x.C_alertS} vs ${bCase.map((r) => r.C_alertS)}`);
  chk("A4 crop recover", near(x.C_recoverS, bCase.map((r) => r.C_recoverS)), `${x.C_recoverS} vs ${bCase.map((r) => r.C_recoverS)}`);
  chk("A4 absent alert", near(x.B_alertS, bCase.map((r) => r.B_alertS)), `${x.B_alertS}`);
  chk("A4 back", near(x.B_backS, bCase.map((r) => r.B_backS)), `${x.B_backS}`);
  chk("A4 false warnings", x.falseWarnings.length === 0, x.falseWarnings.join());
  const bLat = bCase.map((r) => r.captureToDrawnMs_medP95[0]);
  chk("A5 latency", x.captureToDrawnMs_medP95[0] <= Math.min(...bLat) + 5 || x.captureToDrawnMs_medP95[0] <= Math.max(...bLat), `${x.captureToDrawnMs_medP95[0]} vs ${range(bLat)}`);
  if (exp) {
    chk("A1 lag", lag <= 40, `${JSON.stringify(x.drawnLagMs)}`);
    chk("A2 offset", side ? hip <= 6 && wr <= 10 : hip <= 4 && wr <= 8, `hip ${hip} wrist ${wr}`);
    chk("A3 jitter", x.jitterDrawn_medMax[1] <= x.jitterRaw_medMax[1] && (side || x.jitterDrawn_medMax[1] <= 0.5), `drawn ${x.jitterDrawn_medMax[1]} raw ${x.jitterRaw_medMax[1]}`);
  } else {
    // A6: Original draws exactly as before: lag and offsets within the baseline's run-to-run range (+-5 ms, +-0.3 %)
    const bl = bCase.map((r) => Math.max(...Object.values(r.drawnLagMs))), bh = bCase.map((r) => r.drawnVsRawPct_medP95.hips[1]);
    chk("A6 original", lag >= Math.min(...bl) - 5 && lag <= Math.max(...bl) + 5 && hip >= Math.min(...bh) - 0.3 && hip <= Math.max(...bh) + 0.3, `lag ${lag} vs ${range(bl)}, hip ${hip} vs ${range(bh)}`);
  }
  (rows[k] ??= []).push({ x, b });
}
console.log("case | lag max ms before → after | hip p95 % | wrist p95 % | still jitter drawn (raw) % | cap→drawn med ms | reps | crop warn/recover s | absent warn s");
for (const [k, a] of Object.entries(rows)) {
  const f = (g) => range(a.map(({ x }) => g(x))), fb = (g) => range(a.map(({ b }) => g(b)));
  console.log([k, `${fb((r) => Math.max(...Object.values(r.drawnLagMs)))} → ${f((r) => Math.max(...Object.values(r.drawnLagMs)))}`,
    `${fb((r) => r.drawnVsRawPct_medP95.hips[1])} → ${f((r) => r.drawnVsRawPct_medP95.hips[1])}`,
    `${fb((r) => r.drawnVsRawPct_medP95.wrists[1])} → ${f((r) => r.drawnVsRawPct_medP95.wrists[1])}`,
    `${fb((r) => r.jitterDrawn_medMax[1])} → ${f((r) => r.jitterDrawn_medMax[1])} (${f((r) => r.jitterRaw_medMax[1])})`,
    `${fb((r) => r.captureToDrawnMs_medP95[0])} → ${f((r) => r.captureToDrawnMs_medP95[0])}`,
    `${fb((r) => r.reps)} → ${f((r) => r.reps)}`, `${f((r) => r.C_alertS)} / ${f((r) => r.C_recoverS)}`, f((r) => r.B_alertS)].join(" | "));
}
console.log(fails.length ? "FAILS:\n" + fails.join("\n") : "ALL CRITERIA A1-A6 MET IN EVERY RUN");
