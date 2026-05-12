# 🏡 Nistula Guest Message Handling System

> **AI-powered guest support platform** for premium hospitality — built with FastAPI, Claude AI, and React.

---

## 📋 Project Overview

The Nistula Guest Message Handling System (GMS) is a production-ready AI pipeline that:

- Receives inbound guest messages from **5+ channels** (WhatsApp, Airbnb, Booking.com, Instagram, Direct)
- **Classifies** messages into 6 canonical query types automatically
- Sends context-rich prompts to **Claude Sonnet** and generates professional drafted replies
- Returns a **confidence score** (0–1) and an **action directive** (auto_send / agent_review / escalate)
- Stores audit-ready structures ready for **PostgreSQL** persistence

---

## ✨ Features

| Feature | Detail |
|---|---|
| 🔌 Webhook Ingestion | `POST /api/v1/webhook/message` |
| 🧠 AI Classification | 6-category keyword classifier |
| 🤖 Claude AI Drafting | Claude Sonnet via Anthropic API |
| 📊 Confidence Scoring | Score-based action routing |
| 🗄️ DB Schema | Full PostgreSQL schema with 5 tables |
| 📖 Swagger Docs | `/docs` and `/redoc` |
| ❤️ Health Check | `GET /health` |
| 🎨 Premium UI | React + Vite + TailwindCSS + Framer Motion |
| 📋 Sample Payloads | `GET /api/v1/webhook/test-payloads` |

---

## 🗂️ Architecture

```
d:\Nitsula\
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app + middleware
│   │   ├── routes/
│   │   │   └── webhook.py           # POST /webhook/message
│   │   ├── services/
│   │   │   ├── claude_service.py    # Anthropic Claude integration
│   │   │   ├── classifier_service.py# Query type classification
│   │   │   └── confidence_service.py# Score + action logic
│   │   ├── models/
│   │   │   └── message_models.py    # Pydantic schemas & enums
│   │   ├── utils/
│   │   │   └── prompt_builder.py    # Structured prompt construction
│   │   └── config/
│   │       └── settings.py          # Environment configuration
│   ├── .env                         # API keys (never commit!)
│   ├── .env.example                 # Safe template to share
│   ├── requirements.txt
│   ├── schema.sql                   # PostgreSQL DDL
│   ├── thinking.md                  # Assessment answers
│   └── README.md                    # ← You are here
│
└── frontend/
    ├── src/
    │   ├── App.jsx                  # Root component
    │   ├── main.jsx                 # React entry + Toaster
    │   ├── index.css                # Glassmorphism styles
    │   ├── api/client.js            # Axios API service
    │   └── components/
    │       ├── Navbar.jsx           # Sticky header + API status
    │       ├── Hero.jsx             # Landing hero + stats
    │       ├── MessageForm.jsx      # Guest message input
    │       ├── ResponseCard.jsx     # AI response display
    │       ├── JsonViewer.jsx       # Collapsible JSON viewer
    │       ├── LoadingCard.jsx      # Processing animation
    │       ├── ErrorCard.jsx        # Error UI + troubleshooting
    │       └── EmptyState.jsx       # Initial placeholder
    ├── tailwind.config.js
    ├── .env
    └── index.html
```

---

## 🚀 Quick Start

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

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | Your Anthropic API key |
| `CLAUDE_MODEL` | Optional | Default: `claude-sonnet-4-20250514` |
| `DATABASE_URL` | Optional | PostgreSQL connection string |
| `DEBUG` | Optional | `true` enables verbose logging |

---

## 📡 API Documentation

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
  "drafted_reply": "Hi Rahul! Great news — Villa B1 is available from April 20–24...",
  "confidence_score": 0.91,
  "action": "auto_send",
  "processing_time_ms": 2341.5,
  "ai_model_used": "claude-sonnet-4-20250514",
  "fallback_used": false
}
```

### Supported Sources

`whatsapp` · `airbnb` · `booking` · `instagram` · `direct`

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
| 0.60 – 0.85 | `agent_review` |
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

## 🗄️ Database Schema

Run `schema.sql` to create all tables in PostgreSQL:

```bash
psql -d nistula_gms -f schema.sql
```

**Tables:**
- `guests` — Guest profiles across all channels
- `properties` — Managed villa/property records
- `reservations` — Booking records with lifecycle status
- `conversations` — Grouped message threads per guest
- `messages` — Individual inbound/outbound messages
- `ai_logs` — Full AI audit trail with confidence scores & token usage

---

## 🎨 Screenshots

### Dashboard Overview
![Dashboard Overview](../screenshots/00_dashboard_overview.png)

---

### Hero Section + Live Form
![Hero and Form](../screenshots/01_hero_and_form.png)

> The dashboard landing — full hero section, quick-fill presets, and the input form. API Online indicator is live in the navbar.

---

### Check-In Query → Auto Send (87% Confidence)
![Check-In Response](../screenshots/02_checkin_response.png)

> Guest asks about check-in time. Claude generates a detailed, personalised reply. Confidence: **87%** → Action: **Auto Send**.

---

### Special Request → Agent Review (75% Confidence)
![Special Request](../screenshots/03_special_request.png)

> Anniversary celebration request for cake & flowers. Mid-confidence response queued for human review before sending.

---

### Availability Query → Auto Send (94% Confidence)
![Availability Response](../screenshots/04_availability_response.png)

> Availability + pricing query via WhatsApp. Claude cross-references property context and delivers accurate rates. Confidence: **94%** → Action: **Auto Send**.

---

## 🔮 Future Improvements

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

## 🐳 Docker (Optional)

```bash
# Backend
docker build -t nistula-backend ./backend
docker run -p 8000:8000 --env-file backend/.env nistula-backend

# Full stack
# docker-compose.yml coming in v2
```

---

## 📝 Thinking Document

See [`thinking.md`](./thinking.md) for detailed answers to:
1. How the system handles 3am messages autonomously
2. The full escalation flow and decision matrix
3. How the system learns and improves over time

---

## 👨‍💻 Tech Stack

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

*Built for the Nistula Technical Assessment — May 2026*
