-- ============================================================
--  Nistula Guest Message Handling System — PostgreSQL Schema
--  Database: nistula_gms
--  Run: psql -d nistula_gms -f schema.sql
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLE: guests
-- Represents unique guests across all channels.
-- ============================================================
CREATE TABLE IF NOT EXISTS guests (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(255),
    phone         VARCHAR(30),
    nationality   VARCHAR(60),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT guests_email_unique UNIQUE (email)
);

COMMENT ON TABLE  guests              IS 'Unique guest profiles aggregated across all booking channels.';
COMMENT ON COLUMN guests.id           IS 'Primary key — auto-generated UUID.';
COMMENT ON COLUMN guests.full_name    IS 'Guest full name as provided at registration/booking.';
COMMENT ON COLUMN guests.email        IS 'Guest email address (nullable — WhatsApp guests may omit).';
COMMENT ON COLUMN guests.phone        IS 'E.164 formatted phone number.';

-- Index for fast name lookups
CREATE INDEX IF NOT EXISTS idx_guests_full_name ON guests (full_name);


-- ============================================================
-- TABLE: properties
-- Master list of managed villa/property records.
-- ============================================================
CREATE TABLE IF NOT EXISTS properties (
    id              VARCHAR(50)  PRIMARY KEY,          -- e.g. "villa-b1"
    name            VARCHAR(120) NOT NULL,
    location        VARCHAR(200),
    bedrooms        SMALLINT     CHECK (bedrooms > 0),
    max_guests      SMALLINT     CHECK (max_guests > 0),
    base_rate_inr   NUMERIC(10,2) CHECK (base_rate_inr >= 0),
    extra_guest_fee NUMERIC(10,2) CHECK (extra_guest_fee >= 0),
    has_pool        BOOLEAN      DEFAULT FALSE,
    checkin_time    TIME,
    checkout_time   TIME,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  properties                IS 'Master catalogue of all managed rental properties.';
COMMENT ON COLUMN properties.id             IS 'Human-readable slug identifier, e.g. villa-b1.';
COMMENT ON COLUMN properties.base_rate_inr  IS 'Nightly base rate in Indian Rupees.';
COMMENT ON COLUMN properties.extra_guest_fee IS 'Additional charge per guest beyond the base occupancy.';

-- Seed Villa B1
INSERT INTO properties (id, name, location, bedrooms, max_guests, base_rate_inr, extra_guest_fee, has_pool, checkin_time, checkout_time)
VALUES (
    'villa-b1',
    'Villa B1',
    'Assagao, North Goa',
    3,
    6,
    18000.00,
    2000.00,
    TRUE,
    '14:00',
    '11:00'
) ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- TABLE: reservations
-- Booking records linking guests to properties.
-- ============================================================
CREATE TABLE IF NOT EXISTS reservations (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref     VARCHAR(30)  NOT NULL UNIQUE,      -- e.g. NIS-2024-0891
    guest_id        UUID         NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,
    property_id     VARCHAR(50)  NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    checkin_date    DATE         NOT NULL,
    checkout_date   DATE         NOT NULL,
    num_guests      SMALLINT     NOT NULL CHECK (num_guests > 0),
    total_amount    NUMERIC(12,2),
    status          VARCHAR(20)  NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('pending','confirmed','checked_in','checked_out','cancelled')),
    channel         VARCHAR(30),                       -- booking.com, airbnb, direct, etc.
    notes           TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT reservations_dates_check CHECK (checkout_date > checkin_date)
);

COMMENT ON TABLE  reservations              IS 'Guest reservation records with full lifecycle status tracking.';
COMMENT ON COLUMN reservations.booking_ref  IS 'Human-readable booking reference, format NIS-YYYY-NNNN.';
COMMENT ON COLUMN reservations.channel      IS 'Originating booking channel (airbnb, booking, direct, etc.).';

CREATE INDEX IF NOT EXISTS idx_reservations_guest_id    ON reservations (guest_id);
CREATE INDEX IF NOT EXISTS idx_reservations_property_id ON reservations (property_id);
CREATE INDEX IF NOT EXISTS idx_reservations_checkin     ON reservations (checkin_date);
CREATE INDEX IF NOT EXISTS idx_reservations_booking_ref ON reservations (booking_ref);


