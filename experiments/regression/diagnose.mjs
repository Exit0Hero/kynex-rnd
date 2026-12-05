// Per-frame regression diagnosis of a bench CSV: which layer turned an observed joint into a rejected one.
import { readFileSync } from "node:fs";
const f = process.argv[2];
const L = readFileSync(f, "utf8").trim().split(/\r?\n/), H = L[0].split(",");
const R = L.slice(1).map(l => { const c = l.split(","); return Object.fromEntries(H.map((h, i) => [h, c[i]])); });
const joints = H.filter(h => /^b_.*_st$/.test(h)).map(h => h.slice(2, -3));
const n = R.length, out = (x, y) => !(x > -0.02 && x < 1.02 && y > -0.02 && y < 1.02);
console.log(`file ${f.split(/[\/]/).pop()}\nrows ${n}  index ${R[0].i}..${R[n-1].i}  joints ${joints.join(",")}`);
const ts = R.map(r => +r.t), dts = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => a - b);
const idxGaps = R.slice(1).map((r, i) => +r.i - +R[i].i).filter(g => g > 1);
console.log(`duration ${((ts[n-1]-ts[0])/1000).toFixed(1)}s  median dt ${dts[dts.length>>1]}ms (${(1000/dts[dts.length>>1]).toFixed(1)} fps)  max dt ${dts[dts.length-1]}ms  missing-row gaps ${idxGaps.length} (largest ${Math.max(0,...idxGaps)-1} rows)`);
const ppl = {}; R.forEach(r => ppl[r.people] = (ppl[r.people] ?? 0) + 1); console.log("people per frame", JSON.stringify(ppl));
const subjChanges = R.slice(1).filter((r, i) => r.subj_imp !== R[i].subj_imp).length; console.log(`improved subject index changes ${subjChanges}, switched flags ${R.filter(r => r.switched === "1").length}`);
const allB = R.filter(r => joints.every(j => r[`b_${j}_st`] === "o")).length;
const allI = R.filter(r => joints.every(j => r[`i_${j}_st`] === "o")).length;
console.log(`frames with ALL required joints observed: baseline ${allB}  improved ${allI}   angle rows: base ${R.filter(r=>r.base_angle!=="").length} imp ${R.filter(r=>r.imp_angle!=="").length}`);
console.log("\njoint        base_obs  imp_obs  imp_est  | base-obs but imp-hidden: conf==0  0<conf<floor | base hidden: off-screen  on-screen");
for (const j of joints) {
  let bo = 0, io = 0, ie = 0, lost0 = 0, lostLow = 0, bhOff = 0, bhOn = 0;
  for (const r of R) {
    const b = r[`b_${j}_st`], s = r[`i_${j}_st`], cf = +r[`i_${j}_cf`];
    if (b === "o") bo++; if (s === "o") io++; if (s === "e") ie++;
    if (b === "o" && s === "h") cf === 0 ? lost0++ : lostLow++;
    if (b === "h") out(+r[`i_${j}_x`], +r[`i_${j}_y`]) ? bhOff++ : bhOn++;
  }
  console.log(`${j.padEnd(12)} ${String(bo).padStart(8)} ${String(io).padStart(8)} ${String(ie).padStart(8)}  | ${String(lost0).padStart(27)} ${String(lostLow).padStart(13)} | ${String(bhOff).padStart(21)} ${String(bhOn).padStart(10)}`);
}
// longest run where baseline observes a joint but improved has it hidden with conf 0 (lockout signature)
for (const j of joints) { let run = 0, best = 0, start = -1, bs = -1;
  R.forEach((r, k) => { if (r[`b_${j}_st`] === "o" && r[`i_${j}_st`] === "h" && +r[`i_${j}_cf`] === 0) { if (!run) start = k; run++; if (run > best) { best = run; bs = start; } } else run = 0; });
  if (best) console.log(`longest conf-0 lockout ${j}: ${best} frames (rows ${R[bs].i}..${R[bs+best-1].i}, ${((+R[bs+best-1].t - +R[bs].t)/1000).toFixed(1)}s)`); }
