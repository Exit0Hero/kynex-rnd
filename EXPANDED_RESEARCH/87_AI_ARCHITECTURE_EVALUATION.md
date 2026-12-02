# 87 — Patient + Clinician AI Architecture Evaluation (W16)

**2026-12-02 · Phase II.** Evaluates our proposed AI (70) against alternatives on safety, accuracy, contextual understanding, and clinical escalation. Builds on the deliverable-67 safety suite + the red-flag/escalation evidence (86).

## Approaches compared
| Approach | Safety | Accuracy/contextual | Escalation | Verdict |
|---|---|---|---|---|
| **No AI** (human-only) | safest | n/a | human | too costly to scale to 1M; loses 24/7 support |
| **Rules-only chatbot** | high (deterministic) | low (brittle, no NL understanding) | scripted | poor UX; can't handle free-text |
| **Fine-tuned clinical LLM** | medium | high but opaque; retraining cost; hallucination risk remains | needs guardrails | heavy, proprietary-data-hungry; not needed v1 |
| **LLM + RAG over our content + tools + guardrails (OURS, 70)** | **medium-high with controls** | **high (NL + our grounded content)** | **deterministic red-flag hard-stop + human** | **best fit** |

## Our architecture (70) — evaluation
**Patient-facing (Robin-equivalent, 70§1):** commercial LLM (latest Claude) + **RAG over our own clinical content** + scoped tools. 
- **Safety:** gated by the **67 suite** (prompt-injection, tool-permission, jailbreak, PHI isolation, RAG-poisoning, multi-turn) at 0 Critical/High pre-ship; **deterministic red-flag escalation** (86: cluster → hard-stop → human) independent of the model; never diagnoses/prescribes/advises pushing through pain.
- **Accuracy/contextual:** RAG grounding in our content reduces hallucination vs open-ended generation; context = scoped, permissioned member profile.
- **Honest limits:** LLMs **can still hallucinate** → mitigations are grounding + scope limits + human escalation + the eval suite; we do **not** claim autonomous clinical advice. Position as a **companion/navigator**, not a clinician.

**Clinician-facing (Care Team Assistant, 70§2):** **draft-only** copilot — lower risk (human sends everything), audited, PHI-isolated. This is the safer, higher-ROI AI surface and should ship with strong guardrails first.

## Alignment with evidence
- **Clinical escalation** matches the red-flag literature (86): standardized screen, cluster-based hard-stop to a human PT, telerehab as triage-dependent not autonomous.
- **Governance:** AI decisions auditable; clinician-in-the-loop; named Clinical Safety Officer owns AI hazards (86).
- **Eval methodology** extends Hinge's public grader framework (68§5): calibration curves, missed-defect/false-alarm, challenge/regression/invariance sets, no-action control, shadow + prospective (70§6, 67).

## Competitive read
Competitors expose little AI detail; Sword is "AI-first" (profile pending). Our differentiation is **not "more AI"** — it's **safer, auditable, human-augmenting AI** with a published safety-eval methodology (67) and deterministic clinical escalation. Over-automating the human relationship would regress the #1 praise theme (84). **AI augments humans; it does not replace the care team.**

## Feasibility verdict (for GO/NO-GO)
**Technically feasible with current commercial LLMs + RAG + our 67 safety framework.** The patient-facing surface carries **residual hallucination/clinical-safety risk** that is *managed, not eliminated* → requires the 67 gate, human escalation, conservative scope, and clinical sign-off before any patient-facing deployment. The clinician-facing draft-only assistant is **lower-risk and should lead**. **Conditional feasibility: YES, gated by the safety suite + clinical governance.**

## Risks
R-AI1 patient-facing hallucination → RAG + scope + 67 + escalation; ship clinician-facing first. R-AI2 prompt-injection via RAG/content → 67 RAG-poisoning cases. R-AI3 over-automation erodes human-care praise moat → AI augments only. R-AI4 LLM vendor dependency/cost at 1M scale → multi-provider abstraction, caching, on-device where possible.
