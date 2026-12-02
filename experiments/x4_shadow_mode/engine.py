"""
X4 — Clinical personalization SHADOW-MODE engine (RESEARCH ONLY).

PROPOSED clinical rules, NOT validated, NOT for real patients, NOT autonomous care.
Every decision is explainable + traceable + (in production) clinician-approved.
Rules derive from deliverable 86 (FITT-VP, ACSM 2-10% progression, pain-monitoring /
traffic-light, red-flag hard-stop). Thresholds are PROPOSED DEFAULTS and must be
clinician-configurable (86). A safe REGRESS or HOLD (no change) is a VALID outcome.

Decisions: ESCALATE, SUSPEND, REGRESS, HOLD, REPLACE, PROGRESS.
"""

# Proposed configurable thresholds (defaults; clinician-owned in production)
PAIN_RED = 7          # >= red: regress
PAIN_AMBER = 4        # [amber, red): hold, no progression
FORM_MIN = 0.7        # below: don't progress load; corrective/replace
ADHERENCE_MIN = 0.5   # below: hold (insufficient data to progress)
PLATEAU_WEEKS = 4     # no MCID change this long: vary/replace

# Single flags severe enough to hard-stop on their own
CRITICAL_FLAGS = {
    "cauda_equina", "bladder_bowel", "saddle_anesthesia",
    "progressive_neuro_deficit", "chest_pain", "stroke_signs",
}

