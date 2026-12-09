"""Command-line entry points for the proposed validation infrastructure v2."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from tools.common import Refusal, canonical_json, load_key, read_json, require_external_path, sign_envelope, verify_envelope, verify_v1_freeze
from tools.custody import (
    create_assignment_plan,
    create_adjudication_assignment,
    create_blind_package,
    validate_dataset_registry,
    validate_ground_truth_bundle,
    validate_package,
    validate_reviewer_catalog,
)
from tools.evaluation import HttpAppendOnlyAuditSink, reserve_test_run


def _read_optional_envelope(path: str | None) -> dict | None:
    return read_json(Path(path)) if path else None


def _external_key(path: str, repository_root: Path) -> bytes:
    return load_key(require_external_path(Path(path), repository_root, "custodian key"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Kynex validation infrastructure v2 (proposal; not frozen)")
    commands = parser.add_subparsers(dest="command", required=True)

    freeze = commands.add_parser("verify-v1-freeze", help="verify v1 bytes and Git history without changing v1")
    freeze.add_argument("--repository-root", required=True)
    freeze.add_argument("--anchor")
    freeze.add_argument("--key-file")

    package = commands.add_parser("check-package", help="check a v2 annotator package for schema and label leakage")
    package.add_argument("--package", required=True)

    make_package = commands.add_parser("make-package", help="create a neutral package from a signed external custody record")
    make_package.add_argument("--custody-record", required=True)
    make_package.add_argument("--video", required=True)
    make_package.add_argument("--output-dir", required=True)
    make_package.add_argument("--repository-root", required=True)
    make_package.add_argument("--key-file", required=True)

    assign = commands.add_parser("assign-reviewers", help="randomly assign registered reviewers to prospective recordings")
    assign.add_argument("--reviewers", required=True)
    assign.add_argument("--dataset-registry", required=True)
    assign.add_argument("--split", choices=("prospective-validation", "prospective-test"), required=True)
    assign.add_argument("--assigned-at", required=True)
    assign.add_argument("--expires-at", required=True)
    assign.add_argument("--output", required=True)
    assign.add_argument("--repository-root", required=True)
    assign.add_argument("--key-file", required=True)

    adjudicator = commands.add_parser("assign-adjudicator", help="assign a distinct eligible adjudicator after disagreement")
    adjudicator.add_argument("--reviewers", required=True)
    adjudicator.add_argument("--custody-record", required=True)
    adjudicator.add_argument("--package", required=True)
    adjudicator.add_argument("--submissions", required=True)
    adjudicator.add_argument("--assigned-at", required=True)
    adjudicator.add_argument("--expires-at", required=True)
    adjudicator.add_argument("--output", required=True)
    adjudicator.add_argument("--repository-root", required=True)
    adjudicator.add_argument("--key-file", required=True)

    validate = commands.add_parser("validate-truth", help="validate one prospective truth bundle before scoring")
    for name in (
        "package", "video", "custody", "reviewers", "assignments", "dataset-registry",
        "submissions", "repository-root", "key-file",
    ):
        validate.add_argument(f"--{name}", required=True)
    validate.add_argument("--adjudication")

    reserve = commands.add_parser("reserve-test", help="reserve a single prospective-test run before data access")
    reserve.add_argument("--spec", required=True)
    reserve.add_argument("--state-dir", required=True)
    reserve.add_argument("--audit-log", required=True)
    reserve.add_argument("--key-file", required=True)
    reserve.add_argument("--endpoint-env")
    reserve.add_argument("--token-env")

    args = parser.parse_args()
    try:
        if args.command == "verify-v1-freeze":
            key = _external_key(args.key_file, Path(args.repository_root)) if args.key_file else None
            anchor = _read_optional_envelope(
                str(require_external_path(Path(args.anchor), Path(args.repository_root), "freeze anchor"))
            ) if args.anchor else None
            result = verify_v1_freeze(
                Path(args.repository_root),
                external_anchor=anchor,
                anchor_key=key,
            )
        elif args.command == "check-package":
            result = validate_package(read_json(Path(args.package)))
            result = {"status": "accepted", "recording_id": result["recording_id"], "package_id": result["package_id"]}
        elif args.command == "make-package":
            repository_root = Path(args.repository_root)
            key = _external_key(args.key_file, repository_root)
            custody_path = require_external_path(Path(args.custody_record), repository_root, "custody mapping")
            custody = verify_envelope(read_json(custody_path), key, "custody mapping")
            made = create_blind_package(
                custody,
                Path(args.video),
                Path(args.output_dir),
                Path(args.repository_root),
            )
            result = {
                "status": "created",
                "recording_id": made["package"]["recording_id"],
                "package_id": made["package"]["package_id"],
                "package_sha256": made["package_sha256"],
                "neutral_video_filename": made["package"]["video"]["filename"],
            }
        elif args.command == "assign-reviewers":
            repository_root = Path(args.repository_root)
            key = _external_key(args.key_file, repository_root)
            reviewers = validate_reviewer_catalog(
                verify_envelope(
                    read_json(require_external_path(Path(args.reviewers), repository_root, "reviewer catalog")),
                    key,
                    "reviewer catalog",
                )
            )
            registry_path = require_external_path(Path(args.dataset_registry), repository_root, "dataset registry")
            registry_payload = verify_envelope(read_json(registry_path), key, "prospective dataset registry")
            registry_records = validate_dataset_registry(registry_payload)
            recordings = [
                {
                    "recording_id": rid,
                    "participant_id": record["participant_id"],
                    "exercise_id": record["exercise_id"],
                    "package_sha256": record["package_sha256"],
                }
                for rid, record in registry_records.items()
                if record["split"] == args.split
            ]
            plan = create_assignment_plan(
                recordings,
                reviewers,
                args.split,
                assigned_at=args.assigned_at,
                expires_at=args.expires_at,
            )
            destination = require_external_path(Path(args.output), repository_root, "assignment plan")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(canonical_json(sign_envelope(plan, key)))
            result = {
                "status": "created",
                "assignment_count": len(plan["assignments"]),
                "recording_count": len({a["recording_id"] for a in plan["assignments"]}),
                "double_review_count": len({
                    a["recording_id"] for a in plan["assignments"] if a["double_review_required"]
                }),
            }
        elif args.command == "assign-adjudicator":
            repository_root = Path(args.repository_root)
            key = _external_key(args.key_file, repository_root)
            reviewers_path = require_external_path(Path(args.reviewers), repository_root, "reviewer catalog")
            custody_path = require_external_path(Path(args.custody_record), repository_root, "custody mapping")
            package_path = require_external_path(Path(args.package), repository_root, "annotation package")
            submissions_dir = require_external_path(Path(args.submissions), repository_root, "reviewer submissions")
            reviewers = validate_reviewer_catalog(
                verify_envelope(read_json(reviewers_path), key, "reviewer catalog")
            )
            custody = verify_envelope(read_json(custody_path), key, "custody mapping")
            package = validate_package(read_json(package_path))
            package_hash = hashlib.sha256(package_path.read_bytes()).hexdigest()
            if package["recording_id"] != custody.get("recording_id"):
                raise Refusal("package and custody recording identities differ")
            submissions = [
                verify_envelope(read_json(path), key, "reviewer submission")
                for path in sorted(submissions_dir.glob("*.json"))
            ]
            prior_ids = {submission.get("authenticated_actor_id") for submission in submissions}
            if len(prior_ids) < 2 or None in prior_ids:
                raise Refusal("adjudication requires two distinct authenticated prior reviewers")
            if any(
                submission.get("recording_id") != package["recording_id"]
                or submission.get("exercise_id") != package["exercise_id"]
                or submission.get("package_sha256") != package_hash
                for submission in submissions
            ):
                raise Refusal("prior review submissions do not match this recording/package")
            assignment = create_adjudication_assignment(
                {
                    "recording_id": package["recording_id"],
                    "participant_id": custody["participant_id"],
                    "exercise_id": package["exercise_id"],
                    "package_sha256": package_hash,
                },
                reviewers,
                prior_ids,
                custody["split"],
                assigned_at=args.assigned_at,
                expires_at=args.expires_at,
            )
            destination = require_external_path(Path(args.output), repository_root, "adjudication assignment")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(canonical_json(sign_envelope(assignment, key)))
            result = {
                "status": "created",
                "recording_id": assignment["recording_id"],
                "reviewer_id": assignment["reviewer_id"],
                "role": assignment["role"],
            }
        elif args.command == "validate-truth":
            repository_root = Path(args.repository_root)
            key = _external_key(args.key_file, repository_root)
            package_path = require_external_path(Path(args.package), repository_root, "annotation package")
            video_path = require_external_path(Path(args.video), repository_root, "annotation video")
            custody_path = require_external_path(Path(args.custody), repository_root, "custody mapping")
            reviewers_path = require_external_path(Path(args.reviewers), repository_root, "reviewer catalog")
            assignments_path = require_external_path(Path(args.assignments), repository_root, "assignment plan")
            dataset_registry_path = require_external_path(
                Path(args.dataset_registry), repository_root, "prospective dataset registry"
            )
            submissions_dir = require_external_path(Path(args.submissions), repository_root, "reviewer submissions")
            adjudication_path = require_external_path(Path(args.adjudication), repository_root, "adjudication") if args.adjudication else None
            submission_files = sorted(submissions_dir.glob("*.json"))
            if not submission_files:
                raise Refusal("no signed reviewer submissions were provided")
            result = validate_ground_truth_bundle(
                package_path=package_path,
                video_path=video_path,
                custody_envelope=read_json(custody_path),
                reviewer_envelope=read_json(reviewers_path),
                assignment_envelope=read_json(assignments_path),
                dataset_registry_envelope=read_json(dataset_registry_path),
                submission_envelopes=[read_json(path) for path in submission_files],
                adjudication_envelope=read_json(adjudication_path) if adjudication_path else None,
                custodian_key=key,
                repository_root=repository_root,
            )
        else:
            spec = read_json(Path(args.spec))
            endpoint = os.environ.get(args.endpoint_env) if args.endpoint_env else None
            token = os.environ.get(args.token_env) if args.token_env else None
            sink = HttpAppendOnlyAuditSink(endpoint, token) if endpoint or token else None
            if bool(endpoint) != bool(token):
                raise Refusal("both external audit endpoint and token environment variables are required")
            result = reserve_test_run(
                spec,
                state_dir=Path(args.state_dir),
                audit_log=Path(args.audit_log),
                repository_root=Path(spec["repository_root"]),
                custodian_key=_external_key(args.key_file, Path(spec["repository_root"])),
                external_sink=sink,
            )
        print(json.dumps(result, indent=2, sort_keys=True))
        return 0
    except Refusal as exc:
        print(f"REFUSED: {exc}", file=sys.stderr)
        return 3
    except (OSError, KeyError, TypeError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
