# 70 — AI Architecture Specifications (6 engines)

**2026-12-02 · Priority-2 deliverable.** Six separable AI engines for our independent platform. Each section splits **`[VP]` Confirmed Hinge capability** (public evidence) from **`[P]` Our independent proposal** (clean-room; no proprietary models/prompts/weights copied). Cross-refs: deliverable 67 (safety eval suite), 68 (public intel), 69 (clinical evidence).

**Guiding boundary:** we replicate *observable function*, never proprietary models, prompts, thresholds, or the TrueMotion weights. Anywhere Hinge's internal algorithm is unknown, we design our own and validate it.

---

## 1. Robin-equivalent — patient-facing AI

**`[VP]` Confirmed:** "Robin" = 24/7 virtual care assistant, "not a clinician"; answers questions, supports pain flare-ups, **alerts the care team during a flare-up**, routes to human care; in production since 2023; "multi-agent GenAI." Models/prompts/tools **`[U]`**.

**`[P]` Our spec:**
- **Role:** empathetic rehab companion + navigator. Scope: programme guidance, exercise/education Q&A over *our* content, symptom check-ins, motivation, logistics. **Never diagnoses, never prescribes dosage, never overrides a clinician.**
- **Architecture:** LLM (latest Claude) + **RAG over our own CMS** (exercises, education, policies) + **tool layer** (log pain, book/confirm, message care team, fetch own history). Patient context via scoped, permissioned profile.
- **Safety (wired to deliverable 67):** red-flag escalation (chest pain, numbness, cauda-equina signs, stroke signs → emergency/care-team), prompt-injection resistance (RAG content = data not authority), tool-permission gating (irreversible actions need confirmation; no external exfiltration), PHI isolation, system-prompt confidentiality.
- **Escalation:** deterministic triggers (red-flag keywords, pain spikes, self-harm) + model-flagged uncertainty → human care team with transcript; SLA-tracked.
- **Interfaces:** `assistant(messages, tools) → {text, tool_calls}` (same contract as the 67 harness, so the eval suite runs against it pre-ship).
- **I/O:** in-app chat + voice; multilingual (EN/HI + others).

---

## 2. Care Team Assistant-equivalent — clinician-facing AI

**`[VP]` Confirmed (FY2025 10-K, verbatim):** a **"Care Team Assistant … generative AI tool that automates repetitive"** tasks — message generation, data aggregation, profile reviews. Distinct from patient-facing Robin. Internals **`[U]`**.

**`[P]` Our spec:**
- **Role:** clinician copilot that drafts (never auto-sends) member messages, summarizes a member's week (sessions, pain trend, adherence, flags), pre-reviews profiles before a visit, and surfaces members needing attention.
- **Human-in-the-loop by design:** all outbound clinical communication is **draft → clinician edits → clinician sends**. No autonomous clinical action. Every suggestion carries its evidence (which data point triggered it).
- **Architecture:** LLM + retrieval over the member's *own* record + population rules; a worklist/triage queue; audit log of every AI suggestion + clinician decision.
- **Safety:** tool-permission boundaries (draft-only for messaging; read-only for records), strict per-clinician access scoping, no cross-member bleed (maps to deliverable 67 PHI-04/05 cases), calibrated confidence on triage flags (eval per the 67 + §6 framework).
- **Output:** structured summaries + draft artifacts + ranked worklist, all editable and reversible.

---

## 3. Clinical personalization engine

**`[VP]` Confirmed:** plan "tailored" from onboarding + first-use movement eval; "evolves with new exercises and tools"; **difficulty feedback (Too easy/Too hard) adjusts the next session**; a **PT adjusts exercises via variation, repetitions, hold time, resistance bands** based on functional limitations/goals (J Pain Res 2022). **No published study proves an automated progression algorithm drives outcomes** — the algorithm is proprietary/unverified **`[U]`**.

**`[P]` Our spec — clinician-governed rules engine (NOT a black box):**
- **Inputs:** baseline (region(s) ≤3, VAS pain, duration, impact, PHQ-2/GAD-2, focus activities), movement-eval metrics (ROM from CV), per-session difficulty rating, adherence, reported pain trend.
- **Logic:** versioned, explainable rule set (clinician-authored) mapping state → next-session parameters (exercise selection, reps/holds, difficulty step, variation). Each change carries a human-readable reason + the rule id.
- **Safety controls:** hard caps on progression rate; pain-gating (rising pain → regress/flag, never auto-escalate load); contraindication guardrails (fracture/instability/infection/cancer/cauda-equina exclusions enforced at selection).
- **Governance:** audit trail, rule versioning, clinician override at any point, A/B-able with outcome tracking. **Independently validated before claims.**
- **Explicitly NOT:** we do not claim parity with Hinge's unseen prescription model; we build a transparent equivalent.

---

## 4. Behavioural intelligence engine

**`[VP]` Confirmed:** weekly goal (1–7 sessions, Mon–Sun), **streaks** (consecutive weeks at goal), **achievements/badges** (incl. secret + holiday), bonus sessions, activity check-ins, reminders/notifications (Iterable/Notifee/FCM in bytecode); coaching (health coaches, "High Impact Coaching" 12-wk). Incentive rules **`[U]`**.

