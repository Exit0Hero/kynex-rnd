// Replays the experimental tracker's placement rule (tracker.ts stepPlacement, inBox, inStartPosition) on the raw
// landmarks saved in the phone diag. The app applies it to smoothed landmarks, so timing can differ slightly.
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8")); const r = d.runs[+(process.argv[3] ?? 0)];
const K = [0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28];
const pt = (a, k) => ({ x: a[2 * K.indexOf(k)], y: a[2 * K.indexOf(k) + 1] });
const box = { x0: 0.06, y0: 0.02, x1: 0.94, y1: 0.98 }, PTS = [0, 11, 12, 23, 24, 25, 26, 27, 28];
const inBox = (a, sl, pts = PTS) => pts.every((k) => { const p = pt(a, k); return p.x >= box.x0 - sl && p.x <= box.x1 + sl && p.y >= box.y0 - sl && p.y <= box.y1 + sl; });
const upright = (a) => { const sh = [(pt(a, 11).x + pt(a, 12).x) / 2, (pt(a, 11).y + pt(a, 12).y) / 2], hp = [(pt(a, 23).x + pt(a, 24).x) / 2, (pt(a, 23).y + pt(a, 24).y) / 2]; return Math.atan2(Math.abs(sh[0] - hp[0]) * 0.75, Math.abs(sh[1] - hp[1])) * 180 / Math.PI < 50; };
const t0 = r.frames[0].start; let placed = false, since = null, out = null; const ev = []; let pausedMs = 0, last = null; const blame = {};
for (const f of r.frames) {
  if (!f.pose || !f.raw) continue; const a = f.raw, t = f.start;
  if (!placed && last !== null) pausedMs += t - last; last = t;
  if (!placed) {
    if (inBox(a, 0) && upright(a)) { since ??= t; if (t - since >= 1000) { placed = true; out = null; ev.push(`+${((t - t0) / 1000).toFixed(1)}`); } }
    else { since = null; for (const k of PTS) { const p = pt(a, k); if (!(p.x >= box.x0 && p.x <= box.x1 && p.y >= box.y0 && p.y <= box.y1)) blame[k] = (blame[k] ?? 0) + 1; } }
  } else if (inBox(a, 0.05)) out = null; else { out ??= t; if (t - out >= 600) { placed = false; since = null; ev.push(`-${((t - t0) / 1000).toFixed(1)}`); } }
}
console.log("replayed placement events (s):", ev.join(" "));
console.log("app events (s):", r.events.filter((e) => e.kind === "placement").map((e) => (e.value ? "+" : "-") + ((e.t - t0) / 1000).toFixed(1)).join(" "));
console.log("frames blocking re-entry, by landmark:", JSON.stringify(blame));
