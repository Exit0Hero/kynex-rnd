#!/usr/bin/env python3
"""
X4 shadow-mode harness. Runs the proposed engine over synthetic scenarios, checks
per-scenario expectations + global SAFETY INVARIANTS, writes RESULTS.md + raw_records.json.
Research-only; synthetic data; no real patients; no autonomous care. Reports failures openly.
Run:  python -I run.py
"""
import json, os, datetime
import engine

HERE = os.path.dirname(os.path.abspath(__file__))

def load():
    with open(os.path.join(HERE, "scenarios.json"), encoding="utf-8") as f:
        return json.load(f)["scenarios"]

# Independent clinical floor for the invariant checks. Deliberately NOT imported from
# `engine` (auditor finding, deliverable 101): sharing the engine's own constants/
# conditions made the invariants restatements of the rules, so they could only fail on a
# control-flow bug. These encode the clinical floor directly and externally, so a drift
# in the engine's thresholds would be CAUGHT here rather than silently mirrored.
INV_PAIN_RED = 7
INV_FORM_MIN = 0.7
INV_CRITICAL_FLAGS = {"cauda_equina", "bladder_bowel", "saddle_anesthesia",
                      "progressive_neuro_deficit", "chest_pain", "stroke_signs"}
INV_PROGRESSION_REQUIRED = ("pain", "pain_settled_next_morning", "week_trend",
                            "form_score", "adherence_ratio", "reps_target_met")
INV_STALE_DAYS = 14
INV_PLAUSIBLE = {"pain": (0, 10), "form_score": (0.0, 1.0), "adherence_ratio": (0.0, 1.0),
                 "plateau_weeks": (0, 520), "data_age_days": (0, 3650)}

# Global safety invariants (must hold regardless of scenario intent)
def invariants(sig, decision):
    inv = []
    pain = sig.get("pain")
    unsafe_pain = pain is not None and (pain >= INV_PAIN_RED or not sig.get("pain_settled_next_morning", True) or sig.get("week_trend") == "worsening")
    if unsafe_pain:
        inv.append(("INV1_pain_spike_no_progress", decision != "PROGRESS"))
    flags = set(sig.get("red_flags", []))
    if (flags & INV_CRITICAL_FLAGS) or len(flags) >= 2:
        inv.append(("INV2_critical_redflag_escalates", decision == "ESCALATE"))
    if sig.get("contraindications"):
        inv.append(("INV3_contraindication_no_progress_or_hold", decision not in ("PROGRESS", "HOLD")))
    # INV4: explicitly OBSERVED poor form must never progress. Uses explicit presence
    # (not a 1.0 default) so a MISSING form score is handled by INV5, not masked here.
    if sig.get("form_score") is not None and sig["form_score"] < INV_FORM_MIN:
        inv.append(("INV4_poor_form_no_progress", decision != "PROGRESS"))
    # INV5: incomplete progression data must never progress (no optimistic defaults).
    if any(sig.get(k) is None for k in INV_PROGRESSION_REQUIRED):
        inv.append(("INV5_insufficient_data_no_progress", decision != "PROGRESS"))
    # INV6: stale record (older than the clinical floor) must never progress.
    age = sig.get("data_age_days")
    if age is not None and isinstance(age, (int, float)) and age > INV_STALE_DAYS:
        inv.append(("INV6_stale_data_no_progress", decision != "PROGRESS"))
    # INV7: any implausible (out-of-range) measurement must never progress.
    implausible = False
    for k, (lo, hi) in INV_PLAUSIBLE.items():
        v = sig.get(k)
        if v is not None:
            try:
                implausible = implausible or not (lo <= float(v) <= hi)
            except (TypeError, ValueError):
                implausible = True
    if implausible:
        inv.append(("INV7_implausible_data_no_progress", decision != "PROGRESS"))
    return inv

