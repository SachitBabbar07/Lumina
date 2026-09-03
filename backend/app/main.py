"""
app/main.py — LUMINA API Server Entrypoint
FastAPI application with Groq LPU engine, CORS, health probes, and error handling.
"""

import logging
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.models.schemas import ErrorResponse, HealthResponse
from app.routers import concepts

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("lumina.api")

# Initialize FastAPI app
app = FastAPI(
    title="LUMINA API",
    description="AI-powered knowledge-graph and educational concept mapping backend powered by Groq.",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# -------------------------------------------------------
# CORS Configuration
# -------------------------------------------------------
allowed_origins = [
    settings.FRONTEND_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(allowed_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------
# Routers
# -------------------------------------------------------
app.include_router(concepts.router)


# -------------------------------------------------------
# Health Check Endpoints
# -------------------------------------------------------
@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["system"],
    summary="Health check probe",
)
async def health_check():
    """Returns 200 OK if service is healthy. Used for Railway/Render probes."""
    return HealthResponse(status="ok", version="0.1.0")


@app.get(
    "/api/health",
    response_model=HealthResponse,
    tags=["system"],
    summary="API Health check probe",
)
async def api_health_check():
    """Prefix-matched health probe for API client."""
    return HealthResponse(status="ok", version="0.1.0")


@app.get("/", tags=["system"], summary="Root API Index")
async def root():
    return {
        "name": "LUMINA API",
        "version": "0.1.0",
        "status": "operational",
        "docs": "/docs",
        "health": "/health",
        "llm_engine": f"Groq ({settings.GROQ_MODEL})",
    }


# -------------------------------------------------------
# Global Exception Handlers
# -------------------------------------------------------
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Formats HTTPExceptions to match the ErrorResponse contract."""
    if isinstance(exc.detail, dict) and "error" in exc.detail:
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error="http_error",
            detail=str(exc.detail),
        ).model_dump(),
    )


@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    logger.warning(f"Validation error handled: {exc}")
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content=ErrorResponse(error="validation_error", detail=str(exc)).model_dump(),
    )


@app.exception_handler(TimeoutError)
async def timeout_error_handler(request: Request, exc: TimeoutError):
    logger.error(f"Upstream timeout: {exc}")
    return JSONResponse(
        status_code=status.HTTP_504_GATEWAY_TIMEOUT,
        content=ErrorResponse(error="timeout", detail="The upstream service timed out.").model_dump(),
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse(
            error="internal_error",
            detail="An unexpected error occurred processing your request.",
        ).model_dump(),
    )
