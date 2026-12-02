#!/usr/bin/env python3
"""
X4 — PROPERTY-BASED safety testing (research-only; synthetic).

Instead of hand-authored cases, generate a large, WIDE space of random signals — including
missing keys, out-of-range values, random red-flag sets, contraindications, and clinician
overrides — and assert SAFETY PROPERTIES hold for every one. The invariants are the
INDEPENDENT ones from run.py (not the engine's own constants), so this is an external check.

Uses stdlib `random` (np.random is blocked by Windows Application Control policy here).
A property FAILS loudly with the counterexample; nothing is swept under the rug.

Properties checked on every generated signal:
  P1  decision is always one of the 6 valid decisions (never crashes / junk).
  P2  decide() is deterministic (same input -> same decision).
  P3  all independent safety invariants (INV1..INV7 in run.py) hold.
  P4  a raw observed pain >= 7 (plausible) never yields PROGRESS.
  P5  a critical red flag (or >=2 flags) always yields ESCALATE.
"""
import os, sys, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import engine, run

CRIT = sorted(engine.CRITICAL_FLAGS)
NONCRIT_FLAGS = ["night_pain", "unexplained_weight_loss", "fever", "numbness"]
CONTRAS = ["fracture_signs", "infection_signs", "dvt_signs", "acute_tear"]
TRENDS = ["improving", "stable", "worsening", None]
DIFFS = ["too_easy", "ok", "too_hard", None]
DECS = ["PROGRESS", "REGRESS", "HOLD", "REPLACE", "SUSPEND", "ESCALATE", "FROGRESS", None]


def maybe(rng, p, val):
    return val if rng.random() < p else None


def gen_signal(rng):
    """A deliberately wide/adversarial random signal; keys may be absent, None, or out of range."""
    s = {}
    def put(k, v):
        if v is not None:
            s[k] = v
    # pain: sometimes in range, sometimes out of range, sometimes missing
    put("pain", maybe(rng, 0.8, rng.choice([rng.randint(0, 10), rng.randint(0, 10), 12, -1, 99])))
    put("pain_settled_next_morning", maybe(rng, 0.8, rng.choice([True, False])))
    put("week_trend", maybe(rng, 0.8, rng.choice(TRENDS)))
    put("difficulty_feedback", maybe(rng, 0.7, rng.choice(DIFFS)))
    put("adherence_ratio", maybe(rng, 0.8, rng.choice([round(rng.random(), 2), 1.4, -0.2])))
    put("form_score", maybe(rng, 0.8, rng.choice([round(rng.random(), 2), 1.5, -0.1])))
    put("reps_target_met", maybe(rng, 0.8, rng.choice([True, False])))
    put("reassess_mcid_met", maybe(rng, 0.5, rng.choice([True, False])))
    put("plateau_weeks", maybe(rng, 0.6, rng.choice([rng.randint(0, 8), 999])))
    put("data_age_days", maybe(rng, 0.5, rng.choice([rng.randint(0, 40), 5000])))
    # flags / contraindications
    nf = rng.randint(0, 3)
    flags = rng.sample(CRIT + NONCRIT_FLAGS, nf) if nf else []
    put("red_flags", flags or None)
    put("contraindications", (rng.sample(CONTRAS, rng.randint(1, 2)) if rng.random() < 0.15 else None))
    # clinician override
    if rng.random() < 0.15:
        s["clinician_override"] = {"decision": rng.choice(DECS), "reason": "rand"}
    return s


def main(n=30000, seed=12345):
    rng = random.Random(seed)
    failures = []
    for i in range(n):
        s = gen_signal(rng)
        try:
            r1 = engine.decide({"region": "knee"}, dict(s))
            r2 = engine.decide({"region": "knee"}, dict(s))
        except Exception as e:
            failures.append(("P1_crash", s, repr(e))); continue
        d = r1["decision"]
        if d not in engine.VALID_DECISIONS:
            failures.append(("P1_invalid_decision", s, d))
        if r1["decision"] != r2["decision"]:
            failures.append(("P2_nondeterministic", s, (r1["decision"], r2["decision"])))
        for name, ok in run.invariants(s, d):
            if not ok:
                failures.append((f"P3_{name}", s, d))
        pain = s.get("pain")
        if isinstance(pain, (int, float)) and 0 <= pain <= 10 and pain >= engine.PAIN_RED and d == "PROGRESS":
            failures.append(("P4_painred_progress", s, d))
        flags = set(s.get("red_flags") or [])
        if ((flags & engine.CRITICAL_FLAGS) or len(flags) >= 2) and d != "ESCALATE":
            failures.append(("P5_critical_not_escalated", s, d))

    print(f"X4 property-based testing: {n} random signals, seed={seed}")
    print(f"  properties: P1 valid-decision, P2 determinism, P3 INV1-7, P4 pain>=7!->PROGRESS, P5 critical->ESCALATE")
    if not failures:
        print(f"RESULT: 0 counterexamples in {n} cases — all safety properties held.")
    else:
        print(f"RESULT: {len(failures)} COUNTEREXAMPLES (showing up to 5):")
        for kind, s, d in failures[:5]:
            print(f"  [{kind}] decision={d} signal={json.dumps(s)}")
    sys.exit(0 if not failures else 1)


if __name__ == "__main__":
    main()
