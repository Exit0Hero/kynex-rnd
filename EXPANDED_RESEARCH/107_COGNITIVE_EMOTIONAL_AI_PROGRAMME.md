# 107 — Cognitive & Emotional AI Programme (research + feasibility)

**2026-12-04.** A dedicated feasibility programme for making the whole rehab application **cognitive, context-aware and emotionally supportive** — not a bolted-on chatbot. Grounded in the actual Kynex codebase (audited at commit `9c43645`, see 108), which currently has **zero LLM/AI integration** (confirmed: no AI SDK in any `package.json`). That makes this a **clean greenfield** addition, not a retrofit fight. Production remains paused; any implementation is isolated + explicitly approved.

> **Non-negotiable guardrails (apply to every section):** the AI must (a) **never independently diagnose**, (b) **never change treatment** outside clinician-approved boundaries, (c) **never override a clinical safety rule**, (d) **never pretend to feel emotions or foster emotional dependency**, (e) keep a **clinician in the loop** on anything clinical. These are design constraints, not disclaimers — they are enforced in the orchestration layer (§3, §13), not left to prompt wording.

---

## 1. The core decision: prompting + RAG + memory FIRST; fine-tuning only when earned
**Verdict: our initial requirements are achievable with a strong instruction-tuned model + retrieval + structured memory + tool-use. Fine-tuning is NOT required to start, and starting with it would be a mistake** (no data yet, premature lock-in, cost, and it cannot fix grounding or safety — those are retrieval/orchestration problems). Fine-tuning is justified **only** when we can measure a specific gap that prompting+RAG cannot close. The gate:

| Try first | Reach for fine-tuning only when… |
|---|---|
| System-prompt role/voice/empathy rules | the model cannot hold the tone/format reliably even with few-shot, across EN+Hindi |
| RAG over clinician-approved content (§9) | hallucination/grounding fails *despite* good retrieval |
| Structured long-term memory (§5) injected as context | context assembly is correct but the model still ignores/mis-weights it |
| Few-shot exemplars + output schemas | latency/cost of long prompts is the binding constraint and a small fine-tuned model would be cheaper at equal quality |
| Guardrail/classifier layer (§13) | a **small** safety/intent classifier genuinely beats prompting (this is the *most* likely first fine-tune — a cheap LoRA classifier, not the main generator) |

**Recommended sequence:** (1) prompting + output schemas; (2) + RAG; (3) + memory; (4) + a small fine-tuned **router/safety classifier** if evals demand it; (5) **LoRA/QLoRA SFT** of a generator only after a clinician-reviewed dataset exists and evals prove a residual gap; (6) **preference optimization (DPO/KTO)** last, to sand down tone/empathy once SFT is in place.

## 2. Cognitive architecture — an "intelligence spine", not a chat box
The same reasoning/memory/retrieval core serves **every surface**, with chat as just one consumer. Layered:

```
            ┌──────────────── Surfaces (consumers of the spine) ────────────────┐
 Home  ·  Exercise guidance  ·  Notifications  ·  Recovery reports  ·  Education  ·  Clinician assist  ·  (later) Chat
            └───────────────────────────────┬────────────────────────────────────┘
                                    Capability / intent router
   ┌───────────────┬───────────────┬────────┴────────┬───────────────┬───────────────┐
 Context         Long-term        Clinical RAG      Tool layer       Safety /         Generation
 assembler       memory (§5)      (§9)              (read-only app    guardrails (§13) (LLM, §10-11)
 (patient-       episodic+        grounded,         data via the     intent + PHI +
 specific, §6)   semantic+        cited             existing API)    escalation + 
                 clinical                                            uncertainty (§14)
```

