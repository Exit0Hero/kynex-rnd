const d = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"));
d.runs.forEach((r, i) => {
  const ev = (k) => r.events.find((e) => e.kind === k);
  const st = ev("stream"), ru = ev("running"), dl = ev("delegate");
  const f0 = r.frames.find((f) => f.pose !== false && (f.tracked ?? f.ok ?? true));
  const firstT = r.frames.length ? (r.frames[0].t ?? r.frames[0].now) : null;
  const after = r.longTasks.filter(([s]) => ru && s >= ru.t);
  console.log(`cycle ${i + 1}`, "stream", st ? Math.round(st.t - r.startedAt) : "-", "running", ru ? Math.round(ru.t - r.startedAt) : "-",
    "firstFrame", firstT != null ? Math.round(firstT - r.startedAt) : "-", "frames", r.frames.length, "delegate", dl?.value,
    "longTasks>50 after preview", after.length, "max", after.length ? Math.round(Math.max(...after.map((x) => x[1]))) : 0,
    "all max", r.longTasks.length ? Math.round(Math.max(...r.longTasks.map((x) => x[1]))) : 0);
});
console.log("frame keys", Object.keys(d.runs[0].frames[0] ?? {}).join(","));
