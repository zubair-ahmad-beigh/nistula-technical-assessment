# ðŸ¡ Nistula Guest Message Handling System

> **AI-powered guest support platform** for premium hospitality â€” built with FastAPI, Claude AI, and React.

---

## ðŸ“‹ Project Overview

The Nistula Guest Message Handling System (GMS) is a production-ready AI pipeline that:

- Receives inbound guest messages from **5+ channels** (WhatsApp, Airbnb, Booking.com, Instagram, Direct)
- **Classifies** messages into 6 canonical query types automatically
- Sends context-rich prompts to **Claude Sonnet** and generates professional drafted replies
- Returns a **confidence score** (0â€“1) and an **action directive** (auto_send / agent_review / escalate)
- Stores audit-ready structures ready for **PostgreSQL** persistence

---

## âœ¨ Features

| Feature | Detail |
|---|---|
| ðŸ”Œ Webhook Ingestion | `POST /api/v1/webhook/message` |
| ðŸ§  AI Classification | 6-category keyword classifier |
| ðŸ¤– Claude AI Drafting | Claude Sonnet via Anthropic API |
| ðŸ“Š Confidence Scoring | Score-based action routing |
| ðŸ—„ï¸ DB Schema | Full PostgreSQL schema with 5 tables |
| ðŸ“– Swagger Docs | `/docs` and `/redoc` |
| â¤ï¸ Health Check | `GET /health` |
| ðŸŽ¨ Premium UI | React + Vite + TailwindCSS + Framer Motion |
| ðŸ“‹ Sample Payloads | `GET /api/v1/webhook/test-payloads` |

---

## ðŸ—‚ï¸ Architecture

```
d:\Nitsula\
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ main.py                  # FastAPI app + middleware
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”‚   â””â”€â”€ webhook.py           # POST /webhook/message
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”‚   â”œâ”€â”€ claude_service.py    # Anthropic Claude integration
â”‚   â”‚   â”‚   â”œâ”€â”€ classifier_service.py# Query type classification
â”‚   â”‚   â”‚   â””â”€â”€ confidence_service.py# Score + action logic
â”‚   â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”‚   â””â”€â”€ message_models.py    # Pydantic schemas & enums
â”‚   â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”‚   â””â”€â”€ prompt_builder.py    # Structured prompt construction
â”‚   â”‚   â””â”€â”€ config/
â”‚   â”‚       â””â”€â”€ settings.py          # Environment configuration
â”‚   â”œâ”€â”€ .env                         # API keys (never commit!)
â”‚   â”œâ”€â”€ .env.example                 # Safe template to share
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â”œâ”€â”€ schema.sql                   # PostgreSQL DDL
â”‚   â”œâ”€â”€ thinking.md                  # Assessment answers
â”‚   â””â”€â”€ README.md                    # â† You are here
â”‚
â””â”€â”€ frontend/
    â”œâ”€â”€ src/
    â”‚   â”œâ”€â”€ App.jsx                  # Root component
    â”‚   â”œâ”€â”€ main.jsx                 # React entry + Toaster
    â”‚   â”œâ”€â”€ index.css                # Glassmorphism styles
    â”‚   â”œâ”€â”€ api/client.js            # Axios API service
    â”‚   â””â”€â”€ components/
    â”‚       â”œâ”€â”€ Navbar.jsx           # Sticky header + API status
    â”‚       â”œâ”€â”€ Hero.jsx             # Landing hero + stats
    â”‚       â”œâ”€â”€ MessageForm.jsx      # Guest message input
    â”‚       â”œâ”€â”€ ResponseCard.jsx     # AI response display
    â”‚       â”œâ”€â”€ JsonViewer.jsx       # Collapsible JSON viewer
    â”‚       â”œâ”€â”€ LoadingCard.jsx      # Processing animation
    â”‚       â”œâ”€â”€ ErrorCard.jsx        # Error UI + troubleshooting
    â”‚       â””â”€â”€ EmptyState.jsx       # Initial placeholder
    â”œâ”€â”€ tailwind.config.js
    â”œâ”€â”€ .env
    â””â”€â”€ index.html
```

---

## ðŸš€ Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

---

### 1. Backend Setup

```bash
# Navigate to backend
cd d:\Nitsula\backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=sk-ant-...

# Start the API server
uvicorn app.main:app --reload --port 8000
```

API will be available at: **http://127.0.0.1:8000**

---

### 2. Frontend Setup

