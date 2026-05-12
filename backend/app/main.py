"""
Nistula Guest Message Handling System — FastAPI Application Entry Point.

Registers:
  - CORS middleware
  - API routers (webhook)
  - Health check endpoint
  - Global exception handlers
  - Swagger / ReDoc documentation metadata
"""

from __future__ import annotations

import logging
import time
from datetime import datetime

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config.settings import settings
from app.models.message_models import HealthResponse
from app.routes import webhook

# ── Logging configuration ──────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ── FastAPI application ────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered guest message handling system for Nistula Stays. "
        "Receives messages from multiple hospitality channels, classifies them, "
        "generates professional AI-drafted replies via Claude, and returns "
        "structured responses with confidence scores and action directives."
    ),
    contact={
        "name": "Nistula Technical Assessment",
        "url": "https://github.com/nistula/guest-message-handler",
    },
    license_info={"name": "MIT"},
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request timing middleware ──────────────────────────────────────────────────
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    """Attach X-Process-Time header to every response (milliseconds)."""
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = (time.perf_counter() - start) * 1000
    response.headers["X-Process-Time"] = f"{elapsed:.2f}ms"
    return response


# ── Global exception handlers ──────────────────────────────────────────────────
@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(
        status_code=404,
        content={"error": "Resource not found", "path": str(request.url)},
    )


@app.exception_handler(500)
async def server_error_handler(request: Request, exc):
    logger.exception("Unhandled server error on %s", request.url)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error. Please contact support."},
    )


# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(webhook.router, prefix="/api/v1")


# ── Health check ───────────────────────────────────────────────────────────────
@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["System"],
    summary="Health check",
    description="Returns the current health status and version of the API.",
)
async def health_check() -> HealthResponse:
    """Lightweight liveness probe — no external dependencies checked."""
    logger.debug("Health check called")
    return HealthResponse(
        status="healthy",
        version=settings.APP_VERSION,
        timestamp=datetime.utcnow(),
    )


# ── Root redirect info ─────────────────────────────────────────────────────────
@app.get("/", tags=["System"], summary="API root")
async def root():
    """API root — returns basic service info and useful links."""
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health",
        "webhook": "/api/v1/webhook/message",
    }


# ── Startup / shutdown events ──────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    logger.info("🚀 %s v%s started", settings.APP_NAME, settings.APP_VERSION)
    logger.info("📖 Swagger docs: http://127.0.0.1:8000/docs")
    if not settings.ANTHROPIC_API_KEY:
        logger.warning(
            "⚠️  ANTHROPIC_API_KEY not set — AI calls will use fallback responses."
        )


@app.on_event("shutdown")
async def on_shutdown():
    logger.info("🛑 %s shutting down", settings.APP_NAME)
