"""Opaque packages, reviewer controls and ground-truth provenance validation."""

from __future__ import annotations

import math
import random
import re
import shutil
import subprocess
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Callable

from .common import (
    Refusal,
    canonical_json,
    read_json,
    read_json,
    require_external_path,
    sha256_bytes,
    sha256_file,
    verify_envelope,
)

SPLITS = {"prospective-validation", "prospective-test"}
SIDES = {"left", "right", "both", None}
YN_UNSURE = {"yes", "no", "unsure"}
OUTSIDE_FAULTS = {"none", "some", "unsure"}
DOUBLE_REVIEW_FRACTION = 0.20
DURATION_TOLERANCE_MS = 100
PACKAGE_FIELDS = {
    "schema_version",
    "package_id",
    "recording_id",
    "exercise_id",
    "duration_ms",
    "video",
    "instructions",
}
VIDEO_FIELDS = {"filename", "sha256", "duration_ms"}
QUALITY_WORD = re.compile(r"(?i)\b(?:good|bad|positive|negative)\b")
METADATA_KEYS = {
    "dataset_label",
    "dataset_label_note",
    "priority",
    "source",
    "source_url",
    "original_filename",
    "listed_size",
    "download_status",
    "quality",
    "participant_name",
    "person_name",
}


def _uuid(value: Any, label: str) -> str:
    if not isinstance(value, str):
        raise Refusal(f"{label} must be an opaque UUID")
    try:
        parsed = uuid.UUID(value)
    except (ValueError, AttributeError) as exc:
        raise Refusal(f"{label} must be an opaque UUID") from exc
    if str(parsed) != value.lower():
        raise Refusal(f"{label} must use canonical UUID notation")
    return str(parsed)


def _timestamp(value: Any, label: str) -> datetime:
    if not isinstance(value, str):
        raise Refusal(f"{label} must be an ISO-8601 timestamp")
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as exc:
        raise Refusal(f"{label} must be an ISO-8601 timestamp") from exc
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise Refusal(f"{label} must include a timezone")
    return parsed


def _strict_fields(value: dict[str, Any], fields: set[str], label: str) -> None:
    missing, extra = fields - value.keys(), value.keys() - fields
    if missing or extra:
        raise Refusal(f"{label} schema mismatch (missing={sorted(missing)}, extra={sorted(extra)})")


def _scan_leakage(value: Any, source_name: str = "") -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            if key.lower() in METADATA_KEYS:
                raise Refusal(f"annotator package contains prohibited metadata field: {key}")
            _scan_leakage(child, source_name)
    elif isinstance(value, list):
        for child in value:
            _scan_leakage(child, source_name)
    elif isinstance(value, str):
        if source_name and source_name.casefold() in value.casefold():
            raise Refusal("annotator package leaks the source filename")
        if QUALITY_WORD.search(value):
            raise Refusal("annotator package contains a dataset quality label")


def validate_package(package: Any, source_name: str = "") -> dict[str, Any]:
    if not isinstance(package, dict):
        raise Refusal("annotation package must be an object")
    _scan_leakage(package, source_name)
    _strict_fields(package, PACKAGE_FIELDS, "annotation package")
    if package["schema_version"] != "2.0":
        raise Refusal("unsupported annotation package schema")
    _uuid(package["package_id"], "package_id")
    _uuid(package["recording_id"], "recording_id")
    if not isinstance(package["exercise_id"], str) or not re.fullmatch(r"[a-z][a-z0-9_-]{1,63}", package["exercise_id"]):
        raise Refusal("invalid exercise_id")
    duration = package["duration_ms"]
    if isinstance(duration, bool) or not isinstance(duration, int) or duration <= 0:
        raise Refusal("duration_ms must be a positive integer")
    video = package["video"]
    if not isinstance(video, dict):
        raise Refusal("video metadata must be an object")
    _strict_fields(video, VIDEO_FIELDS, "video metadata")
    if not re.fullmatch(r"clip-[0-9a-f]{32}\.mp4", str(video["filename"])):
        raise Refusal("video filename must be neutral and opaque")
    if video["duration_ms"] != duration:
        raise Refusal("package and video duration disagree")
    if not isinstance(video["sha256"], str) or not re.fullmatch(r"[0-9a-f]{64}", video["sha256"]):
        raise Refusal("invalid video SHA-256")
    if not isinstance(package["instructions"], dict) or set(package["instructions"]) != {"exercise_prompt", "annotation_prompt"}:
        raise Refusal("invalid neutral annotation instructions")
    return package


def _ffprobe_duration(path: Path) -> int:
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        return round(float(result.stdout.strip()) * 1000)
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        raise Refusal(f"could not verify media duration with ffprobe: {exc}") from exc


