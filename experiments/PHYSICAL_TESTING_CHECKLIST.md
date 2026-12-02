# Physical Testing Checklist — what I need from you

**2026-12-03.** Concrete things that unblock real measurements. Ordered **minimum-to-begin first.** The CV test-bench app (`experiments/cv_app/`) + the analysis harness (`experiments/x1_cv/`) + the clinician package (`experiments/x4_shadow_mode/CLINICIAN_REVIEW_PACKAGE.md`) are ready; these are the physical/human inputs only you can provide.

## ✅ TIER 0 — the absolute minimum to start meaningful CV testing (today)
1. **One smartphone** with a modern browser (any recent Android or iPhone).
2. **The app hosted on HTTPS** so the phone camera works (see the hosting step I'll set up with you).
3. **A universal goniometer** — the accuracy reference. Cheap plastic (~£5/₹200) is fine. *Without a reference, you can test tracking/FPS/reps but NOT accuracy.*
4. **A way to prop the phone** (tripod, stand, or lean it) + **a tape measure** for distance/height.
5. **A consenting adult volunteer** (you or a colleague) — **not a patient, no real patient data.**

With Tier 0 you can already produce: ROM, rep-count and hold readings, tracking confidence, FPS/latency, interruption rate — and, with the goniometer, a first real **accuracy** reading for one phone/one movement.

## ▶ TIER 1 — a credible first accuracy + performance pass
6. **Three Android phones**: one flagship, one mid-range, one **genuinely low-end** (the low-end result is the one nobody else publishes and the one we most need).
7. **One recent + one older iPhone** (for the iOS path).
8. **Controlled space** where you can change **lighting** (bright / normal / dim) and set camera **distance** (1.5 / 3 m) and **height** (hip / chest).
9. **A second person** to read the goniometer aloud on camera and operate recording.
10. Record the core movements, 10 reps each, both **side (sagittal)** and **front (frontal)** views: knee flexion, elbow flexion, shoulder flexion. (Full procedure: `experiments/x1_cv/PROTOCOL.md`.)

## 👩‍⚕ CLINICAL — needed in parallel (no equipment, just people)
11. **≥2 licensed physiotherapists** (+ ideally 1 MSK physician) to complete `CLINICIAN_REVIEW_PACKAGE.md`. This is free to start now and unblocks the whole personalization track.

## 🔜 LATER (not needed to begin)
12. Patent counsel (FTO — HI-6). 13. A named Clinical Safety Officer + advisory board (governance — HI-7). 14. Regulatory consultant (SaMD vs relative posture — HI-8). 15. Optional better accuracy reference (IMU or markered mocap) if you want a stricter ground truth than a goniometer.

## How to send results back to me
- From the app: **Export raw CSV + summary JSON** per recording and share those files in the chat. They contain no video — just the per-frame numbers + your reference values.
- **Keep the subject video on your device** (personal media; do not upload it).
- I'll run them through the X1 harness to compute MAE / bias / 95% limits of agreement / ICC vs your goniometer reference, per model and condition, and only then update the readiness register's accuracy gate — with real numbers, never estimates.

## What each tier decides
- **Tier 0/1 →** gate **G1** (can phone CV hit clinical MDC, or is it relative-progress only?) and **G2** (low-end real-time viability). This is the single most important product decision.
- **Clinical review →** gate **G3**, which unblocks the shadow-mode agreement study (**G4**).
