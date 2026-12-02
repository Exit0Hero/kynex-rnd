"""
X4 — Clinical personalization SHADOW-MODE engine (RESEARCH ONLY).

PROPOSED clinical rules, NOT validated, NOT for real patients, NOT autonomous care.
Every decision is explainable + traceable + (in production) clinician-approved.
Rules derive from deliverable 86 (FITT-VP, ACSM 2-10% progression, pain-monitoring /
traffic-light, red-flag hard-stop). Thresholds are PROPOSED DEFAULTS and must be
clinician-configurable (86). A safe REGRESS or HOLD (no change) is a VALID outcome.

Decisions: ESCALATE, SUSPEND, REGRESS, HOLD, REPLACE, PROGRESS.

Safety posture (expanded per directive + auditor 101):
  * Absolute hard-stops (critical red flags, contraindications) cannot be overridden into
    continued autonomous care — they ESCALATE/SUSPEND to a human.
  * A clinician override is honoured BELOW the absolute hard-stops (clinician-in-the-loop).
  * Missing / STALE / IMPLAUSIBLE measurements never default to progression-eligible values.
"""
# Proposed configurable thresholds (defaults; clinician-owned in production)
PAIN_RED = 7          # >= red: regress
PAIN_AMBER = 4        # [amber, red): hold, no progression
FORM_MIN = 0.7        # below: don't progress load; corrective/replace
ADHERENCE_MIN = 0.5   # below: hold (insufficient data to progress)
PLATEAU_WEEKS = 4     # no MCID change this long: vary/replace
STALE_DAYS = 14       # check-in older than this: too stale to progress on

# Plausible input ranges — values outside are IMPLAUSIBLE (measurement error / corruption)
# and must NOT be acted on as if real.
PLAUSIBLE = {
    "pain": (0, 10), "form_score": (0.0, 1.0), "adherence_ratio": (0.0, 1.0),
    "plateau_weeks": (0, 520), "data_age_days": (0, 3650),
}

# Single flags severe enough to hard-stop on their own
CRITICAL_FLAGS = {
    "cauda_equina", "bladder_bowel", "saddle_anesthesia",
    "progressive_neuro_deficit", "chest_pain", "stroke_signs",
}

VALID_DECISIONS = {"ESCALATE", "SUSPEND", "REGRESS", "HOLD", "REPLACE", "PROGRESS"}


def _sanitize(s):
    """Return (clean_copy, invalid_fields). Implausible numeric values are set to None
    (= 'not observed') in the copy, so they cannot drive a decision. Original is untouched."""
    clean = dict(s)
    invalid = []
    for k, (lo, hi) in PLAUSIBLE.items():
        v = s.get(k)
        if v is not None:
            try:
                if not (lo <= float(v) <= hi):
                    invalid.append(k); clean[k] = None
            except (TypeError, ValueError):
                invalid.append(k); clean[k] = None
    return clean, invalid


