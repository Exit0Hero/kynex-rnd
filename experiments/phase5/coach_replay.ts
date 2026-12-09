// Phase 5 baseline: what the experimental voice coach says on the development recordings (RECORDED VIDEO replay).
// Same cases as phase3/regress.ts (sealed subjects refused). Events from E.replay are fed to VoiceCoach at their frame
// times; a fake voice is busy 0.6 s + 0.25 s per further word (as the sprint voice-gate harness). Behaviour only, no truth.
//   node coach_replay.ts <engine src> [--lines]
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const [src, ...flags] = process.argv.slice(2);
if (!src) { console.error("usage: node coach_replay.ts <engine src> [--lines]"); process.exit(2); }
const E = await import(pathToFileURL(resolve(src, "index.ts")).href);
const SEALED = new Set(["009", "015", "023", "024", "026"]);
const data = resolve(here, "../regression/data");
type Case = { name: string; exercise: string; file: string; from?: number; to?: number };
const cases: Case[] = [];
for (const f of readdirSync(resolve(data, "mendeley_squat")).filter((f) => f.endsWith("_full.json.gz")).sort()) {
  if (SEALED.has(f.slice(3, 6))) throw new Error("sealed subject");
  cases.push({ name: f.replace("_full.json.gz", ""), exercise: "squat", file: resolve(data, "mendeley_squat", f) });
}
const arm = resolve(data, "2026-12-05_arm_raises_video/A_full_30fps.json.gz");
cases.push({ name: "owner_0512_abduction", exercise: "shoulder-abduction", file: arm, from: 8000, to: 17600 });
cases.push({ name: "owner_0512_flexion", exercise: "shoulder-flexion", file: arm, from: 17000, to: 26000 });
cases.push({ name: "owner_0512_rec1_flexion", exercise: "shoulder-flexion", file: resolve(data, "2026-12-05_shoulder_video/A_full_30fps.json.gz") });

const tot = { reps: 0, partials: 0, spoken: 0, corrections: 0, repeatCorr: 0, lowConfReps: 0, corrOnLow: 0, countsLost: 0, suppressed: {} as Record<string, number> };
console.log("case".padEnd(26), "reps part spoken corr repeat lowconf corrOnLow countLost");
for (const c of cases) {
  if (!existsSync(c.file)) continue;
  const log = JSON.parse(gunzipSync(readFileSync(c.file)).toString("utf8"));
  if (c.from !== undefined) log.frames = log.frames.filter((fr: { t: number }) => fr.t >= c.from! && fr.t < c.to!);
  const def = E.getExercise(c.exercise);
  const { events } = E.replay(def, E.framesFromReplayLog(log), {});
  const traces: { stage: string; kind: string; text: { en: string }; reason?: string }[] = [];
  const coach = new E.VoiceCoach({ trace: (t: never) => traces.push(t) });
  let reps = 0, partials = 0, busyUntil = -Infinity;
  const spoken: { at: number; en: string; low: boolean }[] = [];
  let lastLow = false;
  const times = [...new Set(events.map((e: { at: number }) => e.at))] as number[];
  const byT = new Map<number, unknown[]>();
  for (const e of events as { at: number }[]) (byT.get(e.at) ?? byT.set(e.at, []).get(e.at)!).push(e);
  const end = log.frames.length ? log.frames[log.frames.length - 1].t + 3000 : 0;
  const ticks = new Set<number>(times);
  for (let t = (log.frames[0]?.t ?? 0); t <= end; t += 33) ticks.add(t);
  for (const t of [...ticks].sort((a, b) => a - b)) {
    const evs = (byT.get(t) ?? []) as { type: string; rep?: { analysis?: { confidence?: { level: string } } } }[];
    for (const e of evs) {
      if (e.type === "rep") { reps++; lastLow = e.rep?.analysis?.confidence?.level === "low"; }
      if (e.type === "partial") { partials++; lastLow = e.rep?.analysis?.confidence?.level === "low"; }
    }
    coach.hear(evs, t, () => reps, def.faults ?? []);
    const cue = coach.take(t, t < busyUntil);
    if (cue) {
      const words = cue.text.en.split(/\s+/).length;
      busyUntil = t + 600 + 250 * (words - 1);
      spoken.push({ at: t, en: cue.text.en, low: cue.kind === "count" && lastLow });
    }
  }
  const counts = spoken.filter((s) => /^\d+[.]?/.test(s.en));
  const corr = counts.filter((s) => /^\d+\. /.test(s.en));
  let repeat = 0;
  for (let i = 1; i < counts.length; i++) {
    const a = counts[i - 1]!.en.replace(/^\d+\.\s*/, ""), b = counts[i]!.en.replace(/^\d+\.\s*/, "");
    if (/^\d+\. /.test(counts[i]!.en) && a === b) repeat++;
  }
  const lowReps = 0;
  const corrOnLow = corr.filter((s) => s.low).length;
  const lost = traces.filter((x) => x.kind === "count" && x.stage === "suppressed");
  for (const x of traces.filter((x) => x.stage === "suppressed")) tot.suppressed[`${x.kind}: ${x.reason}`] = (tot.suppressed[`${x.kind}: ${x.reason}`] ?? 0) + 1;
  const lowConf = (events as { type: string; rep?: { analysis?: { confidence?: { level: string } } } }[]).filter((e) => (e.type === "rep" || e.type === "partial") && e.rep?.analysis?.confidence?.level === "low").length;
  void lowReps;
  console.log(c.name.padEnd(26), String(reps).padStart(4), String(partials).padStart(4), String(spoken.length).padStart(6), String(corr.length).padStart(4), String(repeat).padStart(6), String(lowConf).padStart(7), String(corrOnLow).padStart(9), String(lost.length).padStart(9));
  if (flags.includes("--lines")) for (const s of spoken) console.log("   ", (s.at / 1000).toFixed(1), s.en);
  tot.reps += reps; tot.partials += partials; tot.spoken += spoken.length; tot.corrections += corr.length; tot.repeatCorr += repeat; tot.lowConfReps += lowConf; tot.corrOnLow += corrOnLow; tot.countsLost += lost.length;
}
console.log("TOTAL", JSON.stringify(tot, null, 1));
