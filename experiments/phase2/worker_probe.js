// Fix 2.5 feasibility probe. Evaluated inside the Kynex tab (CDP Runtime.evaluate, awaitPromise). No UI, no data leaves the
// page: returns timing numbers only. Usage: expression = `(${source})(${JSON.stringify(opts)})`.
async (opts) => {
  const { bundle, seconds = 20, delegate = "GPU", transfer = "bitmap" } = opts;
  const origin = location.origin;
  const workerSrc = `
    let lm = null;
    self.onmessage = async (e) => {
      const m = e.data;
      if (m.type === "init") {
        const t0 = performance.now();
        try {
          const { FilesetResolver, PoseLandmarker } = await import(m.bundle);
          const fs = await FilesetResolver.forVisionTasks(m.wasm);
          const base = { modelAssetPath: m.model, delegate: m.delegate };
          const o = { baseOptions: base, runningMode: "VIDEO", numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 };
          if (m.delegate === "GPU") o.canvas = new OffscreenCanvas(1, 1);
          lm = await PoseLandmarker.createFromOptions(fs, o);
          postMessage({ type: "ready", ms: performance.now() - t0 });
        } catch (err) { postMessage({ type: "error", msg: String(err && err.message || err) }); }
        return;
      }
      if (m.type === "frame") {
        const t0 = performance.now();
        let pose = 0;
        try { lm.detectForVideo(m.image, m.ts, (r) => { pose = r.landmarks.length; }); }
        catch (err) { postMessage({ type: "error", msg: String(err && err.message || err) }); }
        const inferMs = performance.now() - t0;
        m.image.close();
        postMessage({ type: "result", id: m.id, inferMs, pose });
      }
    };`;
  const worker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: "text/javascript" })));
  const msg = () => new Promise((res) => { worker.onmessage = (e) => res(e.data); });
  worker.postMessage({ type: "init", bundle: origin + bundle, wasm: origin + "/mediapipe/wasm", model: origin + "/models/pose_landmarker_full.task", delegate });
  const init = await Promise.race([msg(), new Promise((r) => setTimeout(() => r({ type: "error", msg: "init timeout 30 s" }), 30000))]);
  if (init.type !== "ready") { worker.terminate(); return { delegate, transfer, init }; }
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", aspectRatio: { ideal: 4 / 3 }, width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30 } }, audio: false });
  const video = document.createElement("video");
  video.muted = true; video.playsInline = true; video.srcObject = stream;
  await video.play();
  const out = { delegate, transfer, initMs: Math.round(init.ms), size: [video.videoWidth, video.videoHeight], frames: 0, sent: 0, stale: 0, transferMs: [], inferMs: [], captureToResult: [], ticks: [], errors: [], pose: 0 };
  let busy = false, id = 0, ts = 0, warmupMs = null, firstInferMs = null;
  const startedAt = performance.now();
  const tl = [];
  const pending = new Map();
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === "error") { out.errors.push(m.msg); busy = false; return; }
    const p = pending.get(m.id); pending.delete(m.id);
    busy = false;
    if (warmupMs === null) { warmupMs = performance.now() - startedAt; firstInferMs = m.inferMs; end = performance.now() + seconds * 1000; out.ticks = []; out.transferMs = []; return; }
    out.inferMs.push(m.inferMs); out.pose += m.pose ? 1 : 0;
    if (p && p.capture != null) out.captureToResult.push(performance.now() - p.capture);
    busy = false;
    if (tl.length < 40) tl.push(["res", Math.round(performance.now())]);
  };
  let end = performance.now() + 60000; // reset to `seconds` after the first (warm-up) result
  // Main-thread responsiveness while frames are processed: animation-frame gaps.
  const tick = (t) => { out.ticks.push(t); if (performance.now() < end) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  await new Promise((resolve) => {
    const onFrame = async (_now, md) => {
      if (performance.now() > end) return resolve();
      if (warmupMs !== null) out.frames++;
      if (tl.length < 40) tl.push([busy ? "skip" : "frame", Math.round(performance.now())]);
      if (busy) { if (warmupMs !== null) out.stale++; } // bounded queue of one: a frame arriving while the worker is busy is skipped
      else {
        busy = true;
        const t0 = performance.now();
        let image;
        try { image = transfer === "videoframe" ? new VideoFrame(video, { timestamp: Math.round(md.mediaTime * 1e6) }) : await createImageBitmap(video); }
        catch (err) { out.errors.push("transfer: " + err.message); busy = false; video.requestVideoFrameCallback(onFrame); return; }
        out.transferMs.push(performance.now() - t0);
        const myId = ++id;
        pending.set(myId, { capture: md.captureTime ?? md.receiveTime ?? null });
        ts = Math.max(performance.now(), ts + 1);
        worker.postMessage({ type: "frame", id: myId, image, ts }, [image]);
        out.sent++;
      }
      video.requestVideoFrameCallback(onFrame);
    };
    video.requestVideoFrameCallback(onFrame);
  });
  await new Promise((r) => setTimeout(r, 300));
  stream.getTracks().forEach((t) => t.stop());
  worker.terminate();
  const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a.length ? Math.round(a[Math.floor(p * (a.length - 1))] * 10) / 10 : null; };
  const gaps = out.ticks.slice(1).map((t, i) => t - out.ticks[i]);
  return {
    delegate, transfer, initMs: out.initMs, warmupMs: Math.round(warmupMs), firstInferMs: Math.round(firstInferMs), size: out.size, seconds,
    cameraFps: Math.round(out.frames / seconds * 10) / 10, resultsPerSec: Math.round(out.inferMs.length / seconds * 10) / 10,
    staleSkipped: out.stale, posePct: out.inferMs.length ? Math.round(out.pose / out.inferMs.length * 100) : 0,
    transferMs: [q(out.transferMs, 0.5), q(out.transferMs, 0.95)], workerInferMs: [q(out.inferMs, 0.5), q(out.inferMs, 0.95)],
    captureToResultMs: [q(out.captureToResult, 0.5), q(out.captureToResult, 0.95)],
    mainThreadFrameGapMs: [q(gaps, 0.5), q(gaps, 0.95), gaps.length ? Math.round(Math.max(...gaps)) : null], gapsOver50ms: gaps.filter((g) => g > 50).length, ticks: gaps.length,
    errors: [...new Set(out.errors)].slice(0, 3), tl: opts.debug ? tl : undefined,
  };
}
