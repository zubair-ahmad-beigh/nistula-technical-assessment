"""
Webhook Router.

Exposes the primary ingestion endpoint:
  POST /webhook/message

Orchestrates:
  1. Input validation (Pydantic)
  2. Message normalisation
  3. Query classification
  4. Claude AI response generation
  5. Confidence scoring & action determination
  6. Structured response construction
"""

from __future__ import annotations

import logging
import time
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status

from app.models.message_models import (
    IncomingMessage,
    NormalizedMessage,
    ProcessedResponse,
)
from app.services.classifier_service import classify_message
from app.services.claude_service import ClaudeService, get_claude_service
from app.services.confidence_service import compute_confidence, determine_action

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/webhook", tags=["Webhook"])


# ── Sample payloads (used in Swagger docs) ─────────────────────────────────────
_EXAMPLE_PAYLOAD = {
    "availability_query": {
        "summary": "Availability & Pricing Query",
        "value": {
            "source": "whatsapp",
            "guest_name": "Rahul Sharma",
            "message": "Is the villa available from April 20 to 24? What is the rate for 2 adults?",
            "timestamp": "2026-05-05T10:30:00Z",
            "booking_ref": "NIS-2024-0891",
            "property_id": "villa-b1",
        },
    },
    "complaint": {
        "summary": "Guest Complaint",
        "value": {
            "source": "airbnb",
            "guest_name": "Priya Mehta",
            "message": "The WiFi is not working and the pool is dirty. This is completely unacceptable!",
            "timestamp": "2026-05-05T14:00:00Z",
            "property_id": "villa-b1",
        },
    },
    "checkin_query": {
        "summary": "Post-Sales Check-In Query",
        "value": {
            "source": "direct",
            "guest_name": "James Wilson",
            "message": "Hi, we arrive tomorrow. What time is check-in and how do we collect the key?",
            "timestamp": "2026-05-06T08:00:00Z",
            "booking_ref": "NIS-2024-0910",
            "property_id": "villa-b1",
        },
    },
}


# ── Helper: normalise raw payload ──────────────────────────────────────────────

def _normalise(payload: IncomingMessage, query_type_value: str) -> NormalizedMessage:
    """Convert an IncomingMessage into the unified NormalizedMessage schema."""
    from app.models.message_models import QueryType
    return NormalizedMessage(
        message_id=str(uuid.uuid4()),
        source=payload.source,
        guest_name=payload.guest_name,
        message_text=payload.message,
        timestamp=payload.timestamp,
        booking_ref=payload.booking_ref,
        property_id=payload.property_id,
        query_type=QueryType(query_type_value),
    )


# ── Primary endpoint ───────────────────────────────────────────────────────────

@router.post(
    "/message",
    response_model=ProcessedResponse,
    status_code=status.HTTP_200_OK,
    summary="Process an inbound guest message",
    description=(
        "Accepts a raw guest message from any supported channel, normalises it, "
        "classifies the query type, generates an AI-drafted reply via Claude, "
        "and returns a confidence score with an action directive."
    ),
    openapi_extra={"requestBody": {"content": {"application/json": {"examples": _EXAMPLE_PAYLOAD}}}},
)
async def process_message(
    payload: IncomingMessage,
    claude: ClaudeService = Depends(get_claude_service),
) -> ProcessedResponse:
    """
    Main message processing pipeline.

    Steps:
      1. Classify query type
      2. Normalise incoming message
      3. Generate AI reply (with fallback)
      4. Score confidence and determine action
      5. Return ProcessedResponse
    """
    pipeline_start = time.perf_counter()

    logger.info(
        "Processing message | source=%s | guest=%s | property=%s",
        payload.source,
        payload.guest_name,
        payload.property_id,
    )

    try:
        # ── Step 1: Classify ──────────────────────────────────────────────
        query_type = classify_message(payload.message)
        logger.info("Classified as: %s", query_type.value)

        # ── Step 2: Normalise ─────────────────────────────────────────────
        normalised = _normalise(payload, query_type.value)

        # ── Step 3: Generate reply ────────────────────────────────────────
        drafted_reply, fallback_used, model_used = await claude.generate_reply(normalised)

        # ── Step 4: Score confidence ──────────────────────────────────────
        confidence = compute_confidence(
            message_text=payload.message,
            query_type=query_type,
            drafted_reply=drafted_reply,
        )
        action = determine_action(confidence, query_type)

        # ── Step 5: Build response ────────────────────────────────────────
        elapsed_ms = (time.perf_counter() - pipeline_start) * 1000

        response = ProcessedResponse(
            message_id=normalised.message_id,
            query_type=query_type,
            drafted_reply=drafted_reply,
            confidence_score=confidence,
            action=action,
            processing_time_ms=round(elapsed_ms, 2),
            ai_model_used=model_used,
            fallback_used=fallback_used,
        )

        logger.info(
            "Pipeline complete | message_id=%s | action=%s | confidence=%.4f | %.1f ms",
            normalised.message_id,
            action.value,
            confidence,
            elapsed_ms,
        )

        return response

    except ValueError as exc:
        logger.error("Validation error in pipeline: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected pipeline error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error. Please try again later.",
        ) from exc


# ── Diagnostics ────────────────────────────────────────────────────────────────

@router.get(
    "/test-payloads",
    tags=["Webhook"],
    summary="Return sample test payloads",
)
async def get_test_payloads() -> dict:
    """Return example webhook payloads for quick manual testing."""
    return {
        "description": "Use any of these payloads with POST /webhook/message",
        "payloads": [v["value"] for v in _EXAMPLE_PAYLOAD.values()],
    }