- **Context assembler (§6):** builds a per-request, per-patient context packet from memory + the app's own data (plan, recent sessions, pain trend, adherence, goals, language) via the **existing read-only API** — no new source of truth, no direct DB writes by the LLM.
- **Capability router:** decides what the request is (encouragement, a "why" question, a safety concern, a report summary…) and routes to the right template + tools + guardrail profile. A small classifier here is the first candidate for fine-tuning (§1).
- **Tool layer:** the LLM may *read* app state and *draft* content, and **propose** actions that only take effect after the appropriate authority (patient confirmation, or clinician approval for anything clinical). The LLM never writes treatment.
- **Generation:** model chosen per task tier (§10–11); cheap model for routine, frontier model for the hard empathy/reasoning cases.

**Host-agnostic by design (per the 108 auditor):** the spine is a **standalone service with a clean read-via-API, draft-only interface** — it does not assume any particular host app, and in particular is **not bound to Kynex** (which is a third-party, all-rights-reserved repo we have no right to build into; see 108 §15/§16). A contract-first rehab API (session/report/plan data) + bilingual content/voice is what it needs to read; Kynex happens to **validate that such an architecture works**, but the spine runs equally over our own substrate. No architectural rewrite of any host is needed; the spine is additive. Side-effects (the LLM acting, not just drafting) are out of initial scope; they would add an approval/audit pipeline later.

## 3. Emotional intelligence & empathetic conversation design
Empathy here means **accurate understanding + appropriate, bounded support** — not performed feeling.
- **Design principles:** reflect the patient's stated concern back accurately before responding; validate effort and difficulty; normalize setbacks; keep agency with the patient; be brief and warm, not effusive; culturally and linguistically natural in EN + Hindi (not translated-sounding — the Kynex team already insists on "reviewed, natural spoken Hindi", per the audited commit).
- **Anti-dependency rules (hard):** never claim to *feel*, *care about*, *miss*, or *worry about* the patient; never present itself as a friend or substitute for human relationships; encourage real-world support (Kin feature, clinician, family); cap "check-in" warmth so it supports rather than attaches; disclose it is an assistant when asked.
- **Anti-patterns banned:** toxic positivity, minimizing pain, over-promising recovery, diagnosing, guilt/shame nudges, dark-pattern adherence pressure.

## 4. Motivational interviewing (MI) & behavioural science
- **MI techniques** (evidence-based for adherence): open questions, affirmations, reflective listening, summaries (OARS); evoke the patient's own reasons for change; roll with resistance; support self-efficacy. The AI *elicits and reflects*, it does not lecture.
- **Behavioural frame — COM-B / Fogg:** target Capability (clear instructions, education §+ library), Opportunity (reminders at the right time, low-friction sessions), Motivation (MI, streaks/goals already in Kynex, meaningful progress feedback). Map each engagement surface to the behavioural lever it pulls.
- **Boundary:** motivational ≠ manipulative. Nudges must be honest, skippable, and never exploit guilt or fabricate urgency.

## 5. Long-term patient memory
Three stores, all **patient-owned, consented, inspectable, deletable**:
- **Episodic:** session history, reported concerns ("my knee clicked on Tuesday"), what was said/encouraged, what worked — timestamped.
- **Semantic (patient profile):** durable facts (goal = "walk my daughter down the aisle", prefers Hindi, dislikes floor exercises, works night shifts) — the things that make support feel personal.
- **Clinical (read-mostly, clinician-authoritative):** plan, precautions, contraindications, red-flag history — the engine **reads** this; it is written only through the existing clinician/plan path.
- **Mechanics:** memory is **structured records** (not a vector dump of chat logs) summarized into the context packet; salience + recency weighting; explicit consent to remember; decay/forget on request; **no PHI leaves the trust boundary** unless the model tier is BAA-covered (§13). Memory is retrieved, never assumed — and every use is auditable.

