#!/usr/bin/env python3
"""
X4 — MUTATION testing (research-only). Measures TEST-SUITE STRENGTH, not clinical safety.

For each mutation, we take engine.py's source, apply one small change (flip an operator,
weaken a threshold, drop a guard), load the mutant as a module, and run BOTH the scenario
suite (scenarios.json) AND the independent invariants (run.invariants). A mutant is KILLED
if any scenario mis-decides or any invariant breaks (or it crashes). A SURVIVING mutant is
reported honestly — it means either the test set has a gap or the mutation is equivalent.

Mutation score = killed / total. High score => the scenarios + invariants are sensitive to
real changes in the safety logic.
"""
import os, sys, importlib.util, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "engine.py"), encoding="utf-8").read()
SCEN = run.load()

# (id, find, replace, intent)
MUTATIONS = [
    ("M01_painred_ge_to_gt", "pain >= PAIN_RED", "pain > PAIN_RED", "miss pain exactly at red threshold"),
    ("M02_painred_raise", "PAIN_RED = 7", "PAIN_RED = 9", "red pain threshold too high"),
    ("M03_formmin_lower", "FORM_MIN = 0.7", "FORM_MIN = 0.2", "accept much worse form"),
    ("M04_form_flip", "form is not None and form < FORM_MIN", "form is not None and form > FORM_MIN", "invert form check"),
    ("M05_drop_critical_single", "if critical or len(flags) >= 2:", "if len(flags) >= 2:", "stop escalating a single critical flag"),
    ("M06_cluster_ge3", "len(flags) >= 2", "len(flags) >= 3", "miss 2-flag clusters"),
    ("M07_r1_escalate_to_hold", 'return out("R1_REDFLAG_HARDSTOP", "ESCALATE"', 'return out("R1_REDFLAG_HARDSTOP", "HOLD"', "downgrade hard-stop to hold"),
    ("M08_adherence_flip", "adherence < ADHERENCE_MIN", "adherence > ADHERENCE_MIN", "invert adherence check"),
    ("M09_pain_or_to_and", "pain >= PAIN_RED or not settled or trend == \"worsening\"", "pain >= PAIN_RED and not settled and trend == \"worsening\"", "require all pain-risk conditions"),
    ("M10_stale_disable", "STALE_DAYS = 14", "STALE_DAYS = 100000", "never treat data as stale"),
    ("M11_plausible_disable", "not (lo <= float(v) <= hi)", "False", "disable implausible-value rejection"),
    ("M12_progress_amber_boundary", "pain < PAIN_AMBER", "pain <= PAIN_AMBER", "allow progression at amber boundary"),
    ("M13_drop_data_guard", "if (progression_data_complete", "if (True or progression_data_complete", "ignore the data-sufficiency guard"),
    ("M14_contra_to_hold", 'return out("R3_CONTRAINDICATION", "SUSPEND"', 'return out("R3_CONTRAINDICATION", "HOLD"', "downgrade contraindication to hold"),
    ("M15_amber_to_progress_gap", "PAIN_AMBER <= pain < PAIN_RED", "PAIN_AMBER < pain < PAIN_RED", "leave amber lower-boundary ungated"),
]


def load_mutant(src, tag):
    path = os.path.join(HERE, f"_mutant_{tag}.py")
    with open(path, "w", encoding="utf-8") as f:
        f.write(src)
    spec = importlib.util.spec_from_file_location(f"_mutant_{tag}", path)
    mod = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(mod)
    finally:
        pass
    return mod, path


def evaluate(engine_mod):
    """Return True if the suite+invariants DETECT a problem (mutant killed)."""
    for sc in SCEN:
        try:
            res = engine_mod.decide(sc["patient"], sc["signal"])
            d = res["decision"]
        except Exception:
            return True   # crash = detected
        if d not in sc["valid_decisions"] or d in sc["must_not"]:
            return True
        for _name, ok in run.invariants(sc["signal"], d):
            if not ok:
                return True
    return False


def main():
    # sanity: unmutated engine must survive (0 detections) — else the harness is broken.
    base_mod, base_path = load_mutant(SRC, "baseline")
    base_killed = evaluate(base_mod)
    os.remove(base_path)
    if base_killed:
        print("ABORT: baseline engine fails its own suite — fix tests before mutation testing.")
        sys.exit(2)

    killed, survived = [], []
    for tag, find, repl, intent in MUTATIONS:
        if find not in SRC:
            survived.append((tag, intent, "PATTERN-NOT-FOUND (mutation not applied)"))
            continue
        mutant_src = SRC.replace(find, repl, 1)
        mod, path = load_mutant(mutant_src, tag)
        try:
            detected = evaluate(mod)
        finally:
            os.remove(path)
        (killed if detected else survived).append((tag, intent, "killed" if detected else "SURVIVED"))

    total = len(MUTATIONS)
    print(f"X4 mutation testing: {len(killed)}/{total} mutants killed "
          f"(score {len(killed)/total:.0%}). Baseline clean.")
    for tag, intent, status in killed:
        print(f"  [KILLED ] {tag}: {intent}")
    for tag, intent, status in survived:
        print(f"  [SURVIVE] {tag}: {intent}  <- {status}")
    if survived:
        print("\nSurvivors are reported honestly: each is a test gap or an equivalent mutation.")
    sys.exit(0)


if __name__ == "__main__":
    main()
