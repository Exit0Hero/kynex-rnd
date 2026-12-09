"""Synthetic-only adversarial tests for validation infrastructure v2."""

from __future__ import annotations

import json
import multiprocessing
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from tools.common import (
    Refusal,
    canonical_json,
    read_json,
    sha256_bytes,
    sha256_file,
    sign_envelope,
    verify_v1_freeze,
)
from tools.custody import (
    create_adjudication_assignment,
    create_assignment_plan,
    create_blind_package,
    validate_assignment_plan,
    validate_ground_truth_bundle,
    validate_package,
    validate_reviewer_catalog,
)
from tools.evaluation import read_audit_chain, reserve_test_run, verify_engine_checkout
from tools.analysis import holm_adjust, match_repetitions, paired_cluster_bootstrap, paired_cluster_sample_size
from tools.scoring import validate_all_before_scoring

NOW = "2026-12-09T12:00:00+00:00"
KEY = b"synthetic-test-key-that-is-at-least-32-bytes"


def uid() -> str:
    return str(uuid.uuid4())


def _run_reservation_worker(args: tuple[dict, str, str, str]) -> str:
    spec, state_dir, audit_log, root = args
    try:
        reserve_test_run(
            spec,
            state_dir=Path(state_dir),
            audit_log=Path(audit_log),
            repository_root=Path(root),
            custodian_key=KEY,
            external_sink=SyntheticAuditSink(),
        )
        return "reserved"
    except Refusal as exc:
        return f"refused:{exc}"


class SyntheticAuditSink:
    """Test double; never used for an actual prospective run."""

    def append(self, event: dict, idempotency_key: str) -> None:
        if not event.get("run_id") or event["run_id"] != idempotency_key:
            raise AssertionError("synthetic audit event missing idempotent run ID")


def make_reviewer(reviewer_id: str | None = None, identity_token: str | None = None, role: str = "annotator") -> dict:
    return {
        "reviewer_id": reviewer_id or uid(),
        "reviewer_kind": "human",
        "identity_token": identity_token or uuid.uuid4().hex + uuid.uuid4().hex,
        "identity_verified": True,
        "role": role,
        "eligible": True,
        "conflict_of_interest": False,
        "engine_developer": False,
        "prediction_exposure": False,
        "registered_at": "2026-12-01T00:00:00+00:00",
        "expires_at": "2027-12-01T00:00:00+00:00",
        "excluded_participant_ids": [],
        "declarations": {
            "no_engine_development": True,
            "no_prediction_exposure": True,
            "no_conflict": True,
        },
    }


def make_assignment(
    recording_id: str,
    reviewer: dict,
    package_hash: str,
    *,
    double: bool,
    participant_id: str | None = None,
) -> dict:
    return {
        "assignment_id": uid(),
        "recording_id": recording_id,
        "participant_id": participant_id or uid(),
        "reviewer_id": reviewer["reviewer_id"],
        "role": reviewer["role"],
        "exercise_id": "squat",
        "split": "prospective-test",
        "package_sha256": package_hash,
        "assigned_at": "2026-12-05T00:00:00+00:00",
        "expires_at": "2026-12-20T00:00:00+00:00",
        "double_review_required": double,
    }


def make_submission(assignment: dict, package: dict, *, video_hash: str, rep_start: int = 100) -> dict:
    return {
        "schema_version": "2.0",
        "submission_id": uid(),
        "assignment_id": assignment["assignment_id"],
        "authenticated_actor_id": assignment["reviewer_id"],
        "recording_id": package["recording_id"],
        "exercise_id": package["exercise_id"],
        "exercise_confirmed": True,
        "package_sha256": assignment["package_sha256"],
        "video_sha256": video_hash,
        "reviewed_at": NOW,
        "declarations": {
            "no_engine_development": True,
            "no_prediction_exposure": True,
            "no_conflict": True,
        },
        "faults_outside_reps": "none",
        "reps": [{
            "index": 1,
            "start_ms": rep_start,
            "end_ms": 500,
            "side": "left",
            "completed": True,
            "end_position_reached": "yes",
            "form_fault": "no",
            "notes": "",
        }],
    }


