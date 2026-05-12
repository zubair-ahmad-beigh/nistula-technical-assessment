"""
Pydantic models for the Guest Message Handling System.

Covers:
  - Raw webhook payload (IncomingMessage)
  - Unified normalised schema (NormalizedMessage)
  - Final API response (ProcessedResponse)
  - Enum types for sources, query types and actions
"""

from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


# ── Enumerations ───────────────────────────────────────────────────────────────

class MessageSource(str, Enum):
    """Supported inbound message channels."""
    WHATSAPP = "whatsapp"
    AIRBNB = "airbnb"
    BOOKING = "booking"
    INSTAGRAM = "instagram"
    DIRECT = "direct"
    UNKNOWN = "unknown"


class QueryType(str, Enum):
    """Canonical query classification labels."""
    PRE_SALES_AVAILABILITY = "pre_sales_availability"
    PRE_SALES_PRICING = "pre_sales_pricing"
    POST_SALES_CHECKIN = "post_sales_checkin"
    SPECIAL_REQUEST = "special_request"
    COMPLAINT = "complaint"
    GENERAL_ENQUIRY = "general_enquiry"


class ActionType(str, Enum):
    """Downstream action derived from confidence score."""
    AUTO_SEND = "auto_send"
    AGENT_REVIEW = "agent_review"
    ESCALATE = "escalate"


# ── Incoming payload ───────────────────────────────────────────────────────────

class IncomingMessage(BaseModel):
    """
    Raw webhook payload received from any guest-facing channel.
    All fields mirror the agreed integration contract.
    """

    source: MessageSource = Field(
        ...,
        description="The channel the message was received from.",
        examples=["whatsapp"],
    )
    guest_name: str = Field(
        ...,
        min_length=1,
        max_length=120,
        description="Full name of the guest.",
        examples=["Rahul Sharma"],
    )
    message: str = Field(
        ...,
        min_length=1,
        max_length=4000,
        description="The raw guest message text.",
    )
    timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="ISO-8601 timestamp of the original message.",
    )
    booking_ref: Optional[str] = Field(
        None,
        description="Optional booking reference number.",
        examples=["NIS-2024-0891"],
    )
    property_id: str = Field(
        ...,
        description="Internal property identifier.",
        examples=["villa-b1"],
    )

    @field_validator("source", mode="before")
    @classmethod
    def normalise_source(cls, v: str) -> str:
        """Lower-case the source before enum coercion."""
        return str(v).lower()


# ── Normalised schema ──────────────────────────────────────────────────────────

class NormalizedMessage(BaseModel):
    """
    Unified, enriched representation of a guest message.
    Stored in the database and handed to downstream AI services.
    """

    message_id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        description="System-generated UUID for this message.",
    )
    source: MessageSource
    guest_name: str
    message_text: str
    timestamp: datetime
    booking_ref: Optional[str] = None
    property_id: str
    query_type: QueryType = QueryType.GENERAL_ENQUIRY


# ── Final API response ─────────────────────────────────────────────────────────

class ProcessedResponse(BaseModel):
    """
    Full response returned to the caller after AI processing.
    Carries the drafted reply, classification metadata and action directive.
    """

    message_id: str
    query_type: QueryType
    drafted_reply: str
    confidence_score: float = Field(ge=0.0, le=1.0)
    action: ActionType

    # ── Optional enrichment fields ─────────────────────────────────────────
    processing_time_ms: Optional[float] = None
    ai_model_used: Optional[str] = None
    fallback_used: bool = False


# ── Health check ───────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    """Response shape for the /health endpoint."""
    status: str
    version: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
