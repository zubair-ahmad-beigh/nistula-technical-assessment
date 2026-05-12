"""
Query Classifier Service.

Classifies an incoming guest message into one of six canonical query types
using a multi-pass keyword matching strategy with intelligent fallback.

Classification pipeline:
  1. Complaint signals (highest priority – overrides all others)
  2. Special-request signals
  3. Post-sales / check-in signals
  4. Pre-sales availability signals
  5. Pre-sales pricing signals
  6. General enquiry (default fallback)
"""

from __future__ import annotations

import re
import logging
from app.models.message_models import QueryType

logger = logging.getLogger(__name__)


# ── Keyword dictionaries ───────────────────────────────────────────────────────
# Each value is a list of lowercase patterns (plain strings or regex fragments).
# Patterns are tested against the full lower-cased message text.

_PATTERNS: dict[QueryType, list[str]] = {
    QueryType.COMPLAINT: [
        r"\bcomplaint\b",
        r"\bdisappointed\b",
        r"\bunhappy\b",
        r"\bterrible\b",
        r"\bawful\b",
        r"\bnot working\b",
        r"\bbroken\b",
        r"\bdirty\b",
        r"\bunacceptable\b",
        r"\brefund\b",
        r"\bsick\b",
        r"\bdisgusting\b",
        r"\bno hot water\b",
        r"\bno water\b",
        r"\bno wifi\b",
        r"\bwifi not working\b",
        r"\bnoise\b",
        r"\bloud\b",
        r"\bi am not happy\b",
        r"\bi'm not happy\b",
        r"\bvery bad\b",
        r"\bworst\b",
    ],
    QueryType.SPECIAL_REQUEST: [
        r"\bspecial request\b",
        r"\bcelebrat\b",       # birthday, anniversary, celebration
        r"\banniversary\b",
        r"\bbirthday\b",
        r"\bdecorat\b",
        r"\bwelcome\b",
        r"\bsurprise\b",
        r"\bflower\b",
        r"\bcake\b",
        r"\ballerg\b",
        r"\bvegan\b",
        r"\bvegetarian\b",
        r"\bgluten\b",
        r"\bdiet\b",
        r"\bpet\b",
        r"\bdog\b",
        r"\bcat\b",
        r"\bbaby\b",
        r"\bcrib\b",
        r"\bhigh chair\b",
        r"\bextra bed\b",
        r"\blate check.?out\b",
        r"\nearly check.?in\b",
        r"\bchef\b",
        r"\bcook\b",
        r"\bprivate chef\b",
        r"\btransfer\b",
        r"\bpick.?up\b",
        r"\bdrop.?off\b",
    ],
    QueryType.POST_SALES_CHECKIN: [
        r"\bcheck.?in\b",
        r"\bhow do i get\b",
        r"\bdirection\b",
        r"\bkey\b",
        r"\bpassword\b",
        r"\bwifi password\b",
        r"\bcaretaker\b",
        r"\bcontact\b",
        r"\barrive\b",
        r"\barrival\b",
        r"\bwhere is\b",
        r"\bhow to reach\b",
        r"\blocation\b",
        r"\baddress\b",
        r"\bparking\b",
        r"\bgate\b",
        r"\bcode\b",
        r"\bbooking confirm\b",
        r"\bmy booking\b",
    ],
    QueryType.PRE_SALES_AVAILABILITY: [
        r"\bavailab\b",
        r"\bfree\b",
        r"\bbook\b",
        r"\breserv\b",
        r"\bdate\b",
        r"\bnight\b",
        r"\bweekend\b",
        r"\bfrom .+ to\b",
        r"\bapril\b",
        r"\bmay\b",
        r"\bjune\b",
        r"\bjuly\b",
        r"\baugust\b",
        r"\bseptember\b",
        r"\boctober\b",
        r"\bnovember\b",
        r"\bdecember\b",
        r"\bjanuary\b",
        r"\bfebruary\b",
        r"\bmarch\b",
        r"\bvacant\b",
        r"\bopen\b",
        r"\bslot\b",
    ],
    QueryType.PRE_SALES_PRICING: [
        r"\bpric\b",
        r"\brate\b",
        r"\bcost\b",
        r"\bhow much\b",
        r"\binr\b",
        r"\brupee\b",
        r"\btariff\b",
        r"\bcharge\b",
        r"\bfee\b",
        r"\bper night\b",
        r"\bdiscount\b",
        r"\boffer\b",
        r"\bdeal\b",
        r"\bpackage\b",
        r"\btotal\b",
        r"\bpay\b",
        r"\bpayment\b",
        r"\bdeposit\b",
    ],
}


def classify_message(text: str) -> QueryType:
    """
    Classify a raw message string into a QueryType.

    Strategy:
      - Complaints are detected first (highest priority).
      - Remaining types are scored by match count; the highest-scoring type wins.
      - Ties are broken by the order in `_PATTERNS`.
      - Falls back to GENERAL_ENQUIRY when no patterns fire.

    Args:
        text: Raw guest message string.

    Returns:
        The best-matching QueryType enum member.
    """
    normalised = text.lower()

    # ── Pass 1: Complaint is always highest priority ───────────────────────
    for pattern in _PATTERNS[QueryType.COMPLAINT]:
        if re.search(pattern, normalised):
            logger.info("Message classified as COMPLAINT (pattern: %s)", pattern)
            return QueryType.COMPLAINT

    # ── Pass 2: Score remaining types ─────────────────────────────────────
    scores: dict[QueryType, int] = {}
    priority_order = [
        QueryType.SPECIAL_REQUEST,
        QueryType.POST_SALES_CHECKIN,
        QueryType.PRE_SALES_AVAILABILITY,
        QueryType.PRE_SALES_PRICING,
    ]

    for query_type in priority_order:
        count = sum(
            1
            for pattern in _PATTERNS[query_type]
            if re.search(pattern, normalised)
        )
        if count > 0:
            scores[query_type] = count

    if scores:
        best = max(scores, key=lambda k: scores[k])
        logger.info(
            "Message classified as %s (score: %d)", best.value, scores[best]
        )
        return best

    # ── Pass 3: Fallback ───────────────────────────────────────────────────
    logger.info("Message classified as GENERAL_ENQUIRY (no strong pattern match)")
    return QueryType.GENERAL_ENQUIRY
