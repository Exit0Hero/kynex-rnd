# 111 — Hinge Health Product Intelligence Dossier

**2026-12-04.** The definitive consolidation of our Hinge Health research (deliverables 01–110), focused on **Hinge Health itself** (not our roadmap), for sharing with the Kynex developer and management.

## Contents of this folder
- **`Hinge_Health_Product_Dossier.pdf`** — professional illustrated PDF (18 pp): executive summary, full patient journey (with genuine screenshots where we have them), technical findings, verified/inferred/unknown/our-proposed matrix, Appendix A (281 GraphQL ops), Appendix B (source index).
- **`Hinge_Health_Product_Dossier.docx`** — the same, as an editable Word document.
- **`screenshots/`** — the 8 genuine Hinge captures, organized by journey stage (see `SOURCE_INDEX.md`).
- **`SOURCE_INDEX.md`** — provenance for every screenshot and source.
- **`dossier.html`** — the HTML the PDF was rendered from (intermediate).

## Honesty guarantees (built into the dossier)
- **Only genuine captures are shown.** All 8 are **pre-login / marketing / web-auth** (Google Play app screenshots, the web Sign-in page, the eligibility gate). We did **not** obtain authenticated in-app access.
- **Nothing is fabricated.** Stages with no capture are explicitly marked "No authenticated visual capture." HingeScore and Robin are **described** from a public investor-deck slide, not shown as screenshots we don't hold.
- **Our own concepts are never presented as Hinge** (clearly tagged OUR-PROPOSED).
- Every item carries a provenance tag: **VERIFIED · INFERRED · PROPRIETARY-UNKNOWN · OUR-PROPOSED**.
- This is **independent competitive research**, not affiliated with Hinge Health; no Hinge proprietary source, schema or private screen is reproduced.

## Note on version control
The PDF/DOCX/HTML and the screenshots embed **third-party proprietary Hinge imagery** and are therefore **git-ignored** (consistent with the project's existing policy on `hinge_*.png`). They exist here as **local files for you to share**; the repository tracks only this README and `SOURCE_INDEX.md`. To regenerate the documents, re-run the generator (kept in the session scratchpad).

*Research consolidation only. No Kynex changes, no development.*
