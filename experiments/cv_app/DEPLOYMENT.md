# CV Test Bench — Deployment record

**Deployed 2026-12-03.** The isolated experimental CV test bench (`index.html` only) is live on Vercel.

- **Live URL:** https://msk-cv-bench.vercel.app
- **Vercel project:** `msk-cv-bench` (id `prj_sAQdSBitf1AwWtvIexKoZmQUw6B1`), scope `exit0heros-projects`.
- **Deployment id:** `dpl_C4Gp3QDPoXDJLKHd7R7Aj7eNXjMV` · target: production · state: READY.
- **Contents:** a single static `index.html`. No other repo file was deployed. Verified clean (no PII / credentials / proprietary research strings) before publishing.
- **Access:** SSO/deployment protection disabled so the page opens on a phone without a Vercel login → the URL is **public but unlisted**. No password option on the hobby plan.
- **Privacy:** all pose inference runs on-device (WASM/WebGL). The only outbound requests are GETs for the model libraries (jsDelivr) and MediaPipe weights (Google storage). No upload endpoint, no analytics, no telemetry. Exports are local file downloads only.

## Redeploy (after editing index.html)
Re-run a Vercel deployment of `experiments/cv_app/index.html` to project `msk-cv-bench` (production). The source of truth is this repo file; the deployed copy must match it.

## Delete when finished
Delete the Vercel project `msk-cv-bench` (or pause it) to take the URL offline. Deleting is immediate and stops the link working for everyone.

**Status:** this is the isolated experimental tool only. Production development remains paused. No gate in the readiness register (105) changes until real measurements exist.