def create_blind_package(
    custody_record: dict[str, Any],
    video_path: Path,
    output_dir: Path,
    repository_root: Path,
    *,
    duration_probe: Callable[[Path], int] = _ffprobe_duration,
) -> dict[str, Any]:
    """Copy one prospective recording under a neutral name and emit no source mapping."""
    output_dir = require_external_path(output_dir, repository_root, "package output")
    video_path = require_external_path(video_path, repository_root, "source video")
    recording_id = _uuid(custody_record.get("recording_id"), "recording_id")
    _uuid(custody_record.get("participant_id"), "participant_id")
    _uuid(custody_record.get("dataset_id"), "dataset_id")
    if video_path.resolve() != Path(custody_record.get("source_path", "")).resolve():
        raise Refusal("video path does not match the custodian-controlled mapping")
    expected_hash = custody_record.get("video_sha256")
    actual_hash = sha256_file(video_path)
    if actual_hash != expected_hash:
        raise Refusal("source video SHA-256 does not match the custodian record")
    duration_ms = duration_probe(video_path)
    if abs(duration_ms - custody_record.get("duration_ms", -10_000)) > DURATION_TOLERANCE_MS:
        raise Refusal("source video duration does not match the custodian record")
    if not isinstance(custody_record.get("split"), str) or custody_record.get("split") not in SPLITS:
        raise Refusal("recording is not registered in a prospective split")
    registered = _timestamp(custody_record.get("participant_registered_at"), "participant_registered_at")
    first_exposure = custody_record.get("first_engine_exposure_at")
    if first_exposure is not None and _timestamp(first_exposure, "first_engine_exposure_at") <= registered:
        raise Refusal("participant registration must precede any engine exposure")

    output_dir.mkdir(parents=True, exist_ok=True)
    package_id = str(uuid.uuid4())
    neutral_name = f"clip-{uuid.uuid4().hex}.mp4"
    shutil.copyfile(video_path, output_dir / neutral_name)
    package = {
        "schema_version": "2.0",
        "package_id": package_id,
        "recording_id": recording_id,
        "exercise_id": custody_record["exercise_id"],
        "duration_ms": duration_ms,
        "video": {"filename": neutral_name, "sha256": actual_hash, "duration_ms": duration_ms},
        "instructions": {
            "exercise_prompt": "Describe the movement shown and confirm whether it matches the named exercise.",
            "annotation_prompt": "Mark each repetition in order, its side, completion, end position, and any visible technique concern.",
        },
    }
    validate_package(package, video_path.name)
    package_path = output_dir / f"package-{package_id}.json"
    package_path.write_bytes(canonical_json(package))
    return {"package": package, "path": package_path, "package_sha256": sha256_file(package_path)}


def validate_reviewer_catalog(catalog: Any) -> dict[str, dict[str, Any]]:
    if not isinstance(catalog, dict) or set(catalog) != {"schema_version", "reviewers"} or catalog["schema_version"] != "2.0":
        raise Refusal("reviewer catalog schema mismatch")
    if not isinstance(catalog["reviewers"], list):
        raise Refusal("reviewer catalog reviewers must be a list")
    by_id: dict[str, dict[str, Any]] = {}
    identity_tokens: set[str] = set()
    allowed = {
        "reviewer_id", "reviewer_kind", "identity_token", "identity_verified", "role", "eligible", "conflict_of_interest",
        "engine_developer", "prediction_exposure", "registered_at", "expires_at",
        "declarations", "excluded_participant_ids",
    }
    for reviewer in catalog["reviewers"]:
        if not isinstance(reviewer, dict):
            raise Refusal("reviewer record must be an object")
        _strict_fields(reviewer, allowed, "reviewer")
        reviewer_id = _uuid(reviewer["reviewer_id"], "reviewer_id")
        identity_token = reviewer["identity_token"]
        if not isinstance(identity_token, str) or not re.fullmatch(r"[0-9a-f]{64}", identity_token):
            raise Refusal("reviewer identity token must be a keyed opaque SHA-256 token")
        if reviewer_id in by_id:
            raise Refusal("duplicate reviewer identity")
        if identity_token in identity_tokens:
            raise Refusal("duplicate verified human identity token")
        if reviewer["reviewer_kind"] != "human":
            raise Refusal("only independently verified human reviewers can provide counted truth")
        if not isinstance(reviewer["role"], str) or reviewer["role"] not in {"annotator", "adjudicator"}:
            raise Refusal("reviewer role must be annotator or adjudicator")
        reviewer_registered = _timestamp(reviewer["registered_at"], "reviewer registered_at")
        reviewer_expires = _timestamp(reviewer["expires_at"], "reviewer expires_at")
        if reviewer_expires <= reviewer_registered:
            raise Refusal("reviewer eligibility expiry must follow registration")
        if not isinstance(reviewer["declarations"], dict) or set(reviewer["declarations"]) != {
            "no_engine_development", "no_prediction_exposure", "no_conflict",
        }:
            raise Refusal("reviewer declarations are incomplete")
        if not isinstance(reviewer["excluded_participant_ids"], list):
            raise Refusal("reviewer participant conflict exclusions must be a list")
        for participant_id in reviewer["excluded_participant_ids"]:
            _uuid(participant_id, "excluded participant ID")
        if not all(value is True for value in reviewer["declarations"].values()):
            raise Refusal("reviewer independence/conflict declaration is not affirmative")
        boolean_fields = ("identity_verified", "eligible", "conflict_of_interest", "engine_developer", "prediction_exposure")
        if any(not isinstance(reviewer[key], bool) for key in boolean_fields):
            raise Refusal("reviewer eligibility fields must be booleans")
        if not reviewer["identity_verified"] or not reviewer["eligible"] or reviewer["conflict_of_interest"]:
            raise Refusal("reviewer identity or eligibility is not verified")
        if reviewer["engine_developer"] or reviewer["prediction_exposure"]:
            raise Refusal("developer or prediction-exposed reviewer is ineligible")
        by_id[reviewer_id] = reviewer
        identity_tokens.add(identity_token)
    return by_id


