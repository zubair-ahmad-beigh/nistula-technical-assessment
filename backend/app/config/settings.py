"""
Application configuration settings.
Loads environment variables from .env using python-dotenv.
"""

import os
from functools import lru_cache
from dotenv import load_dotenv

# Load .env file at import time
load_dotenv()


class Settings:
    """Central application settings derived from environment variables."""

    # ── Anthropic ──────────────────────────────────────────────────────────
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    CLAUDE_MODEL: str = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")

    # ── Database ───────────────────────────────────────────────────────────
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:password@localhost:5432/nistula_gms",
    )

    # ── App ────────────────────────────────────────────────────────────────
    APP_NAME: str = "Nistula Guest Message Handling System"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"

    # ── CORS ───────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    # ── Confidence thresholds ──────────────────────────────────────────────
    AUTO_SEND_THRESHOLD: float = 0.85
    AGENT_REVIEW_THRESHOLD: float = 0.60


@lru_cache()
def get_settings() -> Settings:
    """Return a cached singleton Settings instance."""
    return Settings()


settings = get_settings()
