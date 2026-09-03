"""
app/routers/concepts.py — Concept Graph Endpoints
Implements POST /api/extract according to API_CONTRACT.md v1.0
"""

import logging
from fastapi import APIRouter, HTTPException, status

from app.models.schemas import (
    ConceptMap,
    ErrorResponse,
    ExtractRequest,
)
from app.services.concept_extractor import extract_concepts

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["concepts"])


@router.post(
    "/extract",
    response_model=ConceptMap,
    status_code=status.HTTP_200_OK,
    responses={
        400: {"model": ErrorResponse, "description": "Validation failure"},
        500: {"model": ErrorResponse, "description": "Extraction failure"},
    },
    summary="Extract concept map from a topic",
    description="Decomposes a topic into 8-15 connected concept nodes with semantic relationships.",
)
async def extract_endpoint(payload: dict):
    """
    Accepts: { "topic": "Photosynthesis" }
    Returns: ConceptMap
    """
    raw_topic = payload.get("topic", "")
    if not isinstance(raw_topic, str) or not raw_topic.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "validation_error", "detail": "Topic must not be empty."},
        )

    topic = raw_topic.strip()
    if len(topic) > 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "validation_error", "detail": "Topic must be 200 characters or fewer."},
        )

    try:
        concept_map = await extract_concepts(topic)
        return concept_map
    except ValueError as exc:
        logger.warning(f"Validation error during extraction: {exc}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "validation_error", "detail": str(exc)},
        )
    except Exception as exc:
        logger.error(f"Extraction failed unexpectedly: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": "extraction_failed", "detail": "Failed to extract concept map."},
        )
