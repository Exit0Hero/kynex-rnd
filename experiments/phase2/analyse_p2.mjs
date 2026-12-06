// Phase 2 baseline metrics, exactly as defined in docs/camera-evidence/2026-12-06_phase2_cases.md.
//   node analyse_p2.mjs <run dir>...   -> one JSON line per run
import { readFileSync } from "node:fs";
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28];
const NAMES = ["nose", "lShoulder", "rShoulder", "lWrist", "rWrist", "lHip", "rHip", "lKnee", "rKnee", "lAnkle", "rAnkle"];
const SEG = { S: [0, 10], M: [10, 25], C: [25, 30], R: [30, 35], B: [35, 39], R2: [39, 45.13] };
const END = 45.13, G = 0.5, FPS = 15;
const q = (a, p) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))] : NaN; };
const r1 = (v, n = 1) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
const I = (k) => K.indexOf(k);
const Y = (a, k) => a[2 * I(k) + 1], X = (a, k) => a[2 * I(k)];

for (const dir of process.argv.slice(2)) {
  let d;
  try { d = JSON.parse(readFileSync(`${dir}/diag.json`, "utf8")); } catch { console.log(JSON.stringify({ run: dir, error: "no diag" })); continue; }
  const run = d?.runs?.at(-1);
  const stream = run?.events.find((e) => e.kind === "stream");
  if (!run || !stream) { console.log(JSON.stringify({ run: dir, error: "no run/stream" })); continue; }
  const T0 = stream.t;
  const fr = run.frames.filter((f) => f.capture != null).map((f) => ({ ...f, it: (f.capture - T0) / 1000 })).filter((f) => f.it >= 0 && f.it < END);
  const segOf = (t) => Object.entries(SEG).find(([, [a, b]]) => t >= a + G && t < b - G)?.[0] ?? null;
  const evT = (e) => (e.t - T0) / 1000;
  const firstDrawn = run.frames.find((f) => f.pose);
  const firstSkel = firstDrawn ? (firstDrawn.drawn - T0) / 1000 : Infinity;
  const res = { run: dir.split(/[\\/]/).pop(), engine: run.engine };

  // Body height (raw, over M)
  const inM = fr.filter((f) => f.pose && segOf(f.it) === "M");
  const bh = q(inM.map((f) => (Y(f.raw, 27) + Y(f.raw, 28)) / 2 - Y(f.raw, 0)), 0.5);
  res.bodyHeight = r1(bh, 3);

  // Availability by 1/15 s slots in S, M, R, R2
  const slots = new Map();
  for (const f of fr) { const s = Math.floor(f.it * FPS); if (f.pose) slots.set(s, true); else if (!slots.has(s)) slots.set(s, false); }
  const avail = (fromT) => {
    let n = 0, ok = 0; const drops = []; let run_ = 0;
    for (let s = 0; s < END * FPS; s++) {
      const t = (s + 0.5) / FPS, sg = segOf(t);
      if (!sg || sg === "C" || sg === "B" || t < fromT) { if (run_) drops.push(run_ / FPS), (run_ = 0); continue; }
      n++;
      if (slots.get(s)) { ok++; if (run_) drops.push(run_ / FPS), (run_ = 0); } else run_++;
    }
    if (run_) drops.push(run_ / FPS);
    return { pct: r1((ok / n) * 100), slots: n, dropouts: drops.length, longestDropS: r1(Math.max(0, ...drops), 2), dropsOver1_5s: drops.filter((x) => x > 1.5).length };
  };
  res.availability_all = avail(0);
  res.availability_afterStartup = avail(firstSkel);
  res.firstSkeletonS = r1(firstSkel, 2);
  res.firstInferenceMs = Math.round(run.frames[0]?.inferMs ?? NaN);

  // Stationary jitter: S 5.0-9.5 s
  const st = fr.filter((f) => f.pose && f.it >= 5 && f.it < 9.5);
  const rms = (key) => K.map((k) => {
    const xs = st.map((f) => X(f[key], k)), ys = st.map((f) => Y(f[key], k));
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    return Math.sqrt(xs.reduce((a, x, i) => a + (x - mx) ** 2 + (ys[i] - my) ** 2, 0) / xs.length) / bh * 100;
  });
  const jr = rms("raw"), jd = rms("drawnPts");
  res.stillFrames = st.length;
  res.jitterRaw_medMax = [r1(q(jr, 0.5), 2), r1(Math.max(...jr), 2)];
  res.jitterDrawn_medMax = [r1(q(jd, 0.5), 2), r1(Math.max(...jd), 2)];

  // Drawn vs raw offset over M, R, R2 (not alignment with the body)
  const mv = fr.filter((f) => f.pose && ["M", "R", "R2"].includes(segOf(f.it)));
  const off = {};
  for (const [name, ks] of Object.entries({ hips: [23, 24], knees: [25, 26], ankles: [27, 28], wrists: [15, 16], shoulders: [11, 12] })) {
    const v = mv.flatMap((f) => ks.map((k) => Math.hypot(X(f.drawnPts, k) - X(f.raw, k), (Y(f.drawnPts, k) - Y(f.raw, k))) / bh * 100));
    off[name] = [r1(q(v, 0.5)), r1(q(v, 0.95))];
  }
  res.drawnVsRawPct_medP95 = off;

  // Latency proxy
  const lat = fr.slice(1).map((f) => f.drawn - f.capture);
  res.captureToDrawnMs_medP95 = [r1(q(lat, 0.5), 0), r1(q(lat, 0.95), 0)];
  res.inferMs_medP95 = [r1(q(fr.slice(1).map((f) => f.inferMs), 0.5)), r1(q(fr.slice(1).map((f) => f.inferMs), 0.95))];
  // drawn lag behind raw: cross-correlation on a 5 ms grid over M
  const lagFor = (fn) => {
    const P = inM; if (P.length < 20) return null;
    const t = P.map((f) => f.it * 1000), rv = P.map((f) => fn(f.raw)), dv = P.map((f) => fn(f.drawnPts));
    const grid = []; for (let x = t[0]; x <= t.at(-1); x += 5) grid.push(x);
    const interp = (vs) => { let j = 0; return grid.map((x) => { while (j < t.length - 2 && t[j + 1] < x) j++; const a = (x - t[j]) / (t[j + 1] - t[j] || 1); return vs[j] + a * (vs[j + 1] - vs[j]); }); };
    const a = interp(rv), b = interp(dv), ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length;
    let best = 0, bc = -Infinity;
    for (let L = 0; L <= 120; L++) { let c = 0; for (let i = 0; i + L < b.length; i++) c += (a[i] - ma) * (b[i + L] - mb); c /= b.length - L; if (c > bc) { bc = c; best = L; } }
    return best * 5;
  };
  res.drawnLagMs = { hip: lagFor((p) => (Y(p, 23) + Y(p, 24)) / 2), knee: lagFor((p) => (Y(p, 25) + Y(p, 26)) / 2), wrist: lagFor((p) => (Y(p, 15) + Y(p, 16)) / 2) };

  // Framing guidance
  const ev = run.events.map((e) => ({ ...e, it: evT(e) }));
  const warn = ev.filter((e) => (e.kind === "placement" && e.value === false) || (e.kind === "lost" && e.value === true));
  res.falseWarnings = warn.filter((e) => e.it >= firstSkel && e.it < END && ["S", "M", "R", "R2"].includes(segOf(e.it))).map((e) => `${e.kind}@${r1(e.it)}`);
  const firstAfter = (list, t, until = END) => list.find((e) => e.it >= t && e.it < until);
  const placedAgain = (t) => firstAfter(ev.filter((e) => e.kind === "placement" && e.value === true), t);
  const cw = firstAfter(warn, SEG.C[0], SEG.C[1] + 1.5);
  res.C_alertS = cw ? r1(cw.it - SEG.C[0], 2) : "missed";
  res.C_alertKind = cw?.kind ?? null;
  const cp = cw && placedAgain(SEG.C[1] - 0.5);
  res.C_recoverS = cw ? (cp ? r1(cp.it - SEG.C[1], 2) : "never") : "n/a";
  const bl = firstAfter(ev.filter((e) => e.kind === "lost" && e.value === true), SEG.B[0], SEG.B[1] + 1.5);
  res.B_alertS = bl ? r1(bl.it - SEG.B[0], 2) : "missed";
  const bback = firstAfter(ev.filter((e) => e.kind === "lost" && e.value === false), SEG.B[1] - 0.5);
  res.B_backS = bback ? r1(bback.it - SEG.B[1], 2) : "n/a";
  const bp = placedAgain(SEG.B[1] - 0.5);
  res.B_placedAgainS = bp ? r1(bp.it - SEG.B[1], 2) : "no placement event";
  res.counting = ev.filter((e) => e.kind === "counting").map((e) => `${e.value}@${r1(e.it)}`);
  res.placementEvents = ev.filter((e) => e.kind === "placement").map((e) => `${e.value}@${r1(e.it)}`);
  res.reps = ev.filter((e) => e.kind === "rep").length;
  res.partials = ev.filter((e) => e.kind === "partial").length;
  res.streamToFirstCaptureS = r1(fr[0]?.it, 2);
  console.log(JSON.stringify(res));
}
