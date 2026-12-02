# 15 — AI Assistant Spec (PROPOSED, Robin-equivalent)

Our independent care assistant. Evidence of Hinge's Robin: multi-agent GenAI (since 2023), proactive pain check-in, **escalate-to-PT**, thumbs up/down ([32],[03]). Ours is independently designed with strict clinical guardrails. PROPOSED; safety-gated ([37],[23]).

## Purpose & boundaries
- **Wellness/education + navigation assistant**, NOT a diagnostician. Answers program/exercise/app questions, explains exercises, helps log symptoms, routes to humans.
- **Hard boundary:** no diagnosis, no treatment changes, no medication advice. Clinical questions → **escalate to human care team**.

## Architecture
```
Assistant service
├─ Retrieval over OUR approved content (exercise/program/educational) — grounded answers
├─ Tools: log pain, open exercise, book appointment, escalate-to-clinician, FAQ
├─ Guardrails: scope classifier -> {answerable | escalate | refuse}; safety filters; PII redaction
├─ Model: LLM (provider TBD) with system constraints; deterministic refusals for red-flags
└─ Audit: every turn logged (assistant_turns, 20), human-reviewable
```

## Safety mechanisms
- **Scope gate:** out-of-scope/clinical → escalate or refuse with a safe message.
- **Red-flag detection:** pain flare / warning signs → escalate + surface care-team + emergency guidance.
- **Grounding:** answers cite our approved content; **no ungrounded medical claims**; refuse if unsupported.
- **Hallucination controls:** retrieval-grounded, confidence thresholds, "I can't advise on that — let me connect you to your care team."
- **Human-in-the-loop:** escalation path to real clinician; assistant never closes clinical loops.
- **Evaluation:** offline eval suite (accuracy, refusal correctness, escalation recall, safety) — like Hinge's "evaluating the evaluators" theme; versioned prompts; regression tests.
- **Privacy:** PII redaction in logs; consent for AI processing; data residency ([22]).
- **Multilingual:** optional; clinical content only in clinician-approved translations.

## Content governance
Assistant knowledge = clinician-approved content only ([37]); changes versioned/audited ([58]). No training on member data without consent/licensing.

## Acceptance ([34])
Refuses diagnosis; escalates red-flags (high recall); grounded answers; audit log complete; eval suite passes. Safety review before any production use.
