"""
Claude AI Service.

Wraps the Anthropic Python SDK to:
  - Build and send structured prompts
  - Handle API errors gracefully
  - Return safe fallback responses on failure
  - Log token usage for cost visibility
"""

from __future__ import annotations

import logging
import time
from typing import Optional

import anthropic

from app.config.settings import settings
from app.models.message_models import NormalizedMessage, QueryType
from app.utils.prompt_builder import build_prompt, get_system_prompt

logger = logging.getLogger(__name__)


# ── Fallback replies ───────────────────────────────────────────────────────────
# Used when the Claude API is unavailable or returns an error.

_FALLBACK_REPLIES: dict[QueryType, str] = {
    QueryType.PRE_SALES_AVAILABILITY: (
        "Hi! Thank you for your enquiry. We'd be happy to check availability for your "
        "requested dates. A member of our team will get back to you shortly with "
        "confirmed information. Warm regards, Nistula Stays Team"
    ),
    QueryType.PRE_SALES_PRICING: (
        "Hi! Thank you for your interest in our property. Our team will send you a "
        "detailed pricing breakdown shortly. Warm regards, Nistula Stays Team"
    ),
    QueryType.POST_SALES_CHECKIN: (
        "Hi! Thank you for reaching out. Your check-in details and arrival instructions "
        "will be shared by our team very soon. Warm regards, Nistula Stays Team"
    ),
    QueryType.SPECIAL_REQUEST: (
        "Hi! Thank you for your special request. We'll review it and confirm what can "
        "be arranged. Warm regards, Nistula Stays Team"
    ),
    QueryType.COMPLAINT: (
        "Hi, I sincerely apologise for the inconvenience you've experienced. This has "
        "been escalated to our senior team who will contact you immediately to resolve "
        "the matter. Warm regards, Nistula Stays Team"
    ),
    QueryType.GENERAL_ENQUIRY: (
        "Hi! Thank you for reaching out to Nistula Stays. A member of our team will "
        "respond to your enquiry shortly. Warm regards, Nistula Stays Team"
    ),
}


class ClaudeService:
    """
    Service class encapsulating all interactions with the Anthropic Claude API.

    Usage:
        service = ClaudeService()
        reply, fallback_used, model = await service.generate_reply(message)
    """

    def __init__(self) -> None:
        if not settings.ANTHROPIC_API_KEY:
            logger.warning(
                "ANTHROPIC_API_KEY is not set — all calls will use fallback responses."
            )
            self._client: Optional[anthropic.Anthropic] = None
        else:
            self._client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

    async def generate_reply(
        self, message: NormalizedMessage
    ) -> tuple[str, bool, str]:
        """
        Generate a drafted reply for the given normalised message.

        Returns:
            Tuple of (drafted_reply, fallback_used, model_name).
        """
        if self._client is None:
            logger.error("No Anthropic client — returning fallback reply.")
            return self._get_fallback(message), True, "fallback"

        user_prompt = build_prompt(message)
        system_prompt = get_system_prompt()

        start = time.perf_counter()
        try:
            response = self._client.messages.create(
                model=settings.CLAUDE_MODEL,
                max_tokens=1024,
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt},
                ],
            )

            elapsed_ms = (time.perf_counter() - start) * 1000
            reply_text = response.content[0].text.strip()

            logger.info(
                "Claude response received in %.1f ms | model=%s | "
                "input_tokens=%d | output_tokens=%d",
                elapsed_ms,
                response.model,
                response.usage.input_tokens,
                response.usage.output_tokens,
            )

            return reply_text, False, response.model

        except anthropic.AuthenticationError as exc:
            logger.error("Claude authentication failed: %s", exc)
        except anthropic.RateLimitError as exc:
            logger.warning("Claude rate limit hit: %s", exc)
        except anthropic.APIConnectionError as exc:
            logger.error("Claude connection error: %s", exc)
        except anthropic.APIStatusError as exc:
            logger.error("Claude API error %d: %s", exc.status_code, exc.message)
        except Exception as exc:  # noqa: BLE001
            logger.exception("Unexpected error calling Claude: %s", exc)

        return self._get_fallback(message), True, "fallback"

    @staticmethod
    def _get_fallback(message: NormalizedMessage) -> str:
        """Return a type-appropriate fallback reply."""
        template = _FALLBACK_REPLIES.get(
            message.query_type, _FALLBACK_REPLIES[QueryType.GENERAL_ENQUIRY]
        )
        # Personalise the fallback with the guest's first name
        first_name = message.guest_name.split()[0]
        return template.replace("Hi!", f"Hi {first_name}!", 1)


# ── Module-level singleton ─────────────────────────────────────────────────────
_claude_service: Optional[ClaudeService] = None


def get_claude_service() -> ClaudeService:
    """
    Return the singleton ClaudeService instance.
    FastAPI dependency injection friendly.
    """
    global _claude_service  # noqa: PLW0603
    if _claude_service is None:
        _claude_service = ClaudeService()
    return _claude_service
