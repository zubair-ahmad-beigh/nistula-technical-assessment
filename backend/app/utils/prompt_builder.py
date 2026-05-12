"""
Prompt builder utility.

Constructs structured, context-rich prompts for Claude AI by combining:
  - Static property knowledge base
  - Dynamic guest message data
  - Query-type-specific instruction overlays
"""

from __future__ import annotations

from app.models.message_models import NormalizedMessage, QueryType

# ── Property knowledge base ────────────────────────────────────────────────────
# Hardcoded per the assessment spec; in production this would be fetched
# from a database keyed by property_id.

PROPERTY_CONTEXTS: dict[str, str] = {
    "villa-b1": """
Property: Villa B1, Assagao, North Goa
Bedrooms: 3
Max guests: 6
Private pool: Yes
Check-in time: 2:00 PM
Check-out time: 11:00 AM
Base rate: INR 18,000 per night (up to 4 guests)
Extra guest charge: INR 2,000 per night per additional guest
WiFi password: Nistula@2024
Caretaker: Available 8:00 AM to 10:00 PM
Chef on call: Yes (pre-booking required, please request at least 24 hours in advance)
Availability April 20–24: AVAILABLE
Cancellation policy: Free cancellation up to 7 days before check-in; 50% charge within 7 days
Nearest airport: Dabolim (GOI) – approx. 45 km; Mopa (GOX) – approx. 20 km
Nearest beach: Anjuna Beach – 3 km
House rules: No smoking indoors, pets on request, quiet hours after 11 PM
""".strip(),
}

DEFAULT_PROPERTY_CONTEXT = """
Property details are not available for this property ID.
Provide a helpful and professional response based on general hospitality best practices.
""".strip()


# ── Query-type instruction overlays ───────────────────────────────────────────

QUERY_INSTRUCTIONS: dict[QueryType, str] = {
    QueryType.PRE_SALES_AVAILABILITY: (
        "Focus on confirming or clarifying availability for the requested dates. "
        "Be enthusiastic but accurate. Offer to help with booking if available."
    ),
    QueryType.PRE_SALES_PRICING: (
        "Clearly explain the pricing structure including base rate, extra guest charges, "
        "and any applicable taxes or fees. Offer a total estimate if dates are provided."
    ),
    QueryType.POST_SALES_CHECKIN: (
        "Provide detailed check-in instructions including time, directions, key collection, "
        "and caretaker contact. Be warm and welcoming."
    ),
    QueryType.SPECIAL_REQUEST: (
        "Acknowledge the special request warmly. Confirm what can be arranged and note "
        "any requirements (advance notice, additional cost, etc.)."
    ),
    QueryType.COMPLAINT: (
        "Respond with empathy and professionalism. Apologise sincerely, acknowledge the "
        "issue, and outline the immediate steps being taken to resolve it. "
        "Offer appropriate compensation or remediation where reasonable."
    ),
    QueryType.GENERAL_ENQUIRY: (
        "Answer the question helpfully and completely using the property context. "
        "Invite follow-up questions and offer assistance with booking."
    ),
}


# ── Public builder function ────────────────────────────────────────────────────

def build_prompt(message: NormalizedMessage) -> str:
    """
    Build a complete, structured prompt for Claude AI.

    Args:
        message: The normalised guest message with classification applied.

    Returns:
        A multi-section prompt string ready to be sent to Claude.
    """
    property_context = PROPERTY_CONTEXTS.get(
        message.property_id, DEFAULT_PROPERTY_CONTEXT
    )
    query_instruction = QUERY_INSTRUCTIONS.get(
        message.query_type,
        QUERY_INSTRUCTIONS[QueryType.GENERAL_ENQUIRY],
    )

    prompt = f"""You are a professional guest relations manager at Nistula Stays, a premium villa rental company in Goa, India.
Your role is to respond to guest enquiries in a warm, professional, and helpful manner.

## PROPERTY INFORMATION
{property_context}

## GUEST MESSAGE DETAILS
- Guest Name: {message.guest_name}
- Channel: {message.source.value.upper()}
- Booking Reference: {message.booking_ref or "Not provided"}
- Query Category: {message.query_type.value.replace("_", " ").title()}
- Message Received: {message.timestamp.strftime("%d %B %Y at %I:%M %p")}

## GUEST MESSAGE
{message.message_text}

## RESPONSE INSTRUCTIONS
{query_instruction}

Additional guidelines:
- Address the guest by their first name.
- Be warm, professional, and concise (3–5 sentences unless more detail is required).
- Use proper paragraph breaks for readability.
- Do NOT mention that you are an AI.
- Do NOT include a subject line — write only the message body.
- Sign off with: "Warm regards, Nistula Stays Team"

Write the response below:"""

    return prompt


def get_system_prompt() -> str:
    """
    Return the system-level prompt that sets Claude's persona.
    Sent as the `system` parameter in the Anthropic API call.
    """
    return (
        "You are a highly professional guest relations specialist for Nistula Stays, "
        "a luxury villa rental company. You communicate with warmth, clarity, and "
        "precision. You always provide accurate information based on the property "
        "details provided. You handle complaints with empathy and resolve issues "
        "efficiently. Your tone adapts to the channel — slightly more formal for "
        "email, friendly and concise for WhatsApp."
    )