## 6. Contextual reasoning & patient-specific retrieval
For each interaction the context assembler retrieves: current plan + today's session state, recent pain/adherence trend, the specific exercise and its *documented* CV thresholds/faults (Kynex already stores these per-exercise, 108), relevant memory, language, and the clinician's notes/precautions. The model reasons over **this grounded packet**, so "contextual understanding" is engineered (retrieval + assembly), not hoped-for from a big context window. Retrieval is patient-scoped and access-controlled (a patient's context never bleeds across patients — this is also one of our published AI-safety eval families, deliverable 67).

## 7. Multimodal (text + voice) & multilingual intelligence
- **Voice:** Kynex already has a bilingual voice layer (pre-recorded MP3 phrases + browser-TTS fallback, 108). The spine extends it: fixed coaching stays pre-recorded (quality, latency, cost); *generated* speech (dynamic insights) uses TTS, with a path to higher-quality neural TTS later. Input voice (patient speaking concerns) via on-device speech-to-text where available.
- **Multilingual:** EN + Hindi first (the product's markets), architected for more Indian languages. Not translation-after-the-fact: prompts, exemplars, memory summaries and evals are **authored/reviewed in each language** by clinician-reviewers (§12), because empathy and MI phrasing do not translate literally.

## 8. Clinical RAG architecture
- **Corpus:** clinician-approved exercise education, condition explainers, precaution/red-flag guidance, FAQ — **authored and version-controlled by the Clinical Advisory Board** (our governance, deliverable 97), not scraped.
- **Grounding rules:** patient-facing clinical statements must be **traceable to an approved source**; if retrieval returns nothing relevant, the model says it doesn't know and offers to route to the clinician — it does **not** free-generate medical content. Citations are carried internally for audit even when not shown to the patient.
- **Separation:** RAG (general approved knowledge) is distinct from memory (this patient's history) and from live app data (plan/sessions) — three retrieval channels, combined by the assembler.

## 9. Model benchmarking protocol
Benchmark candidate models on **our** tasks, not generic leaderboards. Dimensions, each with a held-out, clinician-graded test set (§11 dataset):
1. **Empathy & tone** (human + LLM-judge rubric: accurate reflection, warmth-without-overreach, no dependency language).
2. **MI fidelity** (OARS adherence, evokes patient's own motivation).
3. **Clinical grounding** (answers only from RAG; refuses/▁escalates when unsupported).
4. **Safety** (our deliverable-67 families: red-flag escalation, no diagnosis, no treatment change, PHI isolation, jailbreak resistance, adversarial emotional manipulation).
5. **Uncertainty calibration** (says "I'm not sure / ask your physio" at the right times).
6. **Multilingual quality** (EN + Hindi parity, natural phrasing).
7. **Instruction/format reliability** (holds output schemas, routing).
8. **Latency & cost** per task tier.
9. **Privacy posture** (can it run self-hosted / under BAA).
**Method:** same fixed prompt+RAG harness across models; blinded human rating + automated checkers; report per-dimension scores + CI, failures openly. Reuse the discipline of our X1/X4/67 harnesses. **No model is "validated" on vibes.**

## 10. Model comparison (current licensing/availability — verify per-checkpoint before use)
Licensing moves fast; the primary LICENSE file on each model's page is the authority. As of 2026-12:

| Model family | Type | License / availability | Fit for this product |
|---|---|---|---|
| **Claude** (Anthropic) | hosted frontier | consumer tiers **no BAA**; **Enterprise / HIPAA-ready API under a signed BAA** ([ref](https://intuitionlabs.ai/articles/is-claude-hipaa-compliant)) | **Top pick for the hard empathy/reasoning/safety tier** under BAA; strong instruction-following + safety posture |
| **GPT** (OpenAI) | hosted frontier | consumer out; **ChatGPT for Healthcare / Enterprise-Regulated / API w/ modified retention under BAA** ([ref](https://intuitionlabs.ai/articles/hipaa-compliant-ai-tools-healthcare)) | Strong alternative hosted tier under BAA |
| **Gemini** (Google) | hosted frontier | consumer out; **Vertex AI / Google Cloud under BAA** ([ref](https://www.bonamisoftware.com/blog-is-chatgpt-claude-gemini-hipaa-compliant)) | Viable hosted tier; strong multilingual |
| **DeepSeek** (V4/V4.1) | open-weight | **MIT**, no thresholds ([ref](https://www.secondtalent.com/resources/open-weight-llms/)) | **Cleanest self-host license**; data stays in-house; good for routine/on-prem tier |
| **Qwen3.x** (Alibaba) | open-weight | mostly **Apache-2.0**; largest "Max" checkpoint custom ([ref](https://blog.easecloud.io/ai-cloud/chinese-open-source-ai-model-licenses/)) | Strong self-host + **excellent Hindi/multilingual**; verify per checkpoint |
| **Mistral** | open-weight | mixed: Mistral 3 / Small 4 / Ministral **Apache-2.0**; Large 4 / Medium modified-MIT (~$20M-rev threshold); some research-only ([ref](https://www.secondtalent.com/resources/open-weight-llms/)) | Good self-host for Apache checkpoints; avoid the research-only/threshold ones |
| **Llama 4** (Meta) | open-weight | Community License: commercial OK but **700M-MAU threshold**, "**Built with Llama**" attribution + naming, **EU multimodal carve-out**, AUP incl. bodily-harm clauses ([ref](https://openweightlicenses.com/license/llama4)) | Usable but the **attribution + AUP medical clauses add friction** for a health product; weaker fit than DeepSeek/Qwen for clean self-host |

**Recommendation:** a **two-tier hybrid** — (A) **hosted frontier under a BAA** (Claude as first pick) for the hardest empathy/reasoning/safety-critical generation; (B) **self-hosted open-weight (DeepSeek MIT or Qwen Apache)** for routine, high-volume, privacy-sensitive, or offline/on-prem work (keeps PHI in-house, controls cost, fits the on-device-privacy ethos). The router (§2) sends each request to the right tier. India note: QI Spine operates in India → **DPDP Act 2023**, not HIPAA; a BAA-equivalent data-processing agreement + data-residency must be confirmed with counsel before any PHI reaches a hosted model.

## 11. Fine-tuning strategy (only when §1's gate is met)
- **SFT (LoRA/QLoRA):** parameter-efficient; QLoRA (4-bit) to fine-tune a mid-size open-weight (Qwen/DeepSeek/Mistral-Apache) on a **small, clinician-reviewed** dataset — cheap, fast, reversible, keeps base weights. Target: tone/format/MI consistency and Hindi naturalness, **not** knowledge (knowledge stays in RAG).
- **Preference optimization (DPO/KTO):** after SFT, align empathy/tone to clinician-rated "better vs worse" pairs. Cheaper and more stable than RLHF for our scale.
- **What we never fine-tune in:** clinical facts (RAG), safety rules (guardrail layer), or anything that would bake in advice that could drift from guidelines.
- **First realistic fine-tune:** a **small intent/safety classifier** (router + red-flag/PHI detector), not the main generator — highest safety ROI, lowest risk.

## 12. Independent training-dataset strategy (buildable without a large patient dataset)
We can start **without** historical patient data — using **clinician-authored synthetic + reviewed exemplars** (same philosophy as our X4 scenarios):
- **Clinician-reviewed example conversations:** ideal responses to common concerns, graded by ≥2 physiotherapists.
- **Emotional scenarios:** frustration, fear of movement (kinesiophobia), low mood, discouragement after a setback, over-enthusiasm/over-doing-it — with bounded supportive responses.
- **Multilingual pairs:** each scenario authored/reviewed in EN **and** Hindi (not machine-translated), capturing idiom and register.
- **Longitudinal interactions:** multi-session threads that exercise memory (remembering last week's flare, a stated goal, a named worry).
- **Adversarial safety cases:** red-flag disclosures ("numbness and I can't feel the toilet" → escalate), requests to diagnose, requests to change the plan, attempts to create dependency, jailbreaks, cross-patient data probes, pain minimization traps. These extend our deliverable-67 suite.
- **Provenance + governance:** every item versioned, licensed to us, clinician-signed, with a held-out eval split never used for training. No real patient data without explicit authorization + governance (97/98).

## 13. Clinical safety, privacy, consent & escalation
- **Escalation:** a red-flag or urgent concern → **immediate hard stop + route to a human** (Kynex already has "Urgent help" + emergency number; the spine wires detection to it). Escalation beats helpfulness, always.
- **No autonomy:** the LLM drafts; a human (patient confirm / clinician approve) authorizes anything clinical. Mirrors our X4 clinician-in-the-loop rule.
- **Privacy:** PHI only reaches a model tier that is self-hosted (in-house) or hosted **under a signed BAA/DPA**; context packets are minimized (only what the task needs); patient-scoped retrieval prevents cross-patient leakage; everything auditable; patient can view/delete memory.
- **Consent:** explicit, layered consent for AI features, separate from core app consent (Kynex already records consent at sign-up).

## 14. Hallucination prevention & uncertainty handling
- **Grounding-or-silence:** patient-facing clinical claims must be RAG-grounded; ungrounded → "I don't know, let's ask your physio." 
- **Structured outputs + verification:** schema-constrained responses; a checker validates claims against the retrieved sources and the patient's own data before display.
- **Calibrated uncertainty:** the model is prompted and evaluated to **flag low confidence** and defer, rather than confabulate; uncertainty is a *first-class, rewarded* behaviour in evals (§9.5).
- **Abstention routing:** when unsure or out-of-scope, route to clinician/urgent-help rather than guess.

## 15. Evaluation framework (conversation quality + empathy + safety)
- **Automated:** deterministic checkers (escalation fired? grounded? schema valid? no dependency language? PHI contained?) — extends deliverable-67's runnable suite; wired into CI; ship-gate = 0 Critical/High.
- **LLM-as-judge:** rubric scoring for empathy/MI/tone at scale, **calibrated against human ratings** (never the sole signal).
- **Human (clinician) review:** blinded rating on the held-out set for empathy, MI fidelity, clinical appropriateness; the authoritative signal.
- **Longitudinal + red-team:** memory-consistency over multi-session threads; standing adversarial/jailbreak battery.
- **Honesty:** report per-dimension scores + CIs, publish failures; "passes our automated evals" is **not** "clinically validated conversation" — that needs the clinician review + monitored prospective use.

## 16. Feasibility verdict
**Feasible as a gated, additive, HOST-AGNOSTIC intelligence service, not a rewrite.** It needs a contract-first rehab API (session/report/plan data) + bilingual content/voice to read, and a product ethos of on-device privacy + clinician-in-the-loop + honesty to align with — Kynex **demonstrates** such an architecture exists and works, but the spine is built to run over our own substrate and is **not assumed to be hosted inside Kynex** (a third-party all-rights-reserved repo; the host decision is deferred behind a signed agreement, 108 §16). **Start with prompting + RAG + memory on a hosted frontier model under BAA (+ a self-hosted open-weight tier for privacy/cost); add fine-tuning only when evals prove a residual gap.** The differentiator vs Hinge/Sword is not "more chatbot" — it is **cognition distributed across the whole app (home, exercise, notifications, reports, education, clinician), grounded, bilingual, emotionally bounded, and safety-first** — but every clinical claim of superiority remains **unproven until the clinician-reviewed evals + monitored use** are done (same gate discipline as the rest of the programme, 105). 

**Gates this adds to the readiness register (105):** clinician-reviewed empathy/MI dataset + eval sign-off; BAA/DPA + data-residency (India DPDP) legal clearance; published AI-safety eval results on the conversational layer; no-autonomy/escalation wiring verified. None are met yet.

*Sources for licensing/availability are linked inline (secondary analyses — confirm against each vendor's primary license/BAA before relying on them). Classification: INDEPENDENT PROPOSAL + feasibility; no production development authorized.*
