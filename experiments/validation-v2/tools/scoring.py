"""Fail-closed adapter that validates every truth bundle before calling a scorer."""

from __future__ import annotations

from collections.abc import Callable, Sequence
from typing import Any

from .custody import validate_ground_truth_bundle


def validate_all_before_scoring(
    bundles: Sequence[dict[str, Any]],
    score: Callable[[dict[str, Any]], Any],
) -> list[Any]:
    """Validate the complete batch first; invalid truth means the scorer is never invoked."""
    validated = [validate_ground_truth_bundle(**bundle) for bundle in bundles]
    return [score(truth) for truth in validated]