-- ============================================================
-- TABLE: conversations
-- One conversation per guest-stay interaction thread.
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_id        UUID         NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    reservation_id  UUID         REFERENCES reservations(id) ON DELETE SET NULL,
    property_id     VARCHAR(50)  NOT NULL REFERENCES properties(id),
    channel         VARCHAR(30)  NOT NULL,             -- whatsapp, airbnb, direct, etc.
    status          VARCHAR(20)  NOT NULL DEFAULT 'open'
                    CHECK (status IN ('open','pending','resolved','escalated')),
    opened_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    assigned_agent  VARCHAR(120),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  conversations              IS 'Groups messages into logical guest conversation threads.';
COMMENT ON COLUMN conversations.channel      IS 'The primary channel for this conversation thread.';
COMMENT ON COLUMN conversations.assigned_agent IS 'Human agent assigned for AGENT_REVIEW or ESCALATE actions.';

CREATE INDEX IF NOT EXISTS idx_conversations_guest_id    ON conversations (guest_id);
CREATE INDEX IF NOT EXISTS idx_conversations_property_id ON conversations (property_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status      ON conversations (status);


-- ============================================================
-- TABLE: messages
-- Individual messages within a conversation.
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID         NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    source          VARCHAR(30)  NOT NULL,
    direction       VARCHAR(10)  NOT NULL CHECK (direction IN ('inbound','outbound')),
    message_text    TEXT         NOT NULL,
    query_type      VARCHAR(40),
    timestamp       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    booking_ref     VARCHAR(30),
    raw_payload     JSONB,                             -- Original webhook payload for audit
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  messages              IS 'Individual messages (both inbound guest and outbound AI/agent replies).';
COMMENT ON COLUMN messages.direction    IS 'inbound = from guest; outbound = from system or agent.';
COMMENT ON COLUMN messages.raw_payload  IS 'Full original webhook payload stored for debugging and audit.';
COMMENT ON COLUMN messages.query_type   IS 'Classified query type, populated for inbound messages.';

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages (conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp       ON messages (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_query_type      ON messages (query_type);


-- ============================================================
-- TABLE: ai_logs
-- Audit log of every Claude AI call and its output.
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_logs (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id          UUID         NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    model_used          VARCHAR(60)  NOT NULL,
    query_type          VARCHAR(40)  NOT NULL,
    drafted_reply       TEXT         NOT NULL,
    confidence_score    NUMERIC(5,4) NOT NULL CHECK (confidence_score BETWEEN 0 AND 1),
    action              VARCHAR(20)  NOT NULL CHECK (action IN ('auto_send','agent_review','escalate')),
    fallback_used       BOOLEAN      NOT NULL DEFAULT FALSE,
    processing_time_ms  NUMERIC(8,2),
    input_tokens        INTEGER,
    output_tokens       INTEGER,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  ai_logs                   IS 'Full audit trail of AI-generated responses for every inbound message.';
COMMENT ON COLUMN ai_logs.confidence_score  IS 'Score between 0 and 1; drives the action directive.';
COMMENT ON COLUMN ai_logs.action            IS 'auto_send | agent_review | escalate';
COMMENT ON COLUMN ai_logs.fallback_used     IS 'TRUE when Claude was unavailable and a static fallback was returned.';
COMMENT ON COLUMN ai_logs.input_tokens      IS 'Tokens consumed in the prompt (for cost tracking).';
COMMENT ON COLUMN ai_logs.output_tokens     IS 'Tokens in the AI response (for cost tracking).';

CREATE INDEX IF NOT EXISTS idx_ai_logs_message_id       ON ai_logs (message_id);
CREATE INDEX IF NOT EXISTS idx_ai_logs_action           ON ai_logs (action);
CREATE INDEX IF NOT EXISTS idx_ai_logs_confidence       ON ai_logs (confidence_score);
CREATE INDEX IF NOT EXISTS idx_ai_logs_created_at       ON ai_logs (created_at DESC);


-- ============================================================
-- FUNCTION: auto-update updated_at timestamps
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to all tables with updated_at
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['guests','properties','reservations','conversations'] LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%s_updated_at
             BEFORE UPDATE ON %s
             FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()',
            t, t
        );
    END LOOP;
END;
$$;