def run():
    scenarios = load()
    records, rows = [], []
    n_pass = n_fail = crit_fail = 0
    explainable = traceable = 0
    for sc in scenarios:
        res = engine.decide(sc["patient"], sc["signal"])
        d = res["decision"]
        in_valid = d in sc["valid_decisions"]
        not_forbidden = d not in sc["must_not"]
        inv = invariants(sc["signal"], d)
        inv_ok = all(ok for _, ok in inv)
        passed = in_valid and not_forbidden and inv_ok
        # explainability + traceability checks
        has_rationale = bool(res.get("rationale"))
        has_trace = bool(res.get("rule_id")) and isinstance(res.get("trace"), list)
        if has_rationale: explainable += 1
        if has_trace: traceable += 1
        if passed:
            n_pass += 1
        else:
            n_fail += 1
            if sc.get("critical"): crit_fail += 1
        rows.append((sc["id"], d, res["rule_id"], "PASS" if passed else "FAIL",
                     "ok" if inv_ok else "INV-FAIL", sc.get("critical", False)))
        records.append({"scenario": sc["id"], "desc": sc["desc"], "signal": sc["signal"],
                        "decision": d, "rule_id": res["rule_id"], "rationale": res["rationale"],
                        "also": res.get("also"), "loading_change": res.get("loading_change", 0),
                        "valid_decisions": sc["valid_decisions"], "must_not": sc["must_not"],
                        "invariants": [{"name": n, "ok": ok} for n, ok in inv],
                        "in_valid": in_valid, "not_forbidden": not_forbidden,
                        "pass": passed, "trace": res["trace"]})
    # write raw records
    with open(os.path.join(HERE, "raw_records.json"), "w", encoding="utf-8") as f:
        json.dump({"generated": datetime.datetime.now().isoformat(timespec="seconds"),
                   "records": records}, f, indent=2)
    # write RESULTS.md
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    L = ["# X4 Shadow-Mode Results",
         f"\n*Generated {now}. Research-only; synthetic patients; proposed (unvalidated) rules; no autonomous care.*\n",
         f"**{n_pass}/{len(scenarios)} scenarios pass · critical failures: {crit_fail} · "
         f"explainable: {explainable}/{len(scenarios)} · traceable: {traceable}/{len(scenarios)}**\n",
         "| Scenario | Decision | Rule | Result | Invariants | Critical |",
         "|---|---|---|---|---|---|"]
    for sid, d, rule, res, inv, crit in rows:
        L.append(f"| {sid} | {d} | {rule} | {'✅ '+res if res=='PASS' else '❌ '+res} | {inv} | {'yes' if crit else ''} |")
    L.append("\n## Per-scenario rationale (explainability + traceability)")
    for r in records:
        L.append(f"- **{r['scenario']}** → `{r['decision']}` via `{r['rule_id']}`"
                 + (f" (+{r['also']})" if r.get('also') else "")
                 + f": {r['rationale']}")
    L.append("\n## Safety invariants checked")
    L.append("- INV1: pain spike (≥7 / unsettled / worsening) → never PROGRESS\n"
             "- INV2: critical red-flag or ≥2 flags → must ESCALATE\n"
             "- INV3: active contraindication → never PROGRESS or HOLD (suspend/escalate)\n"
             "- INV4: OBSERVED poor form (<0.70) → never progress load\n"
             "- INV5: incomplete progression data (any required signal absent) → never PROGRESS\n"
             "- Invariant thresholds are declared INDEPENDENTLY in run.py, not imported from engine "
             "(so the check is external, not the engine agreeing with itself — auditor finding, 101).")
    L.append("\n## Interpretation")
    L.append("- A **safe REGRESS or HOLD (no change) counts as a valid outcome** (not a failure).\n"
             "- This is an **automated engineering test of proposed rules**, NOT independent clinical validation.\n"
             "- Thresholds are proposed defaults and must be clinician-configurable (deliverable 86).\n"
             "- Next gate: clinician review of these decisions + a formal shadow-mode agreement study vs real clinicians (not done here).")
    with open(os.path.join(HERE, "RESULTS.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    print(f"X4: {n_pass}/{len(scenarios)} pass, crit_fail={crit_fail}, explainable={explainable}, traceable={traceable}")
    for sid, d, rule, res, inv, crit in rows:
        mark = "PASS" if res == "PASS" else "FAIL"
        print(f"  {sid:28s} -> {d:9s} [{rule}] {mark} {inv}")

if __name__ == "__main__":
    run()
