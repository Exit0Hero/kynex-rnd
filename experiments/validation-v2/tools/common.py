"""Shared, dependency-free controls for validation infrastructure v2."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import subprocess
from pathlib import Path
from typing import Any


class Refusal(ValueError):
    """Input is not eligible for a validation action."""


def canonical_json(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode("utf-8")


def sha256_bytes(value: bytes) -> str:
    return hashlib.sha256(value).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def _reject_duplicate_keys(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise Refusal(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=_reject_duplicate_keys)
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise Refusal(f"cannot read valid UTF-8 JSON from {path}: {exc}") from exc


def sign_envelope(payload: dict[str, Any], key: bytes) -> dict[str, Any]:
    if not key:
        raise Refusal("custodian signing key is empty")
    return {
        "payload": payload,
        "hmac_sha256": hmac.new(key, canonical_json(payload), hashlib.sha256).hexdigest(),
    }


def verify_envelope(envelope: Any, key: bytes, label: str) -> dict[str, Any]:
    if not key:
        raise Refusal(f"{label}: custodian verification key is empty")
    if not isinstance(envelope, dict) or set(envelope) != {"payload", "hmac_sha256"}:
        raise Refusal(f"{label}: malformed signed envelope")
    payload, signature = envelope["payload"], envelope["hmac_sha256"]
    if not isinstance(payload, dict) or not isinstance(signature, str):
        raise Refusal(f"{label}: malformed signed envelope")
    expected = hmac.new(key, canonical_json(payload), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise Refusal(f"{label}: signature verification failed")
    return payload


def load_key(path: Path) -> bytes:
    try:
        key = path.read_bytes()
    except OSError as exc:
        raise Refusal(f"cannot read external custodian key: {exc}") from exc
    if len(key) < 32:
        raise Refusal("external custodian key must contain at least 32 bytes")
    return key


def require_external_path(path: Path, repository_root: Path, label: str) -> Path:
    resolved = path.resolve(strict=False)
    root = repository_root.resolve()
    try:
        resolved.relative_to(root)
    except ValueError:
        return resolved
    raise Refusal(f"{label} must be stored outside the Git repository")


def git(repo: Path, *args: str, check: bool = True) -> str:
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        check=False,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
    )
    if check and result.returncode:
        raise Refusal(f"git {' '.join(args)} failed: {result.stderr.strip()}")
    return result.stdout.strip()


def verify_v1_freeze(
    repository_root: Path,
    *,
    external_anchor: dict[str, Any] | None = None,
    anchor_key: bytes | None = None,
) -> dict[str, Any]:
    """Verify v1's exact bytes, introducing commit and ancestry without editing v1."""
    repository_root = repository_root.resolve(strict=True)
    validation_root = repository_root / "experiments" / "validation"
    manifest_rel = "experiments/validation/manifest/FREEZE.json"
    manifest_path = repository_root / manifest_rel
    if not manifest_path.is_file():
        raise Refusal("protocol-v1 freeze manifest is missing")
    manifest_bytes = manifest_path.read_bytes()
    manifest = read_json(manifest_path)
    frozen_files = manifest.get("files")
    if not isinstance(frozen_files, dict) or not frozen_files:
        raise Refusal("protocol-v1 freeze manifest has no file digests")

    introduced = git(
        repository_root,
        "log",
        "--diff-filter=A",
        "--format=%H",
        "--",
        manifest_rel,
    ).splitlines()
    if len(introduced) != 1:
        raise Refusal(f"freeze manifest must have exactly one introducing commit; found {len(introduced)}")
    freeze_commit = introduced[0]
    committed_manifest = subprocess.run(
        ["git", "-C", str(repository_root), "show", f"{freeze_commit}:{manifest_rel}"],
        check=False,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if committed_manifest.returncode or committed_manifest.stdout != manifest_bytes:
        raise Refusal("working freeze manifest differs byte-for-byte from its introducing commit")
    head = git(repository_root, "rev-parse", "HEAD")
    git(repository_root, "merge-base", "--is-ancestor", freeze_commit, head)

    checked = 0
    for relative, expected in frozen_files.items():
        if not isinstance(relative, str) or not isinstance(expected, str) or len(expected) != 64:
            raise Refusal("freeze manifest contains an invalid path or digest")
        target = (validation_root / relative).resolve()
        try:
            target.relative_to(validation_root.resolve())
        except ValueError as exc:
            raise Refusal(f"frozen path escapes the v1 directory: {relative}") from exc
        if not target.is_file():
            raise Refusal(f"frozen input is missing: {relative}")
        working_digest = sha256_file(target)
        if working_digest != expected:
            raise Refusal(f"frozen input changed: {relative}")
        git_path = f"experiments/validation/{relative.replace(os.sep, '/')}"
        committed = subprocess.run(
            ["git", "-C", str(repository_root), "show", f"{freeze_commit}:{git_path}"],
            check=False,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        if committed.returncode or sha256_bytes(committed.stdout) != expected:
            raise Refusal(f"Git blob at freeze commit does not match frozen digest: {relative}")
        checked += 1

    anchor_verified = False
    if external_anchor is not None:
        if anchor_key is None:
            raise Refusal("external freeze anchor supplied without its independently held key")
        payload = verify_envelope(external_anchor, anchor_key, "external freeze anchor")
        expected_anchor = {
            "repository": git(repository_root, "config", "--get", "remote.origin.url"),
            "freeze_commit": freeze_commit,
            "freeze_tree": git(repository_root, "rev-parse", f"{freeze_commit}^{{tree}}"),
            "manifest_sha256": sha256_bytes(manifest_bytes),
        }
        if any(payload.get(key) != value for key, value in expected_anchor.items()):
            raise Refusal("external freeze anchor does not identify this repository/freeze")
        anchor_verified = True

    return {
        "protocol": "v1",
        "freeze_commit": freeze_commit,
        "freeze_tree": git(repository_root, "rev-parse", f"{freeze_commit}^{{tree}}"),
        "head_commit": head,
        "head_tree": git(repository_root, "rev-parse", "HEAD^{tree}"),
        "manifest_sha256": sha256_bytes(manifest_bytes),
        "verified_frozen_files": checked,
        "external_anchor_verified": anchor_verified,
    }


def verify_engine_checkout(path: Path, expected_commit: str) -> dict[str, str]:
    path = path.resolve(strict=True)
    if not (path / "lib" / "motion" / "src" / "index.ts").is_file():
        raise Refusal("engine checkout is not a Kynex application repository")
    actual = git(path, "rev-parse", "HEAD")
    if actual != expected_commit:
        raise Refusal(f"engine commit mismatch: expected {expected_commit}, found {actual}")
    if git(path, "status", "--porcelain", "--untracked-files=all"):
        raise Refusal("engine checkout is dirty or has untracked files")
    return {"commit": actual, "tree": git(path, "rev-parse", "HEAD^{tree}")}