class PackageTests(unittest.TestCase):
    def test_blind_package_uses_opaque_neutral_identity_and_drops_source_labels(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            repo = root / "repo"
            repo.mkdir()
            secure = root / "custodian"
            secure.mkdir()
            source = secure / "subject_023_squat_bad_front.mp4"
            source.write_bytes(b"synthetic video bytes")
            rid = uid()
            record = {
                "recording_id": rid,
                "dataset_id": uid(),
                "participant_id": uid(),
                "source_path": str(source),
                "video_sha256": sha256_file(source),
                "duration_ms": 1000,
                "exercise_id": "squat",
                "split": "prospective-test",
                "participant_registered_at": "2026-12-01T00:00:00+00:00",
            }
            output = secure / "annotator"
            created = create_blind_package(record, source, output, repo, duration_probe=lambda _: 1000)
            text = created["path"].read_text(encoding="utf-8").lower()
            self.assertNotIn("subject_023", text)
            self.assertNotIn("bad", text)
            self.assertNotIn("good", text)
            self.assertRegex(created["package"]["video"]["filename"], r"^clip-[0-9a-f]{32}\.mp4$")
            self.assertEqual(created["package"]["recording_id"], rid)

    def test_package_rejects_quality_label_and_unnecessary_metadata(self) -> None:
        package = {
            "schema_version": "2.0", "package_id": uid(), "recording_id": uid(), "exercise_id": "squat",
            "duration_ms": 1000, "video": {"filename": "clip-" + "a" * 32 + ".mp4", "sha256": "a" * 64, "duration_ms": 1000},
            "instructions": {"exercise_prompt": "good squat", "annotation_prompt": "annotate movement"},
        }
        with self.assertRaisesRegex(Refusal, "quality label"):
            validate_package(package)
        package["instructions"]["exercise_prompt"] = "Describe movement"
        package["dataset_label_note"] = "Do not use source labels"
        with self.assertRaisesRegex(Refusal, "prohibited metadata"):
            validate_package(package)


class ReviewerAndTruthTests(unittest.TestCase):
    def _fixture(self, *, double: bool = True):
        root = Path(tempfile.mkdtemp())
        repo = root / "repo"
        repo.mkdir()
        vault = root / "custodian"
        vault.mkdir()
        video = vault / "opaque-source.mp4"
        video.write_bytes(b"synthetic prospective media bytes")
        package = {
            "schema_version": "2.0",
            "package_id": uid(),
            "recording_id": uid(),
            "exercise_id": "squat",
            "duration_ms": 1000,
            "video": {
                "filename": "clip-" + "b" * 32 + ".mp4",
                "sha256": sha256_file(video),
                "duration_ms": 1000,
            },
            "instructions": {"exercise_prompt": "Describe movement", "annotation_prompt": "Mark observed events"},
        }
        package_path = vault / "package.json"
        package_path.write_bytes(canonical_json(package))
        package_video = vault / package["video"]["filename"]
        package_video.write_bytes(video.read_bytes())
        reviewers = [make_reviewer(), make_reviewer()] if double else [make_reviewer()]
        participant_id = uid()
        assignments = [
            make_assignment(
                package["recording_id"], r, sha256_file(package_path), double=double, participant_id=participant_id
            )
            for r in reviewers
        ]
        custody = {
            "schema_version": "2.0",
            "dataset_id": uid(),
            "recording_id": package["recording_id"],
            "participant_id": participant_id,
            "participant_registered_at": "2026-12-01T00:00:00+00:00",
            "first_engine_exposure_at": None,
            "source_path": str(video),
            "video_sha256": sha256_file(video),
            "duration_ms": 1000,
            "exercise_id": "squat",
            "split": "prospective-test",
        }
        registry = {
            "schema_version": "2.0",
            "dataset_id": custody["dataset_id"],
            "registrations": [{
                "recording_id": package["recording_id"],
                "participant_id": participant_id,
                "exercise_id": "squat",
                "split": "prospective-test",
                "package_sha256": sha256_file(package_path),
                "registered_at": custody["participant_registered_at"],
                "first_engine_exposure_at": None,
            }],
        }
        return root, repo, video, package, package_path, reviewers, assignments, custody, registry, package_video

    def _bundle(self, f, *, submissions=None, adjudication=None, tamper_submission=False):
        root, repo, video, package, package_path, reviewers, assignments, custody, registry, package_video = f
        reviewer_catalog = {"schema_version": "2.0", "reviewers": reviewers}
        assignment_plan = {"schema_version": "2.0", "assignments": assignments}
        submissions = submissions or [
            make_submission(a, package, video_hash=sha256_file(video)) for a in assignments if a["role"] == "annotator"
        ]
        adjudication = adjudication or {
            "recording_id": package["recording_id"],
            "exercise_id": package["exercise_id"],
            "method": "agreement",
            "source_submission_sha256s": sorted(sha256_bytes(canonical_json(s)) for s in submissions),
            "reviewer_confirmations": sorted(s["authenticated_actor_id"] for s in submissions),
            "authenticated_actor_ids": sorted(s["authenticated_actor_id"] for s in submissions),
        }
        envelopes = [sign_envelope(s, KEY) for s in submissions]
        if tamper_submission:
            envelopes[0]["payload"]["video_sha256"] = "f" * 64
        return validate_ground_truth_bundle(
            package_path=package_path,
            video_path=package_video,
            custody_envelope=sign_envelope(custody, KEY),
            reviewer_envelope=sign_envelope(reviewer_catalog, KEY),
            assignment_envelope=sign_envelope(assignment_plan, KEY),
            dataset_registry_envelope=sign_envelope(registry, KEY),
            submission_envelopes=envelopes,
            adjudication_envelope=sign_envelope(adjudication, KEY) if adjudication else None,
            custodian_key=KEY,
            repository_root=repo,
            duration_probe=lambda _: 1000,
        )

    def test_valid_double_review_and_agreement_is_accepted(self) -> None:
        fixture = self._fixture(double=True)
        try:
            result = self._bundle(fixture)
            self.assertEqual(result["truth_source"], "independent-manual")
            self.assertEqual(len(result["reps"]), 1)
            self.assertEqual(result["duration_ms"], 1000)
        finally:
            shutil.rmtree(fixture[0])

    def test_wrong_actual_video_hash_is_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            fixture[2].write_bytes(b"tampered synthetic video")
            with self.assertRaisesRegex(Refusal, "SHA-256"):
                self._bundle(fixture)
        finally:
            shutil.rmtree(fixture[0])

    def test_mismatched_recording_id_is_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            fixture[7]["recording_id"] = uid()
            with self.assertRaisesRegex(Refusal, "recording identity|participant registration"):
                self._bundle(fixture)
        finally:
            shutil.rmtree(fixture[0])

    def test_unauthorized_reviewer_is_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            submissions = [
                make_submission(a, fixture[3], video_hash=sha256_file(fixture[2]))
                for a in fixture[6] if a["role"] == "annotator"
            ]
            submissions[0]["authenticated_actor_id"] = uid()
            with self.assertRaisesRegex(Refusal, "unauthorized"):
                self._bundle(fixture, submissions=submissions)
        finally:
            shutil.rmtree(fixture[0])

    def test_duplicate_reviewer_identity_token_is_rejected(self) -> None:
        reviewer = make_reviewer()
        duplicate = make_reviewer(identity_token=reviewer["identity_token"])
        with self.assertRaisesRegex(Refusal, "duplicate verified human identity"):
            validate_reviewer_catalog({"schema_version": "2.0", "reviewers": [reviewer, duplicate]})

    def test_duplicate_reviewer_id_is_rejected(self) -> None:
        reviewer = make_reviewer()
        duplicate = make_reviewer(reviewer_id=reviewer["reviewer_id"])
        with self.assertRaisesRegex(Refusal, "duplicate reviewer identity"):
            validate_reviewer_catalog({"schema_version": "2.0", "reviewers": [reviewer, duplicate]})

    def test_assignment_generator_enforces_random_double_coverage_and_conflicts(self) -> None:
        reviewers = [make_reviewer() for _ in range(3)]
        reviewer_map = {r["reviewer_id"]: r for r in reviewers}
        records = [
            {"recording_id": uid(), "participant_id": uid(), "exercise_id": "squat", "package_sha256": "a" * 64}
            for _ in range(5)
        ]
        reviewer_map[reviewers[0]["reviewer_id"]]["excluded_participant_ids"] = [records[0]["participant_id"]]
        plan = create_assignment_plan(
            records, reviewer_map, "prospective-test",
            assigned_at="2026-12-05T00:00:00+00:00",
            expires_at="2026-12-20T00:00:00+00:00",
        )
        checked = validate_assignment_plan(plan, reviewer_map, "prospective-test")
        double_recordings = {
            a["recording_id"] for a in checked if a["double_review_required"]
        }
        self.assertEqual(len(double_recordings), 1)
        for recording_id in double_recordings:
            rows = [a for a in checked if a["recording_id"] == recording_id]
            self.assertEqual(len({a["reviewer_id"] for a in rows}), 2)
        self.assertNotIn(
            reviewers[0]["reviewer_id"],
            {a["reviewer_id"] for a in checked if a["recording_id"] == records[0]["recording_id"]},
        )

    def test_missing_double_review_is_rejected(self) -> None:
        reviewer = make_reviewer()
        rid = uid()
        assignment = make_assignment(rid, reviewer, "a" * 64, double=True)
        with self.assertRaisesRegex(Refusal, "missing its required double review"):
            validate_assignment_plan(
                {"schema_version": "2.0", "assignments": [assignment]},
                {reviewer["reviewer_id"]: reviewer},
                "prospective-test",
            )

    def test_assignment_plan_requires_at_least_twenty_percent_double_review(self) -> None:
        reviewers = [make_reviewer() for _ in range(5)]
        assignments = [
            make_assignment(uid(), reviewer, "a" * 64, double=False)
            for reviewer in reviewers
        ]
        with self.assertRaisesRegex(Refusal, "double review covers"):
            validate_assignment_plan(
                {"schema_version": "2.0", "assignments": assignments},
                {reviewer["reviewer_id"]: reviewer for reviewer in reviewers},
                "prospective-test",
            )

    def test_invalid_adjudication_and_review_disagreement_are_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            submissions = [
                make_submission(a, fixture[3], video_hash=sha256_file(fixture[2]), rep_start=100 + i * 10)
                for i, a in enumerate(fixture[6])
            ]
            with self.assertRaisesRegex(Refusal, "reviewers disagree"):
                self._bundle(fixture, submissions=submissions)
        finally:
            shutil.rmtree(fixture[0])

    def test_third_party_adjudication_requires_a_distinct_assigned_adjudicator(self) -> None:
        fixture = self._fixture(double=True)
        try:
            video, package, package_path, reviewers, assignments, custody = (
                fixture[2], fixture[3], fixture[4], fixture[5], fixture[6], fixture[7]
            )
            adjudicator = make_reviewer(role="adjudicator")
            reviewers.append(adjudicator)
            adjudicator_assignment = create_adjudication_assignment(
                {
                    "recording_id": package["recording_id"],
                    "participant_id": custody["participant_id"],
                    "exercise_id": package["exercise_id"],
                    "package_sha256": sha256_file(package_path),
                },
                {r["reviewer_id"]: r for r in reviewers},
                {a["reviewer_id"] for a in assignments},
                "prospective-test",
                assigned_at="2026-12-05T00:00:00+00:00",
                expires_at="2026-12-20T00:00:00+00:00",
            )
            assignments.append(adjudicator_assignment)
            submissions = [
                make_submission(a, package, video_hash=sha256_file(video), rep_start=100 + index * 10)
                for index, a in enumerate(assignments[:2])
            ]
            adjudication = {
                "recording_id": package["recording_id"],
                "exercise_id": package["exercise_id"],
                "method": "third_party",
                "source_submission_sha256s": sorted(sha256_bytes(canonical_json(s)) for s in submissions),
                "adjudicator_id": adjudicator["reviewer_id"],
                "authenticated_actor_id": adjudicator["reviewer_id"],
                "adjudicated_at": NOW,
                "declarations": {
                    "no_engine_development": True,
                    "no_prediction_exposure": True,
                    "no_conflict": True,
                },
                "result": {"faults_outside_reps": "none", "reps": submissions[0]["reps"]},
            }
            result = self._bundle(fixture, submissions=submissions, adjudication=adjudication)
            self.assertEqual(result["truth_source"], "independent-manual")
        finally:
            shutil.rmtree(fixture[0])

    def test_scoring_callback_is_never_called_before_all_truth_is_validated(self) -> None:
        fixture = self._fixture(double=True)
        try:
            _, repo, video, package, package_path, reviewers, assignments, custody, registry, package_video = fixture
            submissions = [
                make_submission(a, package, video_hash=sha256_file(video))
                for a in assignments
            ]
            adjudication = {
                "recording_id": package["recording_id"],
                "exercise_id": package["exercise_id"],
                "method": "agreement",
                "source_submission_sha256s": sorted(sha256_bytes(canonical_json(s)) for s in submissions),
                "reviewer_confirmations": sorted(s["authenticated_actor_id"] for s in submissions),
                "authenticated_actor_ids": sorted(s["authenticated_actor_id"] for s in submissions),
            }
            custody_envelope = sign_envelope(custody, KEY)
            custody_envelope["payload"]["video_sha256"] = "0" * 64
            bundle = {
                "package_path": package_path,
                "video_path": package_video,
                "custody_envelope": custody_envelope,
                "reviewer_envelope": sign_envelope({"schema_version": "2.0", "reviewers": reviewers}, KEY),
                "assignment_envelope": sign_envelope({"schema_version": "2.0", "assignments": assignments}, KEY),
                "dataset_registry_envelope": sign_envelope(registry, KEY),
                "submission_envelopes": [sign_envelope(s, KEY) for s in submissions],
                "adjudication_envelope": sign_envelope(adjudication, KEY),
                "custodian_key": KEY,
                "repository_root": repo,
                "duration_probe": lambda _: 1000,
            }
            called: list[dict] = []
            with self.assertRaisesRegex(Refusal, "signature"):
                validate_all_before_scoring([bundle], lambda truth: called.append(truth))
            self.assertEqual(called, [])
        finally:
            shutil.rmtree(fixture[0])

    def test_scoring_callback_receives_only_validated_normalized_truth(self) -> None:
        fixture = self._fixture(double=True)
        try:
            _, repo, video, package, package_path, reviewers, assignments, custody, registry, package_video = fixture
            submissions = [
                make_submission(a, package, video_hash=sha256_file(video))
                for a in assignments
            ]
            adjudication = {
                "recording_id": package["recording_id"],
                "exercise_id": package["exercise_id"],
                "method": "agreement",
                "source_submission_sha256s": sorted(sha256_bytes(canonical_json(s)) for s in submissions),
                "reviewer_confirmations": sorted(s["authenticated_actor_id"] for s in submissions),
                "authenticated_actor_ids": sorted(s["authenticated_actor_id"] for s in submissions),
            }
            bundle = {
                "package_path": package_path,
                "video_path": package_video,
                "custody_envelope": sign_envelope(custody, KEY),
                "reviewer_envelope": sign_envelope({"schema_version": "2.0", "reviewers": reviewers}, KEY),
                "assignment_envelope": sign_envelope({"schema_version": "2.0", "assignments": assignments}, KEY),
                "dataset_registry_envelope": sign_envelope(registry, KEY),
                "submission_envelopes": [sign_envelope(s, KEY) for s in submissions],
                "adjudication_envelope": sign_envelope(adjudication, KEY),
                "custodian_key": KEY,
                "repository_root": repo,
                "duration_probe": lambda _: 1000,
            }
            scores = validate_all_before_scoring(
                [bundle],
                lambda truth: (truth["truth_source"], truth["recording_id"]),
            )
            self.assertEqual(scores, [("independent-manual", package["recording_id"])])
        finally:
            shutil.rmtree(fixture[0])

    def test_package_hash_mismatch_is_rejected_before_scoring(self) -> None:
        fixture = self._fixture(double=True)
        try:
            fixture[4].write_bytes(fixture[4].read_bytes() + b" ")
            with self.assertRaisesRegex(Refusal, "package digest"):
                self._bundle(fixture)
        finally:
            shutil.rmtree(fixture[0])

    def test_overlapping_and_invalid_rep_timestamps_are_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            submission = make_submission(fixture[6][0], fixture[3], video_hash=sha256_file(fixture[2]))
            submission["reps"] = [
                {"index": 1, "start_ms": 100, "end_ms": 600, "side": None, "completed": True,
                 "end_position_reached": "yes", "form_fault": "no", "notes": ""},
                {"index": 2, "start_ms": 500, "end_ms": 700, "side": None, "completed": True,
                 "end_position_reached": "yes", "form_fault": "no", "notes": ""},
            ]
            second = make_submission(fixture[6][1], fixture[3], video_hash=sha256_file(fixture[2]))
            with self.assertRaisesRegex(Refusal, "overlap"):
                self._bundle(fixture, submissions=[submission, second], adjudication=None)
        finally:
            shutil.rmtree(fixture[0])

    def test_package_or_custody_signature_tampering_is_rejected(self) -> None:
        fixture = self._fixture(double=False)
        try:
            root, repo, video, package, package_path, reviewers, assignments, custody, registry, package_video = fixture
            bad = sign_envelope(custody, KEY)
            bad["payload"]["exercise_id"] = "lunge"
            with self.assertRaisesRegex(Refusal, "signature"):
                validate_ground_truth_bundle(
                    package_path=package_path,
                    video_path=package_video,
                    custody_envelope=bad,
                    reviewer_envelope=sign_envelope({"schema_version": "2.0", "reviewers": reviewers}, KEY),
                    assignment_envelope=sign_envelope({"schema_version": "2.0", "assignments": assignments}, KEY),
                    dataset_registry_envelope=sign_envelope(registry, KEY),
                    submission_envelopes=[],
                    adjudication_envelope=None,
                    custodian_key=KEY,
                    repository_root=repo,
                    duration_probe=lambda _: 1000,
                )
        finally:
            shutil.rmtree(fixture[0])

    def test_tampered_truth_submission_signature_is_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            with self.assertRaisesRegex(Refusal, "signature"):
                self._bundle(fixture, tamper_submission=True)
        finally:
            shutil.rmtree(fixture[0])

    def test_out_of_duration_timestamp_is_rejected(self) -> None:
        fixture = self._fixture(double=True)
        try:
            submissions = [
                make_submission(a, fixture[3], video_hash=sha256_file(fixture[2]))
                for a in fixture[6]
            ]
            submissions[0]["reps"][0]["end_ms"] = 1001
            with self.assertRaisesRegex(Refusal, "outside video duration"):
                self._bundle(fixture, submissions=submissions)
        finally:
            shutil.rmtree(fixture[0])


class FreezeAndEngineTests(unittest.TestCase):
    def _git(self, repo: Path, *args: str) -> str:
        return subprocess.run(
            ["git", "-C", str(repo), *args],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        ).stdout.strip()

    def test_byte_exact_freeze_ancestry_and_tamper_rejection(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            repo = Path(temporary)
            (repo / "experiments/validation/manifest").mkdir(parents=True)
            frozen = repo / "experiments/validation/input.txt"
            frozen.write_bytes(b"fixed bytes\n")
            manifest = {
                "protocol": "v1",
                "frozen_at": NOW,
                "files": {"input.txt": sha256_file(frozen)},
            }
            manifest_path = repo / "experiments/validation/manifest/FREEZE.json"
            manifest_path.write_bytes(canonical_json(manifest))
            self._git(repo, "init")
            self._git(repo, "config", "user.email", "test@example.invalid")
            self._git(repo, "config", "user.name", "Synthetic Test")
            self._git(repo, "add", ".")
            self._git(repo, "commit", "-m", "freeze synthetic input")
            self._git(repo, "remote", "add", "origin", "https://example.invalid/research.git")
            result = verify_v1_freeze(repo)
            self.assertEqual(result["verified_frozen_files"], 1)
            self.assertFalse(result["external_anchor_verified"])
            anchor = sign_envelope(
                {
                    "repository": "https://example.invalid/research.git",
                    "freeze_commit": result["freeze_commit"],
                    "freeze_tree": result["freeze_tree"],
                    "manifest_sha256": result["manifest_sha256"],
                },
                KEY,
            )
            self.assertTrue(
                verify_v1_freeze(repo, external_anchor=anchor, anchor_key=KEY)["external_anchor_verified"]
            )
            frozen.write_bytes(b"tampered\n")
            with self.assertRaisesRegex(Refusal, "changed"):
                verify_v1_freeze(repo)

    def test_dirty_and_wrong_engine_checkout_are_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            repo = Path(temporary)
            (repo / "lib/motion/src").mkdir(parents=True)
            (repo / "lib/motion/src/index.ts").write_text("export {};\n", encoding="utf-8")
            self._git(repo, "init")
            self._git(repo, "config", "user.email", "test@example.invalid")
            self._git(repo, "config", "user.name", "Synthetic Test")
            self._git(repo, "add", ".")
            self._git(repo, "commit", "-m", "synthetic engine")
            commit = self._git(repo, "rev-parse", "HEAD")
            verify_engine_checkout(repo, commit)
            with self.assertRaisesRegex(Refusal, "mismatch"):
                verify_engine_checkout(repo, "0" * 40)
            (repo / "untracked.txt").write_text("x", encoding="utf-8")
            with self.assertRaisesRegex(Refusal, "dirty"):
                verify_engine_checkout(repo, commit)

    def test_modified_v1_inputs_are_not_needed_for_v2_but_actual_freeze_remains_immutable(self) -> None:
        repo = Path(__file__).resolve().parents[3]
        result = verify_v1_freeze(repo)
        self.assertEqual(result["protocol"], "v1")
        self.assertFalse(result["external_anchor_verified"])


class ReservationTests(unittest.TestCase):
    def _spec(self, root: Path) -> dict:
        validation_repo = root / "validation-repository"
        validation_repo.mkdir()
        artifacts = root / "artifacts"
        artifacts.mkdir()
        paths = {}
        for field in ("model_asset", "criteria", "registry", "pipeline", "engine_registry"):
            path = artifacts / f"{field}.dat"
            if field == "engine_registry":
                path.write_bytes(canonical_json({
                    "schema_version": "2.0",
                    "engines": [
                        {"name": "base", "role": "baseline", "commit": "1" * 40},
                        {"name": "candidate", "role": "candidate", "commit": "2" * 40},
                    ],
                }))
            elif field != "registry":
                path.write_bytes(f"synthetic-{field}".encode())
            paths[field] = path
        dataset_id = uid()
        registry_payload = {
            "schema_version": "2.0",
            "dataset_id": dataset_id,
            "registrations": [{
                "recording_id": uid(),
                "participant_id": uid(),
                "exercise_id": "squat",
                "split": "prospective-test",
                "package_sha256": "a" * 64,
                "registered_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
                "first_engine_exposure_at": None,
            }],
        }
        paths["registry"].write_bytes(canonical_json(sign_envelope(registry_payload, KEY)))
        engines = []
        for name, role, letter in (("base", "baseline", "1"), ("candidate", "candidate", "2")):
            checkout = root / name
            (checkout / "lib/motion/src").mkdir(parents=True)
            (checkout / "lib/motion/src/index.ts").write_text("export {};\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(checkout), "init"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            subprocess.run(["git", "-C", str(checkout), "config", "user.email", "test@example.invalid"], check=True)
            subprocess.run(["git", "-C", str(checkout), "config", "user.name", "Synthetic Test"], check=True)
            subprocess.run(["git", "-C", str(checkout), "add", "."], check=True)
            subprocess.run(["git", "-C", str(checkout), "commit", "-m", "synthetic engine"], check=True, stdout=subprocess.DEVNULL)
            commit = subprocess.run(["git", "-C", str(checkout), "rev-parse", "HEAD"], check=True, text=True, capture_output=True).stdout.strip()
            registry = json.loads(paths["engine_registry"].read_text(encoding="utf-8"))
            registry["engines"][0 if role == "baseline" else 1]["commit"] = commit
            paths["engine_registry"].write_bytes(canonical_json(registry))
            engines.append({"name": name, "role": role, "path": str(checkout), "expected_commit": commit})
        spec = {
            "split": "prospective-test",
            "dataset_id": dataset_id,
            "model_id": "synthetic-model",
            "model_asset_path": str(paths["model_asset"]),
            "model_asset_sha256": sha256_file(paths["model_asset"]),
            "criteria_path": str(paths["criteria"]),
            "criteria_sha256": sha256_file(paths["criteria"]),
            "registry_path": str(paths["registry"]),
            "registry_sha256": sha256_file(paths["registry"]),
            "pipeline_path": str(paths["pipeline"]),
            "pipeline_sha256": sha256_file(paths["pipeline"]),
            "engine_registry_path": str(paths["engine_registry"]),
            "engine_registry_sha256": sha256_file(paths["engine_registry"]),
            "repository_root": str(validation_repo),
            "engines": engines,
        }
        # Replace test pins with the actual synthetic engine commits.
        registry_doc = json.loads(paths["engine_registry"].read_text(encoding="utf-8"))
        for row, engine in zip(registry_doc["engines"], engines):
            row["commit"] = engine["expected_commit"]
        paths["engine_registry"].write_bytes(canonical_json(registry_doc))
        spec["engine_registry_sha256"] = sha256_file(paths["engine_registry"])
        return spec

    def test_reservation_binds_hashes_and_detects_audit_tampering(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            spec = self._spec(root)
            state = root / "external-state"
            audit = root / "external-audit" / "events.jsonl"
            validation_repo = Path(spec["repository_root"])
            event = reserve_test_run(
                spec, state_dir=state, audit_log=audit, repository_root=validation_repo,
                custodian_key=KEY,
                external_sink=SyntheticAuditSink(),
            )
            self.assertEqual(event["split"], "prospective-test")
            self.assertEqual(len(read_audit_chain(audit)), 1)
            with self.assertRaisesRegex(Refusal, "already reserved"):
                reserve_test_run(
                    spec, state_dir=state, audit_log=audit, repository_root=validation_repo,
                    custodian_key=KEY,
                    external_sink=SyntheticAuditSink(),
                )
            audit.write_bytes(audit.read_bytes().replace(b"prospective-test", b"modified-test"))
            with self.assertRaisesRegex(Refusal, "broken|hash mismatch"):
                read_audit_chain(audit)

    def test_test_reservation_requires_independent_audit_sink(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            spec = self._spec(root)
            validation_repo = Path(spec["repository_root"])
            with self.assertRaisesRegex(Refusal, "independently operated append-only audit sink"):
                reserve_test_run(
                    spec,
                    state_dir=root / "external-state",
                    audit_log=root / "external-audit" / "events.jsonl",
                    repository_root=validation_repo,
                    custodian_key=KEY,
                )

    def test_test_reservation_rejects_registry_exposed_before_first_run(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            spec = self._spec(root)
            registry_path = Path(spec["registry_path"])
            envelope = read_json(registry_path)
            envelope["payload"]["registrations"][0]["first_engine_exposure_at"] = datetime.now(
                timezone.utc
            ).isoformat()
            registry_path.write_bytes(canonical_json(sign_envelope(envelope["payload"], KEY)))
            spec["registry_sha256"] = sha256_file(registry_path)
            with self.assertRaisesRegex(Refusal, "already records engine exposure"):
                reserve_test_run(
                    spec,
                    state_dir=root / "external-state",
                    audit_log=root / "external-audit" / "events.jsonl",
                    repository_root=Path(spec["repository_root"]),
                    custodian_key=KEY,
                    external_sink=SyntheticAuditSink(),
                )

    def test_test_reservation_rejects_unsigned_registry(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            spec = self._spec(root)
            registry_path = Path(spec["registry_path"])
            envelope = read_json(registry_path)
            envelope["payload"]["registrations"][0]["exercise_id"] = "deadlift"
            registry_path.write_bytes(canonical_json(envelope))
            spec["registry_sha256"] = sha256_file(registry_path)
            with self.assertRaisesRegex(Refusal, "signature verification failed"):
                reserve_test_run(
                    spec,
                    state_dir=root / "external-state",
                    audit_log=root / "external-audit" / "events.jsonl",
                    repository_root=Path(spec["repository_root"]),
                    custodian_key=KEY,
                    external_sink=SyntheticAuditSink(),
                )

    def test_simultaneous_reservations_allow_exactly_one_synthetic_run(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            spec = self._spec(root)
            state = root / "external-state"
            audit = root / "external-audit" / "events.jsonl"
            args = (spec, str(state), str(audit), spec["repository_root"])
            with multiprocessing.get_context("spawn").Pool(8) as pool:
                outcomes = pool.map(_run_reservation_worker, [args] * 8)
            self.assertEqual(outcomes.count("reserved"), 1, outcomes)
            self.assertEqual(len(read_audit_chain(audit)), 1)


class StatisticalPlanTests(unittest.TestCase):
    def test_cluster_bootstrap_is_paired_deterministic_and_reports_participant_count(self) -> None:
        clusters = [
            {"participant": "opaque-1", "baseline": 0.6, "candidate": 0.7},
            {"participant": "opaque-2", "baseline": 0.7, "candidate": 0.8},
            {"participant": "opaque-3", "baseline": 0.8, "candidate": 0.9},
        ]
        difference = lambda sample: sum(row["candidate"] - row["baseline"] for row in sample) / len(sample)
        result = paired_cluster_bootstrap(clusters, difference, resamples=500, seed=13)
        self.assertEqual(result["participants"], 3)
        self.assertAlmostEqual(result["estimate"], 0.1)
        self.assertEqual(result, paired_cluster_bootstrap(clusters, difference, resamples=500, seed=13))

    def test_holm_adjustment_controls_familywise_order_and_caps(self) -> None:
        self.assertEqual(holm_adjust([0.01, 0.04, 0.03]), [0.03, 0.06, 0.06])
        self.assertEqual(holm_adjust([0.9, 0.8]), [1.0, 1.0])

    def test_midpoint_tolerance_boundaries_are_inclusive_and_one_to_one(self) -> None:
        target = [{"start_ms": 1000, "end_ms": 2000, "completed": True, "side": "left"}]
        lower = match_repetitions(target, [{"start_ms": 899, "end_ms": 901, "side": "left"}], 100)
        upper = match_repetitions(target, [{"start_ms": 2099, "end_ms": 2101, "side": "left"}], 100)
        self.assertEqual((lower["tp"], lower["fp"], lower["fn"]), (1, 0, 0))
        self.assertEqual((upper["tp"], upper["fp"], upper["fn"]), (1, 0, 0))
        duplicates = match_repetitions(target, [
            {"start_ms": 999, "end_ms": 1001, "side": "left"},
            {"start_ms": 1099, "end_ms": 1101, "side": "left"},
        ], 100)
        self.assertEqual((duplicates["tp"], duplicates["fp"], duplicates["fn"]), (1, 1, 0))

    def test_interval_matcher_rejects_overlapping_truth_and_invalid_engine_time(self) -> None:
        with self.assertRaisesRegex(ValueError, "overlap"):
            match_repetitions(
                [
                    {"start_ms": 0, "end_ms": 100, "completed": True},
                    {"start_ms": 99, "end_ms": 200, "completed": True},
                ],
                [],
                50,
            )
        with self.assertRaisesRegex(ValueError, "engine interval"):
            match_repetitions([], [{"start_ms": 4.5, "end_ms": 8}], 10)

    def test_sample_size_helper_requires_independent_pilot_inputs(self) -> None:
        self.assertGreater(paired_cluster_sample_size(0.2, 0.1, attrition=0.1), 0)
        with self.assertRaisesRegex(ValueError, "positive"):
            paired_cluster_sample_size(0, 0.1)


if __name__ == "__main__":
    unittest.main()