```bash
# Navigate to frontend
cd d:\Nitsula\frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

Dashboard will be available at: **http://localhost:5173**

---

## ðŸ”‘ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | âœ… Yes | Your Anthropic API key |
| `CLAUDE_MODEL` | Optional | Default: `claude-sonnet-4-20250514` |
| `DATABASE_URL` | Optional | PostgreSQL connection string |
| `DEBUG` | Optional | `true` enables verbose logging |

---

## ðŸ“¡ API Documentation

### `POST /api/v1/webhook/message`

Processes an inbound guest message through the full AI pipeline.

**Request:**
```json
{
  "source": "whatsapp",
  "guest_name": "Rahul Sharma",
  "message": "Is the villa available from April 20 to 24? What is the rate for 2 adults?",
  "timestamp": "2026-05-05T10:30:00Z",
  "booking_ref": "NIS-2024-0891",
  "property_id": "villa-b1"
}
```

**Response:**
```json
{
  "message_id": "550e8400-e29b-41d4-a716-446655440000",
  "query_type": "pre_sales_availability",
  "drafted_reply": "Hi Rahul! Great news â€” Villa B1 is available from April 20â€“24...",
  "confidence_score": 0.91,
  "action": "auto_send",
  "processing_time_ms": 2341.5,
  "ai_model_used": "claude-sonnet-4-20250514",
  "fallback_used": false
}
```

### Supported Sources

`whatsapp` Â· `airbnb` Â· `booking` Â· `instagram` Â· `direct`

### Query Types

| Type | Description |
|---|---|
| `pre_sales_availability` | Guest asking about dates/availability |
| `pre_sales_pricing` | Guest asking about rates/pricing |
| `post_sales_checkin` | Check-in, keys, WiFi, directions |
| `special_request` | Decorations, chef, transfers, etc. |
| `complaint` | Negative experience, issues |
| `general_enquiry` | Everything else |

### Action Routing

| Confidence | Action |
|---|---|
| > 0.85 | `auto_send` |
| 0.60 â€“ 0.85 | `agent_review` |
| < 0.60 or complaint | `escalate` |

---

### Other Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/docs` | Swagger UI |
| `GET` | `/redoc` | ReDoc UI |
| `GET` | `/api/v1/webhook/test-payloads` | Sample payloads |

---

## ðŸ—„ï¸ Database Schema

Run `schema.sql` to create all tables in PostgreSQL:

```bash
psql -d nistula_gms -f schema.sql
```

**Tables:**
- `guests` â€” Guest profiles across all channels
- `properties` â€” Managed villa/property records
- `reservations` â€” Booking records with lifecycle status
- `conversations` â€” Grouped message threads per guest
- `messages` â€” Individual inbound/outbound messages
- `ai_logs` â€” Full AI audit trail with confidence scores & token usage

---

## ðŸŽ¨ Screenshots

### Dashboard Overview
![Dashboard Overview](./screenshots/00_dashboard_overview.png)

---

### Hero Section + Live Form
![Hero and Form](./screenshots/01_hero_and_form.png)

> The dashboard landing â€” full hero section, quick-fill presets, and the input form. API Online indicator is live in the navbar.

---

### Check-In Query â†’ Auto Send (87% Confidence)
![Check-In Response](./screenshots/02_checkin_response.png)

> Guest asks about check-in time. Claude generates a detailed, personalised reply. Confidence: **87%** â†’ Action: **Auto Send**.

---

### Special Request â†’ Agent Review (75% Confidence)
![Special Request](./screenshots/03_special_request.png)

> Anniversary celebration request for cake & flowers. Mid-confidence response queued for human review before sending.

---

### Availability Query â†’ Auto Send (94% Confidence)
![Availability Response](./screenshots/04_availability_response.png)

> Availability + pricing query via WhatsApp. Claude cross-references property context and delivers accurate rates. Confidence: **94%** â†’ Action: **Auto Send**.

---

## ðŸ”® Future Improvements

- [ ] WebSocket support for real-time response streaming
- [ ] Agent dashboard with message queue management
- [ ] Multi-property support with dynamic context loading
- [ ] Fine-tuned classifier (BERT) for multilingual support
- [ ] Guest history-aware personalised responses
- [ ] Automated WhatsApp / email delivery integration
- [ ] Analytics dashboard (charts for confidence trends, query type distribution)
- [ ] Docker Compose for one-command deployment
- [ ] Rate limiting and API key authentication
- [ ] CI/CD pipeline with GitHub Actions

---

## ðŸ³ Docker (Optional)

```bash
# Backend
docker build -t nistula-backend ./backend
docker run -p 8000:8000 --env-file backend/.env nistula-backend

# Full stack
# docker-compose.yml coming in v2
```

---

## ðŸ“ Thinking Document

See [`thinking.md`](./thinking.md) for detailed answers to:
1. How the system handles 3am messages autonomously
2. The full escalation flow and decision matrix
3. How the system learns and improves over time

---

## ðŸ‘¨â€ðŸ’» Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, FastAPI, Uvicorn |
| AI | Anthropic Claude Sonnet |
| Validation | Pydantic v2 |
| Database | PostgreSQL + asyncpg |
| Frontend | React 18, Vite 5 |
| Styling | TailwindCSS v3 |
| Animation | Framer Motion |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| Icons | Lucide React |

---

*Built for the Nistula Technical Assessment â€” May 2026*