def create_assignment_plan(
    recordings: list[dict[str, Any]],
    reviewers: dict[str, dict[str, Any]],
    split: str,
    *,
    assigned_at: str,
    expires_at: str,
) -> dict[str, Any]:
    """Randomly allocate eligible registered reviewers; caller signs and stores the result externally."""
    if not isinstance(split, str) or split not in SPLITS or not recordings:
        raise Refusal("assignment generation requires a non-empty prospective split")
    start, end = _timestamp(assigned_at, "assigned_at"), _timestamp(expires_at, "expires_at")
    if end <= start:
        raise Refusal("assignment expiry must follow its issue time")
    annotators = [r for r in reviewers.values() if r["role"] == "annotator" and r["eligible"] and r["identity_verified"]]
    if len(annotators) < 2:
        raise Refusal("at least two registered, eligible annotators are needed for double review")
    if len({r["reviewer_id"] for r in annotators}) != len(annotators):
        raise Refusal("reviewer catalog has duplicate annotator IDs")
    ids = [_uuid(record.get("recording_id"), "recording_id") for record in recordings]
    if len(set(ids)) != len(ids):
        raise Refusal("duplicate recording in assignment input")
    minimum_doubles = max(1, math.ceil(len(recordings) * DOUBLE_REVIEW_FRACTION))
    double_ids = set(random.SystemRandom().sample(ids, minimum_doubles))
    assigned: list[dict[str, Any]] = []
    rng = random.SystemRandom()
    for recording in recordings:
        rid = recording["recording_id"]
        participant_id = _uuid(recording.get("participant_id"), "participant_id")
        exercise_id = recording.get("exercise_id")
        package_hash = recording.get("package_sha256")
        if not isinstance(exercise_id, str) or not re.fullmatch(r"[a-z][a-z0-9_-]{1,63}", exercise_id):
            raise Refusal("assignment input has invalid exercise identity")
        if not isinstance(package_hash, str) or not re.fullmatch(r"[0-9a-f]{64}", package_hash):
            raise Refusal("assignment input has invalid package digest")
        eligible = [
            r for r in annotators
            if participant_id not in r["excluded_participant_ids"]
            and start >= _timestamp(r["registered_at"], "reviewer registered_at")
            and end <= _timestamp(r["expires_at"], "reviewer expires_at")
        ]
        required = 2 if rid in double_ids else 1
        if len(eligible) < required:
            raise Refusal(f"not enough independent reviewers for recording {rid}")
        selected = rng.sample(eligible, required)
        for reviewer in selected:
            assigned.append({
                "assignment_id": str(uuid.uuid4()),
                "recording_id": rid,
                "participant_id": participant_id,
                "reviewer_id": reviewer["reviewer_id"],
                "role": "annotator",
                "exercise_id": exercise_id,
                "split": split,
                "package_sha256": package_hash,
                "assigned_at": assigned_at,
                "expires_at": expires_at,
                "double_review_required": rid in double_ids,
            })
    return {"schema_version": "2.0", "assignments": assigned}


