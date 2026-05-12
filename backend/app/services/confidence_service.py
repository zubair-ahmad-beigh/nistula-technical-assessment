"""
Confidence Score Service.

Calculates a confidence score in [0.0, 1.0] for a drafted AI reply
and determines the downstream action directive.

Scoring model:
  - Base score set by query type (some query types are inherently more ambiguous)
  - Adjusted by message length and keyword density signals
  - Complaints always cap at 0.55 to force escalation
"""

from __future__ import annotations

import logging
import re

from app.config.settings import settings
from app.models.message_models import ActionType, QueryType

logger = logging.getLogger(__name__)


# ── Base score table ───────────────────────────────────────────────────────────
# Represents inherent confidence in the AI's ability to fully handle each type.

_BASE_SCORES: dict[QueryType, float] = {
    QueryType.PRE_SALES_AVAILABILITY: 0.92,
    QueryType.PRE_SALES_PRICING: 0.89,
    QueryType.POST_SALES_CHECKIN: 0.87,
    QueryType.SPECIAL_REQUEST: 0.75,
    QueryType.GENERAL_ENQUIRY: 0.78,
    QueryType.COMPLAINT: 0.45,   # Always escalated
}

# Regex patterns that reduce confidence (signal ambiguity or complexity)
_UNCERTAINTY_PATTERNS: list[str] = [
    r"\?\s*\?",          # Multiple question marks
    r"\bor\b.+\bor\b",  # Multiple OR conditions
    r"\b(unclear|not sure|maybe|perhaps|possibly)\b",
    r"\b(urgent|immediately|asap|emergency)\b",
    r"\blegal\b",
    r"\bpolice\b",
    r"\blawyer\b",
]

# Regex patterns that increase confidence (clear, well-scoped question)
_CLARITY_PATTERNS: list[str] = [
    r"\bplease\b",
    r"\bthank\b",
    r"\bbook\b",
    r"\bconfirm\b",
    r"\byes\b",
    r"\bno\b",
]


def compute_confidence(
    message_text: str,
    query_type: QueryType,
    drafted_reply: str,
) -> float:
    """
    Compute a normalised confidence score for the drafted reply.

    Args:
        message_text: Original guest message.
        query_type: Classified query type.
        drafted_reply: The AI-generated draft response.

    Returns:
        Float in [0.0, 1.0].
    """
    score = _BASE_SCORES.get(query_type, 0.70)
    text_lower = message_text.lower()

    # ── Penalty: uncertainty signals ──────────────────────────────────────
    penalty = sum(
        0.04
        for pattern in _UNCERTAINTY_PATTERNS
        if re.search(pattern, text_lower)
    )

    # ── Boost: clarity signals ────────────────────────────────────────────
    boost = sum(
        0.02
        for pattern in _CLARITY_PATTERNS
        if re.search(pattern, text_lower)
    )

    # ── Penalty: very short reply (likely fallback) ───────────────────────
    if len(drafted_reply) < 80:
        penalty += 0.10

    # ── Boost: reply references guest name (personalised) ─────────────────
    # Rough heuristic: first word of message is likely guest's first name
    first_name = message_text.split()[0] if message_text.split() else ""
    if first_name and first_name.lower() in drafted_reply.lower():
        boost += 0.02

    score = score + boost - penalty

    # ── Hard cap for complaints ────────────────────────────────────────────
    if query_type == QueryType.COMPLAINT:
        score = min(score, 0.55)

    # ── Clamp to valid range ───────────────────────────────────────────────
    score = round(max(0.0, min(1.0, score)), 4)

    logger.info(
        "Confidence score for %s: %.4f (base=%.2f, boost=%.2f, penalty=%.2f)",
        query_type.value,
        score,
        _BASE_SCORES.get(query_type, 0.70),
        boost,
        penalty,
    )
    return score


def determine_action(confidence_score: float, query_type: QueryType) -> ActionType:
    """
    Map a confidence score (and query type) to an action directive.

    Rules:
      - COMPLAINT always → escalate (regardless of score)
      - score > 0.85     → auto_send
      - 0.60–0.85        → agent_review
      - < 0.60           → escalate

    Args:
        confidence_score: Float in [0.0, 1.0].
        query_type: Classified query type.

    Returns:
        ActionType enum member.
    """
    if query_type == QueryType.COMPLAINT:
        logger.info("Action: ESCALATE (complaint query type)")
        return ActionType.ESCALATE

    if confidence_score > settings.AUTO_SEND_THRESHOLD:
        logger.info("Action: AUTO_SEND (score %.4f > %.2f)", confidence_score, settings.AUTO_SEND_THRESHOLD)
        return ActionType.AUTO_SEND

    if confidence_score >= settings.AGENT_REVIEW_THRESHOLD:
        logger.info("Action: AGENT_REVIEW (score %.4f in review band)", confidence_score)
        return ActionType.AGENT_REVIEW

    logger.info("Action: ESCALATE (score %.4f < %.2f)", confidence_score, settings.AGENT_REVIEW_THRESHOLD)
    return ActionType.ESCALATE
