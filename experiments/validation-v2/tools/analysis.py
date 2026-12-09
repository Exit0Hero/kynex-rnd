"""Pre-specified participant-clustered paired analysis helpers."""

from __future__ import annotations

import random
import math
from statistics import NormalDist
from collections.abc import Callable, Sequence
from typing import TypeVar

T = TypeVar("T")


def paired_cluster_bootstrap(
    clusters: Sequence[T],
    paired_difference: Callable[[Sequence[T]], float],
    *,
    resamples: int = 10_000,
    seed: int,
    confidence: float = 0.95,
) -> dict[str, float | int]:
    """Resample participants as whole clusters; candidate and baseline stay paired."""
    if not clusters:
        raise ValueError("at least one participant cluster is required")
    if resamples < 1:
        raise ValueError("resamples must be positive")
    if not 0 < confidence < 1:
        raise ValueError("confidence must be between zero and one")
    observed = float(paired_difference(clusters))
    rng = random.Random(seed)
    samples = sorted(
        float(paired_difference([clusters[rng.randrange(len(clusters))] for _ in clusters]))
        for _ in range(resamples)
    )
    alpha = (1 - confidence) / 2
    lower = samples[max(0, int(alpha * resamples))]
    upper = samples[min(resamples - 1, int((1 - alpha) * resamples) - 1)]
    return {
        "participants": len(clusters),
        "resamples": resamples,
        "seed": seed,
        "confidence": confidence,
        "estimate": observed,
        "lower": lower,
        "upper": upper,
    }


def holm_adjust(p_values: Sequence[float]) -> list[float]:
    """Holm step-down adjusted p-values, returned in original comparison order."""
    if any(not 0 <= p <= 1 for p in p_values):
        raise ValueError("p-values must be within [0, 1]")
    n = len(p_values)
    order = sorted(range(n), key=p_values.__getitem__)
    adjusted = [0.0] * n
    running = 0.0
    for rank, index in enumerate(order):
        running = max(running, (n - rank) * p_values[index])
        adjusted[index] = min(1.0, running)
    return adjusted


def paired_cluster_sample_size(
    cluster_sd: float,
    minimal_effect: float,
    *,
    alpha: float = 0.05,
    power: float = 0.8,
    attrition: float = 0.0,
) -> int:
    """Normal-approximation planning aid; inputs must come from an independent pilot."""
    if cluster_sd <= 0 or minimal_effect <= 0:
        raise ValueError("cluster SD and minimal effect must be positive")
    if not 0 < alpha < 1 or not 0 < power < 1 or not 0 <= attrition < 1:
        raise ValueError("invalid alpha, power, or attrition")
    z_alpha = NormalDist().inv_cdf(1 - alpha / 2)
    z_power = NormalDist().inv_cdf(power)
    complete = math.ceil(((z_alpha + z_power) * cluster_sd / minimal_effect) ** 2)
    return math.ceil(complete / (1 - attrition))


def match_repetitions(
    truth: Sequence[dict],
    engine: Sequence[dict],
    tolerance_ms: int,
) -> dict[str, object]:
    """Apply the versioned inclusive midpoint rule to already validated intervals."""
    if isinstance(tolerance_ms, bool) or not isinstance(tolerance_ms, int) or tolerance_ms < 0:
        raise ValueError("tolerance_ms must be a non-negative integer")
    for row in truth:
        if (
            isinstance(row.get("start_ms"), bool)
            or not isinstance(row.get("start_ms"), int)
            or isinstance(row.get("end_ms"), bool)
            or not isinstance(row.get("end_ms"), int)
            or row["start_ms"] < 0
            or row["end_ms"] <= row["start_ms"]
        ):
            raise ValueError("invalid truth interval")
    order_truth = sorted(range(len(truth)), key=lambda index: (truth[index]["start_ms"], truth[index]["end_ms"]))
    if any(truth[right]["start_ms"] < truth[left]["end_ms"] for left, right in zip(order_truth, order_truth[1:])):
        raise ValueError("truth intervals overlap")
    for row in engine:
        if (
            isinstance(row.get("start_ms"), bool)
            or not isinstance(row.get("start_ms"), int)
            or isinstance(row.get("end_ms"), bool)
            or not isinstance(row.get("end_ms"), int)
            or row["end_ms"] <= row["start_ms"]
        ):
            raise ValueError("invalid engine interval")
    midpoint = lambda row: (row["start_ms"] + row["end_ms"]) / 2
    used_truth: set[int] = set()
    pairs: list[tuple[int, int]] = []
    ignored = 0
    engine_order = sorted(range(len(engine)), key=lambda index: (midpoint(engine[index]), index))
    for engine_index in engine_order:
        event = engine[engine_index]
        center = midpoint(event)
        candidates: list[tuple[float, int]] = []
        hits_incomplete = False
        for truth_index, rep in enumerate(truth):
            if center < rep["start_ms"] - tolerance_ms or center > rep["end_ms"] + tolerance_ms:
                continue
            truth_side, engine_side = rep.get("side"), event.get("side")
            if truth_side not in (None, "both") and engine_side not in (None, truth_side):
                continue
            if not rep.get("completed", True):
                hits_incomplete = True
            elif truth_index not in used_truth:
                candidates.append((abs(center - midpoint(rep)), truth_index))
        if candidates:
            _, truth_index = min(candidates)
            used_truth.add(truth_index)
            pairs.append((truth_index, engine_index))
        elif hits_incomplete:
            ignored += 1
    completed = sum(1 for row in truth if row.get("completed", True))
    true_positive = len(pairs)
    return {
        "tp": true_positive,
        "fp": len(engine) - true_positive - ignored,
        "fn": completed - true_positive,
        "ignored": ignored,
        "pairs": pairs,
    }
