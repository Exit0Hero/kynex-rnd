// node cam_variants.mjs <targetId>: camera frame rate under different constraints (no model). Measurement only.
const [id] = process.argv.slice(2);
const expr = `(async () => {
  const measure = async (video, label) => {
    let s; try { s = await navigator.mediaDevices.getUserMedia({ video, audio: false }); } catch (e) { return { label, error: e.name + ": " + e.message }; }
    const tr = s.getVideoTracks()[0]; const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = s; await v.play();
    await new Promise(r => setTimeout(r, 1500));
    const caps = []; const end = performance.now() + 4000;
    await new Promise(res => { const f = (n, m) => { caps.push(m.captureTime ?? n); if (performance.now() < end) v.requestVideoFrameCallback(f); else res(); }; v.requestVideoFrameCallback(f); });
    const st = tr.getSettings(), cp = tr.getCapabilities ? tr.getCapabilities() : {}; tr.stop();
    const g = caps.slice(1).map((c, i) => c - caps[i]).sort((a, b) => a - b);
    return { label, fps: +(caps.length / 4).toFixed(1), gapMed: +g[g.length >> 1].toFixed(1), size: [st.width, st.height], set: { fr: st.frameRate, exposureMode: st.exposureMode, exposureCompensation: st.exposureCompensation, exposureTime: st.exposureTime },
      caps: { exposureMode: cp.exposureMode, exposureCompensation: cp.exposureCompensation, exposureTime: cp.exposureTime, iso: cp.iso } };
  };
  const base = { facingMode: "user", aspectRatio: { ideal: 4/3 } };
  const out = [];
  out.push(await measure({ ...base, width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30 } }, "app 1280x960 ideal30"));
  out.push(await measure({ ...base, width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { min: 30, ideal: 30 } }, "1280x960 min30"));
  out.push(await measure({ ...base, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, "640x480 ideal30"));
  out.push(await measure({ facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30 } }, "back 1280x960"));
  return out;
})()`;
const ws = new WebSocket(`ws://localhost:9222/devtools/page/${id}`);
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true } }));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) { for (const r of d.result?.result?.value ?? [d]) console.log(JSON.stringify(r)); ws.close(); } };