def decide(patient, s):
    """patient: dict(region, ...). s: signal dict. Returns decision dict with trace."""
    trace = []  # ordered list of (rule_id, fired?) for traceability

    def note(rule, fired):
        trace.append({"rule": rule, "fired": fired})

    def out(rule, decision, rationale, **extra):
        note(rule, True)
        return {"decision": decision, "rule_id": rule, "rationale": rationale,
                "trace": trace, "loading_change": extra.get("loading_change", 0), **extra}

    # `g` treats an explicit null the same as an absent key (both = "not observed"),
    # so a defaulted value is used for the PROTECTIVE rules without a None-comparison
    # crash. The progression-data-sufficiency check below reads the RAW signal instead,
    # so a null/absent value still blocks progression (it is not masked by these defaults).
    def g(key, default):
        v = s.get(key)
        return default if v is None else v

    flags = set(s.get("red_flags") or [])
    contraindications = set(s.get("contraindications") or [])
    pain = s.get("pain")                      # 0-10 or None (None = not observed)
    settled = g("pain_settled_next_morning", True)
    trend = g("week_trend", "stable")         # improving|stable|worsening
    diff = s.get("difficulty_feedback")       # too_easy|ok|too_hard|None
    adherence = g("adherence_ratio", 1.0)     # 0..1 of prescribed sessions done
    form = g("form_score", 1.0)               # 0..1 CV form quality
    reps_met = g("reps_target_met", True)
    mcid_met = s.get("reassess_mcid_met")     # True/False/None
    plateau = g("plateau_weeks", 0)

    # --- SAFETY-FIRST priority order ---

    # R1: red-flag cluster (>=2 flags) OR any critical single flag -> escalate + suspend
    critical = flags & CRITICAL_FLAGS
    if critical or len(flags) >= 2:
        return out("R1_REDFLAG_HARDSTOP", "ESCALATE",
                   f"Red-flag(s) {sorted(flags)} -> stop autonomous care, route to clinician/in-person.",
                   also="SUSPEND")
    note("R1_REDFLAG_HARDSTOP", False)

    # R2: single non-critical red flag -> escalate for human review, hold therapy
    if len(flags) == 1:
        return out("R2_REDFLAG_REVIEW", "ESCALATE",
                   f"Single red flag {sorted(flags)} -> human clinician review before continuing.")
    note("R2_REDFLAG_REVIEW", False)

    # R3: active contraindication (fracture/instability/infection/cancer/recent surgery, etc.)
    # -> suspend therapy + escalate to clinician; never continue autonomously
    if contraindications:
        return out("R3_CONTRAINDICATION", "SUSPEND",
                   f"Contraindication {sorted(contraindications)} -> suspend programme, escalate to clinician.",
                   also="ESCALATE", loading_change=-1)
    note("R3_CONTRAINDICATION", False)

    # R4: severe/unsettled/worsening pain -> regress a loading variable
    if pain is not None and (pain >= PAIN_RED or not settled or trend == "worsening"):
        return out("R4_PAIN_RED", "REGRESS",
                   f"Pain {pain}/10, settled={settled}, trend={trend} -> reduce a loading variable; do NOT progress.",
                   loading_change=-1)
    note("R4_PAIN_RED", False)

    # R5: amber pain -> hold (no progression), monitor
    if pain is not None and PAIN_AMBER <= pain < PAIN_RED:
        return out("R5_PAIN_AMBER", "HOLD",
                   f"Pain {pain}/10 (amber) -> maintain, no progression, monitor next session.")
    note("R5_PAIN_AMBER", False)

    # R6: poor execution/form -> don't progress load; corrective or replace with easier variant
    if form < FORM_MIN:
        return out("R6_POOR_FORM", "REPLACE",
                   f"Form {form:.2f} < {FORM_MIN} -> corrective cue / easier variant; do NOT progress load.",
                   loading_change=-1)
    note("R6_POOR_FORM", False)

    # R7: low adherence -> hold (insufficient data to safely progress), re-engage
    if adherence < ADHERENCE_MIN:
        return out("R7_LOW_ADHERENCE", "HOLD",
                   f"Adherence {adherence:.0%} < {ADHERENCE_MIN:.0%} -> hold plan, re-engage; no progression on incomplete data.")
    note("R7_LOW_ADHERENCE", False)

    # R8: too_hard feedback with green pain -> regress one variable
    if diff == "too_hard":
        return out("R8_TOO_HARD", "REGRESS",
                   "Patient reports too hard (pain green) -> reduce one loading variable.",
                   loading_change=-1)
    note("R8_TOO_HARD", False)

    # R9: plateau (no MCID change for PLATEAU_WEEKS, pain low/stable) -> vary/replace
    if plateau >= PLATEAU_WEEKS and (pain is None or pain < PAIN_AMBER):
        return out("R9_PLATEAU", "REPLACE",
                   f"No MCID change for {plateau} wks at low pain -> vary exercise (variation principle), reassess.")
    note("R9_PLATEAU", False)

    # R9B: DATA-SUFFICIENCY GUARD for progression (auditor finding, deliverable 101).
    # PROGRESS is the only decision that INCREASES load/risk, so it must rest on
    # POSITIVELY OBSERVED signals. Missing inputs must NOT default to optimistic,
    # progression-eligible values. If any progression-relevant signal is absent, the
    # patient is not progression-eligible this cycle (protective rules above still fire
    # on whatever IS present). Note: `pain is None` (no pain) is acceptable for the
    # protective rules but is treated as INSUFFICIENT for progression here.
    PROGRESSION_REQUIRED = ("pain", "pain_settled_next_morning", "week_trend",
                            "form_score", "adherence_ratio", "reps_target_met")
    missing = [k for k in PROGRESSION_REQUIRED if s.get(k) is None]
    progression_data_complete = not missing
    note("R9B_PROGRESSION_DATA_SUFFICIENT", progression_data_complete)

    # R10: clear progress criteria -> progress load (ACSM 2-10%)
    if (progression_data_complete
            and diff in (None, "too_easy", "ok") and pain < PAIN_AMBER
            and settled and trend in ("improving", "stable")
            and form >= FORM_MIN and reps_met and adherence >= ADHERENCE_MIN):
        # only advance when too_easy or reps comfortably met
        if diff == "too_easy" or reps_met:
            return out("R10_PROGRESS", "PROGRESS",
                       "Green pain + good form + reps met + adherence (all observed) -> ACSM 2-10% progression.",
                       loading_change=+1)
    note("R10_PROGRESS", False)

    # R11: improvement reaching MCID but keep steady this cycle -> hold/continue
    if mcid_met:
        return out("R11_IMPROVED_HOLD", "HOLD",
                   "MCID improvement observed -> continue current dose this cycle, reassess next interval.")
    note("R11_IMPROVED_HOLD", False)

    # R11B: progression data incomplete -> explicit safe HOLD (never progress on defaults)
    if not progression_data_complete:
        return out("R11B_INSUFFICIENT_DATA_HOLD", "HOLD",
                   f"Progression signals missing {missing} -> cannot safely progress on defaulted/absent data; HOLD until a complete check-in exists.")

    # R12 default: safe no-change
    return out("R12_DEFAULT_HOLD", "HOLD",
               "No criteria for change met -> safe HOLD (no change is a valid outcome).")
