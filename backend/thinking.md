# Thinking Document — Nistula Guest Message Handling System

## Author: Technical Assessment Submission
## Date: May 2026

---

## Question 1: How does the system provide an immediate, intelligent response to a guest at 3am when no human agents are available?

### The Challenge

Hospitality never sleeps. A guest booked into Villa B1, Goa, messages at 3am asking whether they can have a late check-out, or panicking because the WiFi isn't working. No human agent is online. The guest expects a response — and a good one.

### The Solution

The system is designed for **fully autonomous, 24/7 response** through the following mechanism:

1. **Webhook Ingestion (Always On)**
   The FastAPI webhook endpoint `/api/v1/webhook/message` is stateless and always listening. The server process (Uvicorn) runs continuously in the cloud (e.g., Render, Railway, AWS EC2). There is no "business hours" gate.

2. **Instant Classification**
   The moment a message arrives, the `classifier_service` immediately identifies the query type (availability, check-in, complaint, etc.) using regex keyword matching — a pure in-memory operation that completes in microseconds. No database call required.

3. **Claude AI Response Generation**
   The classified message is enriched with full property context (rates, WiFi password, caretaker hours, cancellation policy) and sent to Claude Sonnet. Claude generates a warm, professional, contextually accurate reply — typically within 1–3 seconds — 24 hours a day, 7 days a week.

4. **Confidence-Gated Auto-Send**
   - If `confidence_score > 0.85`, the response is flagged `auto_send` and the frontend/integration layer can deliver it to the guest immediately via WhatsApp API, Airbnb Messaging API, or email — **with zero human intervention**.
   - The guest receives a fully personalised, accurate response at 3:04am while the human team sleeps.

5. **Graceful Fallback**
   Even if Claude's API is temporarily unavailable, the system returns a pre-crafted, query-type-specific fallback message. The guest is never left with silence.

### Example 3am Flow

```
03:02 AM — Guest: "WiFi not working, password says incorrect"
03:02 AM — Classifier: POST_SALES_CHECKIN → confidence 0.87
03:03 AM — Claude: "Hi James! The WiFi password is Nistula@2024.
            If the issue persists, please call our caretaker who is
            available until 10pm — for late-night emergencies, 
            please WhatsApp +91-XXXXX. Warm regards, Nistula Stays"
03:03 AM — Action: auto_send → delivered to guest via WhatsApp
```

---

## Question 2: How does the system escalation flow work?

### Escalation Decision Matrix

The `confidence_service` applies a three-tier action model:

| Confidence Score | Query Type | Action |
|---|---|---|
| > 0.85 | Any (except complaint) | `auto_send` |
| 0.60 – 0.85 | Any (except complaint) | `agent_review` |
| < 0.60 | Any | `escalate` |
| Any | COMPLAINT | `escalate` (forced) |

### Escalation Flow in Detail

#### Tier 1: `auto_send`
- The AI drafted reply is delivered to the guest automatically.
- An `ai_logs` record is written for audit.
- No human notification required.

#### Tier 2: `agent_review`
- The drafted reply is placed in an **agent queue dashboard**.
- A human agent reviews the reply, optionally edits it, then approves and sends.
- The agent sees: original message, AI draft, confidence score, property context.
- Typical use case: ambiguous special requests, pricing queries with custom conditions.

#### Tier 3: `escalate`
- **Always triggered for COMPLAINT messages** (regardless of confidence).
- Also triggered for any message where confidence < 0.60 (unclear or multi-part query).
- Escalation actions:
  1. Immediate notification pushed to on-call agent via Slack/SMS/push notification.
  2. Conversation marked `escalated` in the database.
  3. Guest receives an interim acknowledgement: *"We've escalated your message to our senior team who will respond within 30 minutes."*
  4. If unresolved after 30 min → escalates to property manager.

### Escalation Architecture Diagram

```
Inbound Message
      │
      ▼
[Classifier] ──── complaint? ────► ESCALATE → On-call agent notified
      │
      ▼
[Claude AI] → drafted_reply
      │
      ▼
[Confidence Score]
      │
   ┌──┴──────────────────────┐
   │                         │
> 0.85                  0.60–0.85               < 0.60
   │                         │                    │
AUTO_SEND           AGENT_REVIEW              ESCALATE
Deliver now         Queue for human           Notify on-call
                    review & approve          + interim message
```

---

## Question 3: How can the system learn from patterns and improve over time?

### Current State: Rule-Based Classification

The MVP uses deterministic keyword matching for classification. While fast and interpretable, it is brittle — it cannot handle novel phrasings, multilingual messages, or nuanced sentiment.

### Improvement Roadmap

#### Phase 1: Feedback Loop (Weeks 1–4)

Every time an agent edits an AI draft before sending, the edit is captured:
- Original AI reply
- Agent-edited reply  
- Message type, confidence score, action taken

This creates a **labelled training corpus** stored in the `ai_logs` table.

**Metric to track**: *Edit Rate* — what % of `agent_review` replies are edited significantly (>20% changed)? High edit rate signals that Claude's prompt or property context needs refinement.

#### Phase 2: Prompt Optimisation (Month 2)

Using the feedback corpus:
- Identify which query types have the highest edit rates.
- Refine the system prompt and query-specific instructions in `prompt_builder.py`.
- A/B test prompt variants by property or channel.
- Track improvement in edit rate and guest satisfaction (if ratings are captured).

#### Phase 3: Fine-Tuned Classifier (Month 3)

Replace the regex classifier with a lightweight **text classification model**:
- Train on the labelled corpus from `ai_logs`.
- Use a small BERT-variant (e.g., `distilbert-base-uncased`) fine-tuned on hospitality domain data.
- Achieves >95% classification accuracy vs. ~80% for keyword matching.
- Handles multilingual messages (Hindi, Russian, German guests).

#### Phase 4: Pattern Detection & Proactive Insights (Month 4+)

Run weekly analytics on `ai_logs`:

1. **Recurring issues**: If >5 guests in a week ask about WiFi → auto-trigger a push message to all current guests with WiFi credentials.
2. **Seasonal trends**: April guests ask more about availability → pre-load availability calendar into Claude's context.
3. **Complaint hotspots**: Cluster complaint messages by time-of-day and property to identify maintenance patterns (e.g., pool complaints always on weekends → schedule extra weekend cleaning).
4. **Confidence drift detection**: Monitor rolling average confidence scores. A drop signals that guest language patterns are drifting from training data → trigger re-training.

#### Phase 5: Personalised AI Context (Long-term)

- Pull guest history from the `guests` and `reservations` tables into the Claude prompt.
- Returning guests get personalised acknowledgements ("Welcome back Rahul! We loved having you in April.").
- Guests with past complaints get higher-empathy system prompts.
- Preferences (vegan, early check-in) are surfaced automatically in responses.

### Success Metrics

| Metric | Target |
|---|---|
| Classification accuracy | > 95% |
| Auto-send rate | > 70% of messages |
| Agent edit rate | < 15% |
| Average response time | < 5 seconds |
| Guest satisfaction (CSAT) | > 4.5 / 5.0 |
| Escalation false-positive rate | < 5% |