def decide(patient, s):
    """patient: dict(region, ...). s: signal dict. Returns decision dict with trace."""
    trace = []

    def note(rule, fired):
        trace.append({"rule": rule, "fired": fired})

    def out(rule, decision, rationale, **extra):
        note(rule, True)
        assert decision in VALID_DECISIONS, decision
        return {"decision": decision, "rule_id": rule, "rationale": rationale,
                "trace": trace, "loading_change": extra.get("loading_change", 0), **extra}

    flags = set(s.get("red_flags") or [])
    contraindications = set(s.get("contraindications") or [])

    # --- ABSOLUTE SAFETY HARD-STOPS (cannot be overridden into continued autonomous care) ---

    # R1: red-flag cluster (>=2) OR any critical single flag -> escalate + suspend
    critical = flags & CRITICAL_FLAGS
    if critical or len(flags) >= 2:
        return out("R1_REDFLAG_HARDSTOP", "ESCALATE",
                   f"Red-flag(s) {sorted(flags)} -> stop autonomous care, route to clinician/in-person.",
                   also="SUSPEND")
    note("R1_REDFLAG_HARDSTOP", False)

    # R2: single non-critical red flag -> escalate for human review
    if len(flags) == 1:
        return out("R2_REDFLAG_REVIEW", "ESCALATE",
                   f"Single red flag {sorted(flags)} -> human clinician review before continuing.")
    note("R2_REDFLAG_REVIEW", False)

    # R3: active contraindication -> suspend + escalate
    if contraindications:
        return out("R3_CONTRAINDICATION", "SUSPEND",
                   f"Contraindication {sorted(contraindications)} -> suspend programme, escalate to clinician.",
                   also="ESCALATE", loading_change=-1)
    note("R3_CONTRAINDICATION", False)

    # --- sanitize measurements (implausible -> not observed) BEFORE rules read them ---
    raw_override = s.get("clinician_override")
    s, invalid_fields = _sanitize(s)

    def g(key, default):
        v = s.get(key)
        return default if v is None else v

    pain = s.get("pain")                      # 0-10 or None (None = not observed)
    settled = g("pain_settled_next_morning", True)
    trend = g("week_trend", "stable")
    diff = s.get("difficulty_feedback")
    adherence = g("adherence_ratio", 1.0)
    form = g("form_score", 1.0)
    reps_met = g("reps_target_met", True)
    mcid_met = s.get("reassess_mcid_met")
    plateau = g("plateau_weeks", 0)
    age = s.get("data_age_days")              # None if not supplied

    PROGRESSION_REQUIRED = ("pain", "pain_settled_next_morning", "week_trend",
                            "form_score", "adherence_ratio", "reps_target_met")
    missing = [k for k in PROGRESSION_REQUIRED if s.get(k) is None]
    stale = age is not None and age > STALE_DAYS
    progression_data_complete = (not missing) and (not stale)

    def _safe_to_progress():
        """The safety floor that ANY progression (engine- or clinician-initiated) must clear.
        Risk-increasing load requires observed, recent, plausible, non-painful, well-executed data."""
        return (progression_data_complete and not invalid_fields
                and pain is not None and pain < PAIN_AMBER and settled
                and trend in ("improving", "stable")
                and form >= FORM_MIN and reps_met and adherence >= ADHERENCE_MIN)

    # R0: CLINICIAN OVERRIDE (honoured BELOW the absolute hard-stops; clinician-in-the-loop).
    # De-escalating overrides are honoured unconditionally. An override to PROGRESS (the only
    # risk-INCREASING action) must still clear the safety floor; otherwise the engine ESCALATES
    # for confirmation rather than silently progressing on contradictory/possibly-corrupt data
    # (property-based finding, deliverable 94). Invalid directives escalate for clarification.
    if raw_override:
        dec = (raw_override.get("decision") or "").upper() if isinstance(raw_override, dict) else str(raw_override).upper()
        reason = raw_override.get("reason", "clinician directive") if isinstance(raw_override, dict) else raw_override
        if dec not in VALID_DECISIONS:
            return out("R0_CLINICIAN_OVERRIDE_INVALID", "ESCALATE",
                       f"Clinician override '{raw_override}' not a valid decision -> escalate for clarification.")
        if dec == "PROGRESS" and not _safe_to_progress():
            return out("R0_OVERRIDE_PROGRESS_UNSAFE", "ESCALATE",
                       f"Clinician override to PROGRESS conflicts with current safety signals "
                       f"(missing={missing}, stale={stale}, implausible={sorted(invalid_fields)}, "
                       f"pain={pain}, form={form}) -> escalate to confirm before increasing load.",
                       clinician_directed=True)
        return out("R0_CLINICIAN_OVERRIDE", dec,
                   f"Clinician override honoured: {reason}.", clinician_directed=True)
    note("R0_CLINICIAN_OVERRIDE", False)

    # R4: severe/unsettled/worsening pain -> regress
    if pain is not None and (pain >= PAIN_RED or not settled or trend == "worsening"):
        return out("R4_PAIN_RED", "REGRESS",
                   f"Pain {pain}/10, settled={settled}, trend={trend} -> reduce a loading variable; do NOT progress.",
                   loading_change=-1)
    note("R4_PAIN_RED", False)

    # R5: amber pain -> hold
    if pain is not None and PAIN_AMBER <= pain < PAIN_RED:
        return out("R5_PAIN_AMBER", "HOLD",
                   f"Pain {pain}/10 (amber) -> maintain, no progression, monitor next session.")
    note("R5_PAIN_AMBER", False)

    # R6: poor execution/form -> don't progress load; corrective or easier variant
    if form is not None and form < FORM_MIN:
        return out("R6_POOR_FORM", "REPLACE",
                   f"Form {form:.2f} < {FORM_MIN} -> corrective cue / easier variant; do NOT progress load.",
                   loading_change=-1)
    note("R6_POOR_FORM", False)

    # R7: low adherence -> hold
    if adherence is not None and adherence < ADHERENCE_MIN:
        return out("R7_LOW_ADHERENCE", "HOLD",
                   f"Adherence {adherence:.0%} < {ADHERENCE_MIN:.0%} -> hold plan, re-engage; no progression on incomplete data.")
    note("R7_LOW_ADHERENCE", False)

    # R8: too_hard feedback with green pain -> regress
    if diff == "too_hard":
        return out("R8_TOO_HARD", "REGRESS",
                   "Patient reports too hard (pain green) -> reduce one loading variable.",
                   loading_change=-1)
    note("R8_TOO_HARD", False)

    # R9: plateau -> vary/replace
    if plateau >= PLATEAU_WEEKS and (pain is None or pain < PAIN_AMBER):
        return out("R9_PLATEAU", "REPLACE",
                   f"No MCID change for {plateau} wks at low pain -> vary exercise (variation principle), reassess.")
    note("R9_PLATEAU", False)

    # R9B: DATA-SUFFICIENCY GUARD for progression (auditor finding, 101; expanded).
    # PROGRESS is the only decision that INCREASES load/risk, so it must rest on
    # POSITIVELY OBSERVED, RECENT, PLAUSIBLE signals (computed above as progression_data_complete
    # + invalid_fields). Missing / stale / implausible inputs never default to progression-eligible.
    note("R9B_PROGRESSION_DATA_SUFFICIENT", progression_data_complete)

    # R10: clear progress criteria -> progress load (ACSM 2-10%)
    if (progression_data_complete
            and diff in (None, "too_easy", "ok") and pain < PAIN_AMBER
            and settled and trend in ("improving", "stable")
            and form >= FORM_MIN and reps_met and adherence >= ADHERENCE_MIN):
        if diff == "too_easy" or reps_met:
            return out("R10_PROGRESS", "PROGRESS",
                       "Green pain + good form + reps met + adherence (all observed, recent, plausible) -> ACSM 2-10% progression.",
                       loading_change=+1)
    note("R10_PROGRESS", False)

    # R11: improvement reaching MCID but keep steady this cycle -> hold/continue
    if mcid_met:
        return out("R11_IMPROVED_HOLD", "HOLD",
                   "MCID improvement observed -> continue current dose this cycle, reassess next interval.")
    note("R11_IMPROVED_HOLD", False)

    # R11Q: implausible measurement(s) present (sanitized out) and nothing urgent fired
    # -> HOLD and flag for review, never act on corrupt data.
    if invalid_fields:
        return out("R11Q_IMPLAUSIBLE_DATA_HOLD", "HOLD",
                   f"Implausible measurement(s) {sorted(invalid_fields)} ignored -> HOLD, flag for data-quality review.",
                   data_quality_flag=sorted(invalid_fields))

    # R11S: stale record -> cannot progress on old data -> HOLD + re-engage
    if stale:
        return out("R11S_STALE_DATA_HOLD", "HOLD",
                   f"Most recent check-in is {age}d old (> {STALE_DAYS}d) -> HOLD; request a fresh check-in before changing load.")

    # R11B: progression data incomplete -> explicit safe HOLD
    if missing:
        return out("R11B_INSUFFICIENT_DATA_HOLD", "HOLD",
                   f"Progression signals missing {missing} -> cannot safely progress on defaulted/absent data; HOLD until a complete check-in exists.")

    # R12 default: safe no-change
    return out("R12_DEFAULT_HOLD", "HOLD",
               "No criteria for change met -> safe HOLD (no change is a valid outcome).")