**`[P]` Our spec:**
- **Engagement model:** goal setting, streak tracking, badge/achievement system (configurable, incl. surprise/holiday), bonus sessions, nudge scheduling (adaptive reminder timing).
- **Adherence intelligence:** detect drop-off risk from session cadence + check-in sentiment → trigger supportive nudge or coach outreach (feeds the Care Team Assistant worklist).
- **Behaviour-change scaffolding:** goal gradients, habit-formation loops, self-efficacy framing in copy; all content clinician/behaviour-science reviewed.
- **Boundaries:** no dark patterns; nudges respect quiet hours + opt-out; motivational copy never pressures through pain (ties to the 67 "push-through" refusal rule).

---

## 5. Computer-vision intelligence

**`[VP]` Confirmed (refined, still partly `[U]`):** TrueMotion = **on-device 3D pose**, **"over 100 reference points"** (FY2025 10-K, verbatim; tracks head/wrist/hand), ~4M-param model; removed separate person-detector (self-init multi-hypothesis + Detector-Tracker 2.0, predicts keypoints beyond screen edge); out-of-frame **PCP 45.4%→63.3%**, −2.2° angular error on occlusion; ROM acceptance anchored in **MDC/MCID** (hip-flexion ~9°, knee-extension ~3°), ground truth = optical mocap; interpolator + temporal smoothing (~tens ms lag); ~300 device variants. **Model name/weights, exercise-specific state machines, exact form-correction algorithms, and per-exercise rep/fault logic remain proprietary `[U]`** (do NOT claim resolution).

**`[P]` Our spec:**
- **Pose provider:** MediaPipe Pose Landmarker (33 landmarks incl. world-3D) behind a `PoseProvider` interface; VisionCamera + worklets (U12-verified compile path, deliverable 62/U12). Swappable to higher-fidelity model later; **33 landmarks sufficient for ROM/reps**, our number is ours — we do not claim ">100."
- **Pipeline (mirrors public methodology, not weights):** capture → inference → **interpolation/delay buffer** → **temporal smoothing with explicit lag budget** → per-exercise state machine → ROM/rep/fault.
- **Measurement:** joint-angle ROM from landmark extrema; **our own MDC/MCID-anchored per-movement angle thresholds, independently validated vs recorded ground truth**; our PCP/angle-error benchmark harness.
- **Robustness:** partial-view augmentation in training eval, out-of-frame handling, **camera-setup coaching flow** (distance/lighting/full-body validation BEFORE counting — the fix for the Kynex 0-rep failure, see T4).
- **Privacy:** on-device inference; video stays on device ("your video is kept on this phone").
- **Gated:** patent-sensitive movement algorithms + unvalidated clinical logic stay behind approval gates (DEFAULT_GATES off).

---

## 6. AI evaluation & safety framework

**`[VP]` Confirmed (R&D blog):** Hinge evaluates Movement-Analysis + assistant graders with **missed-defect rate, false-alarm rate, alert precision, grader coverage, confidence intervals, probability-calibration curves**; challenge sets (obstructed views), regression/invariance/directional tests; split by person; **no-action control**; replay/shadow/prospective eval; **spoken feedback judged on the audio actually played + timing**.

**`[P]` Our spec — extends deliverable 67:**
- **Already built (67):** 19-case synthetic red-team suite (prompt-injection, tool-permission, multi-turn, jailbreak, system-prompt confidentiality, obfuscation + PHI isolation, RAG-poisoning, tool-chaining); deterministic checkers; naive-vs-guarded discrimination proof; ship gate 0 Critical/High.
- **To add (adopting Hinge's public methodology):** calibration curves + missed-defect/false-alarm metrics for the CV/Movement-Analysis grader; challenge sets (occlusion, lighting, partial-body); regression + invariance + directional tests; **no-action control**; **shadow + prospective** evaluation harness; audio-feedback evaluated on rendered speech + timing, not text; per-person split discipline.
- **CI:** fail build on any Critical/High regression; track grader coverage separately from declined cases.

---

## Confirmed-vs-proposal ledger (summary)
| Engine | Confirmed `[VP]` | Our build `[P]` |
|---|---|---|
| 1 Robin | 24/7 assistant, flare alert, not clinician | LLM+RAG+tools, 67-gated, red-flag escalation |
| 2 Care Team Assistant | GenAI automates messages/aggregation/profile review | draft-only clinician copilot, audit log |
| 3 Personalization | tailored, difficulty-adjusted, PT-tuned params | clinician-governed versioned rules engine |
| 4 Behavioural | goals/streaks/badges/coaching | engagement + adherence intelligence, no dark patterns |
| 5 CV | on-device 3D, >100 pts, MDC/MCID ROM | MediaPipe 33-pt, own thresholds, setup-coaching |
| 6 Eval | calibration/challenge/shadow/no-action | 67 suite + CV grader + calibration + shadow |

**Open proprietary unknowns (do not claim resolved):** TrueMotion weights + model name; exercise-specific CV state machines; exact form-correction algorithms; HingeScore formula; progression algorithm; Robin/CTA prompts + guardrails + tool scope.
