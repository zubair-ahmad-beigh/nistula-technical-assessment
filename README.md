<div align="center">

# 🏡 Nistula Guest Message Handling System

**AI-powered guest support platform for premium hospitality**

Built with FastAPI · Claude Sonnet · React · Vite · TailwindCSS

[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Anthropic](https://img.shields.io/badge/Claude-Sonnet-D4A017?style=flat)](https://anthropic.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

</div>

---

## 📸 Screenshots

### Dashboard Overview
![Dashboard Overview](./screenshots/00_dashboard_overview.png)

### Hero + Live Form — API Online
![Hero and Form](./screenshots/01_hero_and_form.png)

### Check-In Query → Auto Send · 87% Confidence
![Check-In Response](./screenshots/02_checkin_response.png)

### Special Request → Agent Review · 75% Confidence
![Special Request](./screenshots/03_special_request.png)

### Availability Query → Auto Send · 94% Confidence
![Availability Response](./screenshots/04_availability_response.png)

---

## ✨ Features

| Feature | Detail |
|---|---|
| 🔌 Webhook Ingestion | `POST /api/v1/webhook/message` |
| 🧠 Smart Classification | 6-category keyword classifier |
| 🤖 Claude AI Drafting | Claude Sonnet via Anthropic API |
| 📊 Confidence Scoring | Score-based action routing |
| 🗄️ Database Schema | Full PostgreSQL schema — 5 tables |
| 📖 Swagger Docs | `/docs` and `/redoc` |
| ❤️ Health Check | `GET /health` |
| 🎨 Premium Dashboard | React + Vite + TailwindCSS + Framer Motion |

---

## 🗂️ Project Structure

```
nistula-technical-assessment/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app + CORS + middleware
│   │   ├── routes/
│   │   │   └── webhook.py             # POST /webhook/message
│   │   ├── services/
│   │   │   ├── claude_service.py      # Anthropic Claude integration
│   │   │   ├── classifier_service.py  # Query type classification
│   │   │   └── confidence_service.py  # Score + action routing logic
│   │   ├── models/
│   │   │   └── message_models.py      # Pydantic schemas and enums
│   │   ├── utils/
│   │   │   └── prompt_builder.py      # Structured prompt construction
│   │   └── config/
│   │       └── settings.py            # Environment configuration
│   ├── .env.example                   # Safe template (copy to .env)
│   ├── requirements.txt
│   ├── schema.sql                     # PostgreSQL DDL — 5 tables
│   ├── thinking.md                    # Assessment question answers
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                    # Root component + state
│   │   ├── main.jsx                   # React entry + Toaster
│   │   ├── index.css                  # Design system + glassmorphism
│   │   ├── api/client.js              # Axios API service layer
│   │   └── components/
│   │       ├── Navbar.jsx             # Sticky header + live API status
│   │       ├── Hero.jsx               # Landing hero + stat strip
│   │       ├── MessageForm.jsx        # Guest message input form
│   │       ├── ResponseCard.jsx       # AI response + confidence bar
│   │       ├── JsonViewer.jsx         # Collapsible JSON viewer
│   │       ├── LoadingCard.jsx        # Pipeline processing animation
│   │       ├── ErrorCard.jsx          # Error UI + troubleshooting
│   │       └── EmptyState.jsx         # Initial placeholder state
│   ├── tailwind.config.js
│   ├── index.html
│   └── .env
│
├── screenshots/                       # Live demo screenshots (5 images)
└── .gitignore
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and set: ANTHROPIC_API_KEY=sk-ant-...

# Start API server
uvicorn app.main:app --reload --port 8000
```

**API running at:** `http://127.0.0.1:8000`
**Swagger docs at:** `http://127.0.0.1:8000/docs`

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Dashboard at:** `http://localhost:5173`

---

## 🔑 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | — | Your Anthropic API key |
| `CLAUDE_MODEL` | No | `claude-sonnet-4-20250514` | Model to use |
| `DATABASE_URL` | No | PostgreSQL URL | DB connection string |
| `DEBUG` | No | `false` | Verbose logging |

---

## 📡 API Reference

### `POST /api/v1/webhook/message`

Processes an inbound guest message through the full AI pipeline.

**Request Body:**
```json
{
  "source": "whatsapp",
  "guest_name": "Rahul Sharma",
  "message": "Is the villa available from April 20 to 24? Rate for 2 adults?",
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
| `pre_sales_availability` | Dates and availability questions |
| `pre_sales_pricing` | Rate and pricing questions |
| `post_sales_checkin` | Check-in, keys, WiFi, directions |
| `special_request` | Chef, decorations, transfers, etc. |
| `complaint` | Negative experience or issue |
| `general_enquiry` | Everything else |

### Action Routing

| Confidence Score | Action |
|---|---|
| > 0.85 | `auto_send` — delivered automatically |
| 0.60 – 0.85 | `agent_review` — queued for human approval |
| < 0.60 or complaint | `escalate` — senior team notified |

### Other Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/docs` | Swagger UI |
| `GET` | `/redoc` | ReDoc UI |
| `GET` | `/api/v1/webhook/test-payloads` | Sample request payloads |

---

## 🗄️ Database Schema

Run `schema.sql` against PostgreSQL to create all tables:

```bash
psql -d nistula_gms -f backend/schema.sql
```

**Tables:**

| Table | Purpose |
|---|---|
| `guests` | Guest profiles across all channels |
| `properties` | Villa and property records |
| `reservations` | Booking records with lifecycle status |
| `conversations` | Grouped message threads per guest |
| `messages` | Individual inbound/outbound messages |
| `ai_logs` | Full AI audit trail with token usage |

---

## 🧠 Thinking Document

See [`backend/thinking.md`](./backend/thinking.md) for detailed answers to:

1. **3am Autonomous Response** — How the system handles guest messages 24/7 without any human agent
2. **Escalation Flow** — Full decision matrix: auto_send → agent_review → escalate
3. **Learning & Improvement** — Pattern detection, feedback loops, fine-tuning roadmap

---

## 👨‍💻 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11 · FastAPI · Uvicorn |
| AI | Anthropic Claude Sonnet |
| Validation | Pydantic v2 |
| Database | PostgreSQL + asyncpg |
| Frontend | React 18 · Vite 5 |
| Styling | TailwindCSS v3 |
| Animation | Framer Motion |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| Icons | Lucide React |

---

## 🔮 Future Improvements

- [ ] WebSocket streaming for real-time response delivery
- [ ] Agent dashboard with approval queue
- [ ] Multi-property dynamic context loading
- [ ] Fine-tuned BERT classifier for multilingual support
- [ ] Guest history-aware personalised AI responses
- [ ] WhatsApp Business API / email auto-delivery
- [ ] Analytics charts (confidence trends, query distribution)
- [ ] Docker Compose for one-command deployment

---

<div align="center">

*Built for the Nistula Technical Assessment · May 2026*

</div>
