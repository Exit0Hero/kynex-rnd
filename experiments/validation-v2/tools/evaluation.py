"""Engine identity checks and single-use, auditable prospective-test reservations."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Protocol

from .common import (
    Refusal,
    canonical_json,
    read_json,
    require_external_path,
    sha256_bytes,
    sha256_file,
    verify_engine_checkout,
    verify_envelope,
)
from .custody import validate_dataset_registry

ZERO_HASH = "0" * 64


class AuditSink(Protocol):
    def append(self, event: dict[str, Any], idempotency_key: str) -> None: ...


class HttpAppendOnlyAuditSink:
    """Adapter for a custodian-operated append-only endpoint; it is not contacted by local tests."""

    def __init__(self, endpoint: str, bearer_token: str, timeout_seconds: float = 10.0):
        if not endpoint.startswith("https://") or not bearer_token:
            raise Refusal("external audit storage requires HTTPS and an externally supplied credential")
        self.endpoint = endpoint
        self.bearer_token = bearer_token
        self.timeout_seconds = timeout_seconds

    def append(self, event: dict[str, Any], idempotency_key: str) -> None:
        body = canonical_json(event)
        request = urllib.request.Request(
            self.endpoint,
            data=body,
            headers={
                "Authorization": f"Bearer {self.bearer_token}",
                "Content-Type": "application/json",
                "Idempotency-Key": idempotency_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout_seconds) as response:
                if response.status not in (200, 201, 202, 204):
                    raise Refusal(f"external audit service returned HTTP {response.status}")
        except (OSError, urllib.error.URLError) as exc:
            raise Refusal(f"external append-only audit service rejected or did not confirm the event: {exc}") from exc


def _event_digest(event_without_hash: dict[str, Any]) -> str:
    return sha256_bytes(canonical_json(event_without_hash))


def read_audit_chain(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    events: list[dict[str, Any]] = []
    previous = ZERO_HASH
    try:
        lines = path.read_bytes().splitlines()
    except OSError as exc:
        raise Refusal(f"cannot read audit log: {exc}") from exc
    for index, line in enumerate(lines, start=1):
        try:
            event = json.loads(line.decode("utf-8"))
        except (UnicodeError, json.JSONDecodeError) as exc:
            raise Refusal(f"audit log line {index} is malformed") from exc
        if not isinstance(event, dict) or set(event) != {"event", "previous_hash", "event_hash"}:
            raise Refusal(f"audit log line {index} has an invalid envelope")
        if canonical_json(event).rstrip(b"\n") != line:
            raise Refusal(f"audit log line {index} is not canonical JSON")
        if event["previous_hash"] != previous:
            raise Refusal(f"audit chain broken at line {index}")
        calculated = _event_digest({"event": event["event"], "previous_hash": previous})
        if event["event_hash"] != calculated:
            raise Refusal(f"audit event hash mismatch at line {index}")
        previous = calculated
        events.append(event["event"])
    return events


def _append_local(path: Path, event: dict[str, Any], previous: str) -> str:
    body = {"event": event, "previous_hash": previous}
    digest = _event_digest(body)
    encoded = canonical_json({**body, "event_hash": digest})
    flags = os.O_WRONLY | os.O_CREAT | os.O_APPEND
    fd = os.open(path, flags, 0o600)
    try:
        written = os.write(fd, encoded)
        if written != len(encoded):
            raise Refusal("short write while appending audit event")
        os.fsync(fd)
    finally:
        os.close(fd)
    return digest


def _validate_run_spec(spec: dict[str, Any], custodian_key: bytes) -> Path:
    required = {
        "split", "dataset_id", "model_id", "model_asset_path", "model_asset_sha256",
        "criteria_path", "criteria_sha256", "registry_path", "registry_sha256",
        "pipeline_path", "pipeline_sha256", "engine_registry_path", "engine_registry_sha256",
        "repository_root", "engines",
    }
    if set(spec) != required:
        raise Refusal(f"run specification schema mismatch (expected exactly {sorted(required)})")
    if spec["split"] != "prospective-test":
        raise Refusal("single-use test reservation is only for the prospective-test split")
    if not isinstance(spec["dataset_id"], str) or not spec["dataset_id"]:
        raise Refusal("dataset_id is required")
    try:
        if str(uuid.UUID(spec["dataset_id"])) != spec["dataset_id"].lower():
            raise ValueError("not canonical")
    except (ValueError, AttributeError) as exc:
        raise Refusal("dataset_id must be an opaque UUID") from exc
    if not isinstance(spec["model_id"], str) or not spec["model_id"]:
        raise Refusal("model_id is required")
    repository_root = Path(spec["repository_root"]).resolve(strict=True)
    for field in ("model_asset", "criteria", "registry", "pipeline"):
        path = Path(spec[f"{field}_path"]).resolve(strict=True)
        expected = spec[f"{field}_sha256"]
        if not isinstance(expected, str) or sha256_file(path) != expected:
            raise Refusal(f"{field} digest mismatch")
    registry_doc = verify_envelope(read_json(Path(spec["registry_path"])), custodian_key, "prospective dataset registry")
    dataset_registry = validate_dataset_registry(registry_doc)
    if not any(record["split"] == "prospective-test" for record in dataset_registry.values()):
        raise Refusal("signed registry has no prospective-test recordings")
    if registry_doc["dataset_id"] != spec["dataset_id"]:
        raise Refusal("run dataset ID differs from the signed registry")
    now = datetime.now(timezone.utc)
    test_records = [record for record in dataset_registry.values() if record["split"] == "prospective-test"]
    for record in test_records:
        if record["first_engine_exposure_at"] is not None:
            raise Refusal("prospective-test registry already records engine exposure")
        if datetime.fromisoformat(record["registered_at"].replace("Z", "+00:00")) > now:
            raise Refusal("prospective participant registration is after the reservation time")
    engine_registry_path = Path(spec["engine_registry_path"]).resolve(strict=True)
    if sha256_file(engine_registry_path) != spec["engine_registry_sha256"]:
        raise Refusal("engine registry digest mismatch")
    try:
        engine_registry = read_json(engine_registry_path)
        if not isinstance(engine_registry, dict) or set(engine_registry) != {"schema_version", "engines"}:
            raise Refusal("engine registry schema mismatch")
        if engine_registry["schema_version"] != "2.0" or not isinstance(engine_registry["engines"], list):
            raise Refusal("engine registry schema mismatch")
        if any(set(entry) != {"name", "role", "commit"} for entry in engine_registry["engines"]):
            raise Refusal("engine registry entry schema mismatch")
        registered = {
            entry["name"]: (entry["role"], entry["commit"])
            for entry in engine_registry["engines"]
        }
        if len(registered) != len(engine_registry["engines"]):
            raise Refusal("duplicate engine registry entry")
    except (OSError, UnicodeError, KeyError, TypeError) as exc:
        raise Refusal(f"invalid engine registry: {exc}") from exc
    if not re_full_sha(spec["model_asset_sha256"]):
        raise Refusal("invalid model asset digest")
    if not isinstance(spec["engines"], list) or len(spec["engines"]) < 2:
        raise Refusal("at least baseline and candidate engine checkouts are required")
    names: set[str] = set()
    roles: set[str] = set()
    for engine in spec["engines"]:
        if not isinstance(engine, dict) or set(engine) != {"name", "role", "path", "expected_commit"}:
            raise Refusal("engine selection schema mismatch")
        if engine["role"] not in {"baseline", "candidate"} or engine["role"] in roles:
            raise Refusal("run must have unique baseline and candidate roles")
        roles.add(engine["role"])
        if engine["name"] in names:
            raise Refusal("duplicate engine name")
        names.add(engine["name"])
        if registered.get(engine["name"]) != (engine["role"], engine["expected_commit"]):
            raise Refusal("engine selection is not pinned by the digested engine registry")
        verify_engine_checkout(Path(engine["path"]), engine["expected_commit"])
    if roles != {"baseline", "candidate"}:
        raise Refusal("run requires one baseline and one candidate")
    return repository_root


def re_full_sha(value: Any) -> bool:
    return isinstance(value, str) and len(value) == 64 and all(ch in "0123456789abcdef" for ch in value)


def reserve_test_run(
    spec: dict[str, Any],
    *,
    state_dir: Path,
    audit_log: Path,
    repository_root: Path,
    custodian_key: bytes,
    external_sink: AuditSink | None = None,
) -> dict[str, Any]:
    """Atomically reserve a single prospective-test run before video/log access."""
    if external_sink is None:
        raise Refusal("an independently operated append-only audit sink is mandatory for test reservations")
    if not custodian_key:
        raise Refusal("an external custodian verification key is mandatory for test reservations")
    _validate_run_spec(spec, custodian_key)
    state_dir = require_external_path(state_dir, repository_root, "reservation state")
    audit_log = require_external_path(audit_log, repository_root, "audit log")
    state_dir.mkdir(parents=True, exist_ok=True)
    audit_log.parent.mkdir(parents=True, exist_ok=True)
    lock = state_dir / "reservation.lock"
    try:
        lock.mkdir()
    except FileExistsError as exc:
        raise Refusal("another test reservation is active; stale locks require independent custodian review") from exc
    try:
        events = read_audit_chain(audit_log)
        candidate_commits = {
            engine["expected_commit"] for engine in spec["engines"] if engine["role"] == "candidate"
        }
        for event in events:
            prior_candidates = set(event.get("candidate_commits", []))
            if event.get("dataset_id") == spec["dataset_id"] and event.get("model_id") == spec["model_id"]:
                if candidate_commits & prior_candidates:
                    raise Refusal("prospective test already reserved for this candidate commit and model")
        previous_hash = _previous_hash_at_tail(audit_log)
        event = {
            "run_id": str(uuid.uuid4()),
            "reserved_at": datetime.now(timezone.utc).isoformat(),
            "split": spec["split"],
            "dataset_id": spec["dataset_id"],
            "model_id": spec["model_id"],
            "model_asset_sha256": spec["model_asset_sha256"],
            "criteria_sha256": spec["criteria_sha256"],
            "registry_sha256": spec["registry_sha256"],
            "pipeline_sha256": spec["pipeline_sha256"],
            "engine_registry_sha256": spec["engine_registry_sha256"],
            "engines": [
                {
                    "name": item["name"],
                    "role": item["role"],
                    "commit": item["expected_commit"],
                    "tree": verify_engine_checkout(Path(item["path"]), item["expected_commit"])["tree"],
                }
                for item in spec["engines"]
            ],
            "candidate_commits": sorted(candidate_commits),
        }
        if external_sink is not None:
            external_sink.append(event, event["run_id"])
        _append_local(audit_log, event, previous_hash)
        return event
    finally:
        try:
            lock.rmdir()
        except OSError:
            # Preserve a lock that was unexpectedly changed; custodians must resolve it.
            pass


def _previous_hash_at_tail(path: Path) -> str:
    if not path.exists() or path.stat().st_size == 0:
        return ZERO_HASH
    final = path.read_bytes().splitlines()[-1]
    return json.loads(final.decode("utf-8"))["event_hash"]