def create_adjudication_assignment(
    recording: dict[str, Any],
    reviewers: dict[str, dict[str, Any]],
    prior_reviewer_ids: set[str],
    split: str,
    *,
    assigned_at: str,
    expires_at: str,
) -> dict[str, Any]:
    """Assign a disagreement to a registered adjudicator who did not review the recording."""
    if not isinstance(split, str) or split not in SPLITS:
        raise Refusal("invalid adjudication split")
    start, end = _timestamp(assigned_at, "assigned_at"), _timestamp(expires_at, "expires_at")
    if end <= start:
        raise Refusal("adjudication expiry must follow its issue time")
    recording_id = _uuid(recording.get("recording_id"), "recording_id")
    participant_id = _uuid(recording.get("participant_id"), "participant_id")
    exercise_id, package_hash = recording.get("exercise_id"), recording.get("package_sha256")
    candidates = [
        reviewer for reviewer in reviewers.values()
        if reviewer["role"] == "adjudicator"
        and reviewer["eligible"]
        and reviewer["identity_verified"]
        and reviewer["reviewer_id"] not in prior_reviewer_ids
        and participant_id not in reviewer["excluded_participant_ids"]
        and start >= _timestamp(reviewer["registered_at"], "reviewer registered_at")
        and end <= _timestamp(reviewer["expires_at"], "reviewer expires_at")
    ]
    if not candidates:
        raise Refusal("no independent eligible adjudicator is available")
    if not isinstance(exercise_id, str) or not re.fullmatch(r"[a-z][a-z0-9_-]{1,63}", exercise_id):
        raise Refusal("adjudication assignment has invalid exercise identity")
    if not isinstance(package_hash, str) or not re.fullmatch(r"[0-9a-f]{64}", package_hash):
        raise Refusal("adjudication assignment has invalid package digest")
    reviewer = random.SystemRandom().choice(candidates)
    return {
        "assignment_id": str(uuid.uuid4()),
        "recording_id": recording_id,
        "participant_id": participant_id,
        "reviewer_id": reviewer["reviewer_id"],
        "role": "adjudicator",
        "exercise_id": exercise_id,
        "split": split,
        "package_sha256": package_hash,
        "assigned_at": assigned_at,
        "expires_at": expires_at,
        "double_review_required": False,
    }


def validate_dataset_registry(registry: Any) -> dict[str, dict[str, Any]]:
    if not isinstance(registry, dict) or set(registry) != {"schema_version", "dataset_id", "registrations"}:
        raise Refusal("prospective dataset registry schema mismatch")
    if registry["schema_version"] != "2.0":
        raise Refusal("unsupported prospective dataset registry schema")
    _uuid(registry["dataset_id"], "dataset_id")
    if not isinstance(registry["registrations"], list) or not registry["registrations"]:
        raise Refusal("prospective dataset registry is empty")
    fields = {
        "recording_id", "participant_id", "exercise_id", "split", "package_sha256",
        "registered_at", "first_engine_exposure_at",
    }
    records: dict[str, dict[str, Any]] = {}
    for record in registry["registrations"]:
        if not isinstance(record, dict):
            raise Refusal("dataset registration must be an object")
        _strict_fields(record, fields, "dataset registration")
        recording_id = _uuid(record["recording_id"], "recording_id")
        _uuid(record["participant_id"], "participant_id")
        if recording_id in records:
            raise Refusal("duplicate prospective recording registration")
        if not isinstance(record["split"], str) or record["split"] not in SPLITS:
            raise Refusal("invalid prospective dataset split")
        if not isinstance(record["exercise_id"], str) or not re.fullmatch(r"[a-z][a-z0-9_-]{1,63}", record["exercise_id"]):
            raise Refusal("invalid registered exercise identity")
        if not re.fullmatch(r"[0-9a-f]{64}", str(record["package_sha256"])):
            raise Refusal("registered package digest is invalid")
        registered = _timestamp(record["registered_at"], "participant registered_at")
        exposure = record["first_engine_exposure_at"]
        if exposure is not None and _timestamp(exposure, "first_engine_exposure_at") <= registered:
            raise Refusal("participant must be registered before any engine exposure")
        records[recording_id] = record
    return records


def validate_assignment_plan(
    assignments: Any,
    reviewers: dict[str, dict[str, Any]],
    split: str,
    expected_recordings: dict[str, dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    if not isinstance(split, str) or split not in SPLITS:
        raise Refusal("invalid prospective split")
    if not isinstance(assignments, dict) or set(assignments) != {"schema_version", "assignments"} or assignments["schema_version"] != "2.0":
        raise Refusal("assignment plan schema mismatch")
    records = assignments["assignments"]
    if not isinstance(records, list) or not records:
        raise Refusal("assignment plan is empty")
    fields = {
        "assignment_id", "recording_id", "reviewer_id", "role", "exercise_id", "split",
        "participant_id", "package_sha256", "assigned_at", "expires_at", "double_review_required",
    }
    ids: set[str] = set()
    by_recording: dict[str, list[dict[str, Any]]] = {}
    for assignment in records:
        if not isinstance(assignment, dict):
            raise Refusal("assignment must be an object")
        _strict_fields(assignment, fields, "assignment")
        aid = _uuid(assignment["assignment_id"], "assignment_id")
        rid = _uuid(assignment["recording_id"], "recording_id")
        participant_id = _uuid(assignment["participant_id"], "participant_id")
        reviewer_id = _uuid(assignment["reviewer_id"], "reviewer_id")
        if aid in ids:
            raise Refusal("duplicate assignment ID")
        ids.add(aid)
        if not isinstance(assignment["split"], str):
            raise Refusal("assignment split must be text")
        if assignment["split"] != split:
            continue
        reviewer = reviewers.get(reviewer_id)
        if not reviewer or not reviewer["eligible"] or not reviewer["identity_verified"]:
            raise Refusal("assignment references an unauthorized reviewer")
        if participant_id in reviewer["excluded_participant_ids"]:
            raise Refusal("assignment conflicts with the reviewer's participant-level exclusion")
        if not isinstance(assignment["role"], str) or assignment["role"] not in {"annotator", "adjudicator"} or assignment["role"] != reviewer["role"]:
            raise Refusal("assignment role does not match reviewer registration")
        if not re.fullmatch(r"[0-9a-f]{64}", str(assignment["package_sha256"])):
            raise Refusal("assignment has invalid package digest")
        start, end = _timestamp(assignment["assigned_at"], "assignment assigned_at"), _timestamp(assignment["expires_at"], "assignment expires_at")
        if end <= start:
            raise Refusal("assignment expiry must follow its issue time")
        if start < _timestamp(reviewer["registered_at"], "reviewer registered_at") or end > _timestamp(
            reviewer["expires_at"], "reviewer expires_at"
        ):
            raise Refusal("assignment falls outside reviewer eligibility dates")
        by_recording.setdefault(rid, []).append(assignment)

    if not by_recording:
        raise Refusal("assignment plan has no recordings in the requested split")
    if expected_recordings is not None:
        expected = {
            rid: record for rid, record in expected_recordings.items()
            if record["split"] == split
        }
        if set(by_recording) != set(expected):
            raise Refusal("assignment plan does not cover exactly the registered split recordings")
        for rid, record in expected.items():
            if any(
                assignment["participant_id"] != record["participant_id"]
                or assignment["exercise_id"] != record["exercise_id"]
                or assignment["package_sha256"] != record["package_sha256"]
                for assignment in by_recording[rid]
            ):
                raise Refusal("assignment differs from signed participant, exercise, or package registration")
    expected_double = 0
    double_records = 0
    for rid, assigned in by_recording.items():
        annotators = [a for a in assigned if a["role"] == "annotator"]
        adjudicators = [a for a in assigned if a["role"] == "adjudicator"]
        if not annotators:
            raise Refusal(f"recording {rid} has no annotator assignment")
        if len({a["reviewer_id"] for a in annotators}) != len(annotators):
            raise Refusal(f"recording {rid} has duplicate reviewer assignments")
        required_flags = {a["double_review_required"] for a in annotators}
        if len(required_flags) != 1 or not isinstance(next(iter(required_flags)), bool):
            raise Refusal(f"recording {rid} has inconsistent double-review assignment")
        required = next(iter(required_flags))
        if required:
            expected_double += 1
            double_records += 1
            if len(annotators) < 2:
                raise Refusal(f"recording {rid} is missing its required double review")
            if len(adjudicators) > 1 or any(a["reviewer_id"] in {x["reviewer_id"] for x in annotators} for a in adjudicators):
                raise Refusal(f"recording {rid} has a non-independent adjudicator assignment")
    minimum = max(1, math.ceil(len(by_recording) * DOUBLE_REVIEW_FRACTION))
    if double_records < minimum or expected_double < minimum:
        raise Refusal(f"double review covers {double_records}/{len(by_recording)} recordings; need at least {minimum}")
    return records


def _validate_reps(reps: Any, duration_ms: int, label: str) -> list[dict[str, Any]]:
    if not isinstance(reps, list):
        raise Refusal(f"{label}: reps must be a list")
    required = {"index", "start_ms", "end_ms", "side", "completed", "end_position_reached", "form_fault", "notes"}
    previous_end = -1
    for index, rep in enumerate(reps, start=1):
        if not isinstance(rep, dict):
            raise Refusal(f"{label}: rep must be an object")
        _strict_fields(rep, required, f"{label} rep")
        if isinstance(rep["index"], bool) or not isinstance(rep["index"], int) or rep["index"] != index:
            raise Refusal(f"{label}: rep indices must be consecutive and chronological")
        start, end = rep["start_ms"], rep["end_ms"]
        if any(isinstance(v, bool) or not isinstance(v, int) for v in (start, end)):
            raise Refusal(f"{label}: rep timestamps must be integer milliseconds")
        if start < 0 or end <= start or end > duration_ms:
            raise Refusal(f"{label}: rep interval is outside video duration or invalid")
        if start < previous_end:
            raise Refusal(f"{label}: rep intervals overlap or are out of chronological order")
        previous_end = end
        if (rep["side"] is not None and (not isinstance(rep["side"], str) or rep["side"] not in {"left", "right", "both"})) or not isinstance(rep["completed"], bool):
            raise Refusal(f"{label}: invalid side or completion value")
        if (
            not isinstance(rep["end_position_reached"], str)
            or rep["end_position_reached"] not in YN_UNSURE
            or not isinstance(rep["form_fault"], str)
            or rep["form_fault"] not in YN_UNSURE
        ):
            raise Refusal(f"{label}: invalid end-position or form-fault value")
        if not isinstance(rep["notes"], str):
            raise Refusal(f"{label}: notes must be text")
    return reps


def _validate_submission(
    submission: Any,
    assignment: dict[str, Any],
    reviewer: dict[str, Any],
    package: dict[str, Any],
) -> dict[str, Any]:
    fields = {
        "schema_version", "submission_id", "assignment_id", "authenticated_actor_id",
        "recording_id", "exercise_id", "exercise_confirmed", "package_sha256", "video_sha256",
        "reviewed_at", "declarations", "faults_outside_reps", "reps",
    }
    if not isinstance(submission, dict):
        raise Refusal("submission must be an object")
    _strict_fields(submission, fields, "submission")
    if submission["schema_version"] != "2.0":
        raise Refusal("unsupported submission schema")
    _uuid(submission["submission_id"], "submission_id")
    if submission["assignment_id"] != assignment["assignment_id"]:
        raise Refusal("submission assignment ID mismatch")
    reviewer_id = _uuid(reviewer["reviewer_id"], "reviewer_id")
    if submission["authenticated_actor_id"] != reviewer_id or assignment["reviewer_id"] != reviewer_id:
        raise Refusal("submission actor is not authorized by the assignment")
    if submission["recording_id"] != package["recording_id"] or assignment["recording_id"] != package["recording_id"]:
        raise Refusal("submission recording ID mismatch")
    if submission["exercise_id"] != package["exercise_id"] or assignment["exercise_id"] != package["exercise_id"]:
        raise Refusal("submission exercise ID mismatch")
    if submission["exercise_confirmed"] is not True:
        raise Refusal("exercise identity was not confirmed")
    if not isinstance(submission["declarations"], dict) or set(submission["declarations"]) != {
        "no_engine_development", "no_prediction_exposure", "no_conflict",
    } or not all(value is True for value in submission["declarations"].values()):
        raise Refusal("submission independence/conflict declarations are incomplete")
    if submission["package_sha256"] != assignment["package_sha256"]:
        raise Refusal("submission package SHA-256 mismatch")
    if submission["video_sha256"] != package["video"]["sha256"]:
        raise Refusal("submission video SHA-256 mismatch")
    reviewed_at = _timestamp(submission["reviewed_at"], "reviewed_at")
    if not (_timestamp(assignment["assigned_at"], "assigned_at") <= reviewed_at <= _timestamp(assignment["expires_at"], "expires_at")):
        raise Refusal("submission time is outside its assigned review window")
    if not isinstance(submission["faults_outside_reps"], str) or submission["faults_outside_reps"] not in OUTSIDE_FAULTS:
        raise Refusal("invalid faults_outside_reps")
    _validate_reps(submission["reps"], package["duration_ms"], "submission")
    return submission


def validate_ground_truth_bundle(
    *,
    package_path: Path,
    video_path: Path,
    custody_envelope: dict[str, Any],
    reviewer_envelope: dict[str, Any],
    assignment_envelope: dict[str, Any],
    dataset_registry_envelope: dict[str, Any],
    submission_envelopes: list[dict[str, Any]],
    adjudication_envelope: dict[str, Any] | None,
    custodian_key: bytes,
    repository_root: Path,
    duration_probe: Callable[[Path], int] = _ffprobe_duration,
) -> dict[str, Any]:
    """Reject unverifiable or unauthorized truth before any evaluator can score it."""
    package_path = require_external_path(package_path, repository_root, "annotation package")
    video_path = require_external_path(video_path, repository_root, "neutral annotation video")
    custody = verify_envelope(custody_envelope, custodian_key, "custody mapping")
    reviewers_payload = verify_envelope(reviewer_envelope, custodian_key, "reviewer catalog")
    assignments_payload = verify_envelope(assignment_envelope, custodian_key, "assignment plan")
    registry_payload = verify_envelope(dataset_registry_envelope, custodian_key, "prospective dataset registry")
    reviewers = validate_reviewer_catalog(reviewers_payload)
    dataset_records = validate_dataset_registry(registry_payload)
    split = custody.get("split")
    assignments = validate_assignment_plan(assignments_payload, reviewers, split, dataset_records)

    package_bytes = package_path.read_bytes()
    package = validate_package(read_json(package_path))
    package_hash = sha256_bytes(package_bytes)
    if package["recording_id"] != custody.get("recording_id"):
        raise Refusal("package recording identity does not match custodian mapping")
    if custody.get("dataset_id") != registry_payload["dataset_id"]:
        raise Refusal("custody dataset ID does not match signed prospective registry")
    registration = dataset_records.get(package["recording_id"])
    if registration is None:
        raise Refusal("recording is absent from the signed prospective registry")
    if any(
        custody.get(field) != registration.get(field)
        for field in ("participant_id", "exercise_id", "split", "first_engine_exposure_at")
    ) or custody.get("participant_registered_at") != registration.get("registered_at"):
        raise Refusal("custody record differs from signed participant registration")
    if package["exercise_id"] != custody.get("exercise_id"):
        raise Refusal("package exercise identity does not match custodian mapping")
    if package_hash not in {a["package_sha256"] for a in assignments if a["recording_id"] == package["recording_id"]}:
        raise Refusal("package digest is not in the signed assignment plan")
    source_path = require_external_path(Path(custody.get("source_path", "")), repository_root, "source video")
    if video_path.name != package["video"]["filename"]:
        raise Refusal("annotation video filename does not match the neutral package filename")
    actual_video_hash = sha256_file(video_path)
    source_video_hash = sha256_file(source_path)
    if (
        actual_video_hash != custody.get("video_sha256")
        or actual_video_hash != package["video"]["sha256"]
        or source_video_hash != custody.get("video_sha256")
    ):
        raise Refusal("actual video SHA-256 does not match custody and package records")
    actual_duration = duration_probe(video_path)
    source_duration = duration_probe(source_path)
    if (
        abs(actual_duration - package["duration_ms"]) > DURATION_TOLERANCE_MS
        or abs(actual_duration - custody.get("duration_ms", -10_000)) > DURATION_TOLERANCE_MS
        or abs(source_duration - custody.get("duration_ms", -10_000)) > DURATION_TOLERANCE_MS
    ):
        raise Refusal("actual video duration does not match the package and custody mapping")
    _uuid(custody.get("participant_id"), "prospective participant ID")
    registered = _timestamp(custody.get("participant_registered_at"), "participant_registered_at")
    first_exposure = custody.get("first_engine_exposure_at")
    if first_exposure is not None and _timestamp(first_exposure, "first_engine_exposure_at") <= registered:
        raise Refusal("participant registration must precede any engine exposure")

    relevant = [a for a in assignments if a["recording_id"] == package["recording_id"] and a["role"] == "annotator"]
    participant_id = _uuid(custody.get("participant_id"), "prospective participant ID")
    if any(a["participant_id"] != participant_id for a in assignments if a["recording_id"] == package["recording_id"]):
        raise Refusal("assignment participant identity does not match custodian mapping")
    expected_double = relevant[0]["double_review_required"]
    if any(a["package_sha256"] != package_hash or a["exercise_id"] != package["exercise_id"] for a in relevant):
        raise Refusal("assignment package or exercise identity mismatch")
    if len(submission_envelopes) != len(relevant):
        raise Refusal("submission count does not match the signed reviewer assignments")
    assignment_by_reviewer = {a["reviewer_id"]: a for a in relevant}
    validated: list[tuple[dict[str, Any], str]] = []
    seen_reviewers: set[str] = set()
    seen_submission_ids: set[str] = set()
    for envelope in submission_envelopes:
        submission = verify_envelope(envelope, custodian_key, "reviewer submission")
        actor_id = submission.get("authenticated_actor_id")
        if actor_id in seen_reviewers:
            raise Refusal("duplicate reviewer identity for one recording")
        seen_reviewers.add(actor_id)
        assignment = assignment_by_reviewer.get(actor_id)
        reviewer = reviewers.get(actor_id)
        if assignment is None or reviewer is None or not reviewer["eligible"]:
            raise Refusal("unauthorized annotation submission")
        _validate_submission(submission, assignment, reviewer, package)
        if submission["submission_id"] in seen_submission_ids:
            raise Refusal("duplicate submission ID")
        seen_submission_ids.add(submission["submission_id"])
        validated.append((submission, sha256_bytes(canonical_json(submission))))
    if set(assignment_by_reviewer) != seen_reviewers:
        raise Refusal("one or more assigned reviewers did not submit")

    adjudication = None
    if expected_double:
        if len(validated) < 2:
            raise Refusal("required double review is missing")
        if adjudication_envelope is None:
            raise Refusal("double review requires documented agreement or independent adjudication")
        adjudication = verify_envelope(adjudication_envelope, custodian_key, "adjudication")
        if adjudication.get("recording_id") != package["recording_id"] or adjudication.get("exercise_id") != package["exercise_id"]:
            raise Refusal("adjudication recording or exercise identity mismatch")
        expected_hashes = sorted(digest for _, digest in validated)
        if sorted(adjudication.get("source_submission_sha256s", [])) != expected_hashes:
            raise Refusal("adjudication does not identify the submitted reviews")
        method = adjudication.get("method")
        if method == "agreement":
            _strict_fields(
                adjudication,
                {
                    "recording_id", "exercise_id", "method", "source_submission_sha256s",
                    "reviewer_confirmations", "authenticated_actor_ids",
                },
                "agreement record",
            )
            confirmations = adjudication.get("reviewer_confirmations")
            actors = adjudication.get("authenticated_actor_ids")
            if (
                not isinstance(confirmations, list)
                or not isinstance(actors, list)
                or sorted(confirmations) != sorted(seen_reviewers)
                or sorted(actors) != sorted(seen_reviewers)
            ):
                raise Refusal("agreement requires confirmation from each assigned reviewer")
            consensus_fields = ("recording_id", "exercise_id", "exercise_confirmed", "faults_outside_reps", "reps")
            canonical = {
                canonical_json({key: submission[key] for key in consensus_fields})
                for submission, _ in validated
            }
            if len(canonical) != 1:
                raise Refusal("reviewers disagree; agreement adjudication is invalid")
            result = validated[0][0]
        elif method == "third_party":
            _strict_fields(
                adjudication,
                {
                    "recording_id", "exercise_id", "method", "source_submission_sha256s",
                    "adjudicator_id", "authenticated_actor_id", "adjudicated_at", "declarations", "result",
                },
                "third-party adjudication",
            )
            adjudicator_id = adjudication.get("adjudicator_id")
            adjudicator_assignment = next(
                (a for a in assignments if a["recording_id"] == package["recording_id"]
                 and a["reviewer_id"] == adjudicator_id and a["role"] == "adjudicator"),
                None,
            )
            adjudicator = reviewers.get(adjudicator_id)
            if not adjudicator_assignment or not adjudicator or not adjudicator["eligible"] or adjudicator_id in seen_reviewers:
                raise Refusal("adjudication is not assigned to an independent eligible reviewer")
            if adjudication.get("authenticated_actor_id") != adjudicator_id:
                raise Refusal("adjudication actor does not match the independent assignment")
            result = adjudication.get("result")
            if not isinstance(result, dict) or set(result) != {"faults_outside_reps", "reps"}:
                raise Refusal("third-party adjudication result schema mismatch")
            _validate_submission(
                {
                    **result,
                    "submission_id": str(uuid.uuid4()),
                    "assignment_id": adjudicator_assignment["assignment_id"],
                    "authenticated_actor_id": adjudicator_id,
                    "recording_id": package["recording_id"],
                    "exercise_id": package["exercise_id"],
                    "exercise_confirmed": True,
                    "package_sha256": package_hash,
                    "video_sha256": actual_video_hash,
                    "reviewed_at": adjudication.get("adjudicated_at"),
                    "declarations": adjudication.get("declarations"),
                    "schema_version": "2.0",
                },
                adjudicator_assignment,
                adjudicator,
                package,
            )
        else:
            raise Refusal("invalid adjudication method")
    else:
        if len(validated) != 1 or adjudication_envelope is not None:
            raise Refusal("single-review assignment must have exactly one submission and no adjudication")
        result = validated[0][0]

    return {
        "schema_version": "2.0",
        "recording_id": package["recording_id"],
        "exercise_id": package["exercise_id"],
        "truth_source": "independent-manual",
        "duration_ms": actual_duration,
        "video_sha256": actual_video_hash,
        "package_sha256": package_hash,
        "review_submission_sha256s": sorted(digest for _, digest in validated),
        "adjudication_sha256": sha256_bytes(canonical_json(adjudication)) if adjudication else None,
        "reps": result["reps"],
        "faults_outside_reps": result["faults_outside_reps"],
    }
