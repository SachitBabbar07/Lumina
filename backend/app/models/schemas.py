# ============================================================
# app/models/schemas.py — LUMINA API Pydantic Models
# Strictly adheres to API_CONTRACT.md v1.0 and BACKEND_SPEC.md
# ============================================================

from __future__ import annotations

from enum import Enum
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, model_validator


# -------------------------------------------------------
# Shared / Common
# -------------------------------------------------------

class ErrorResponse(BaseModel):
    """Standard error response returned by all endpoints on failure."""
    error: str = Field(..., description="Short error code or category.")
    detail: str = Field(..., description="Human-readable error message.")


class HealthResponse(BaseModel):
    """Health probe response."""
    status: str = "ok"
    version: str = "0.1.0"


# -------------------------------------------------------
# POST /api/extract (Concept Extraction)
# -------------------------------------------------------

class NodeCategory(str, Enum):
    """Semantic category of a concept node in the knowledge graph."""
    CORE = "core"
    PROCESS = "process"
    COMPONENT = "component"
    EVENT = "event"
    PERSON = "person"
    DEFINITION = "definition"


class ConceptNode(BaseModel):
    """A single atomic concept node within the knowledge graph."""
    model_config = ConfigDict(extra="ignore")

    id: str = Field(..., description="Unique node identifier, e.g. 'node_1'.")
    label: str = Field(..., description="Human-readable name of the concept.")
    description: str = Field(
        ...,
        max_length=180,
        description="One-sentence summary of the concept (~15 words).",
    )
    category: NodeCategory = Field(
        ...,
        description="Semantic role of this concept in the graph.",
    )


class ConceptEdge(BaseModel):
    """A directed semantic relationship between two concept nodes."""
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str = Field(default="", description="Unique edge identifier.")
    source: str = Field(..., description="Source node ID.")
    target: str = Field(..., description="Target node ID.")
    relationship: str = Field(
        ...,
        description="Directed relationship verb (e.g. 'enables', 'requires', 'produces').",
    )

    @model_validator(mode="before")
    @classmethod
    def normalize_fields(cls, data: dict):
        if isinstance(data, dict):
            # If id is missing, construct one from source and target
            if not data.get("id"):
                src = data.get("source", "")
                tgt = data.get("target", "")
                data["id"] = f"e_{src}_{tgt}"
            # If label is passed instead of relationship, normalize to relationship
            if "relationship" not in data and "label" in data:
                data["relationship"] = data["label"]
            elif "relationship" in data and not data.get("label"):
                data["label"] = data["relationship"]
        return data


class ConceptMap(BaseModel):
    """Complete concept map returned by the extraction endpoint."""
    model_config = ConfigDict(extra="ignore")

    topic: str = Field(..., description="The original topic submitted by the user.")
    summary: str = Field(
        default="",
        description="A 1-2 sentence executive overview of the concept map.",
    )
    nodes: list[ConceptNode] = Field(
        ...,
        min_length=8,
        max_length=15,
        description="List of 8 to 15 concept nodes.",
    )
    edges: list[ConceptEdge] = Field(
        ...,
        min_length=1,
        description="Directed edges connecting the concepts.",
    )


class ExtractRequest(BaseModel):
    """Request payload for concept extraction."""
    topic: str = Field(..., min_length=1, max_length=200, description="Topic to map.")


# ExtractResponse is identical to ConceptMap
ExtractResponse = ConceptMap


# -------------------------------------------------------
# POST /api/explain (Adaptive Explanation)
# -------------------------------------------------------

class DifficultyLevel(str, Enum):
    ELI5 = "eli5"
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class ExplainRequest(BaseModel):
    concept: str = Field(..., min_length=1)
    topic_context: str = Field(..., min_length=1)
    level: DifficultyLevel = Field(default=DifficultyLevel.BEGINNER)


class ExplainResponse(BaseModel):
    concept: Optional[str] = None
    level: Optional[str] = None
    explanation: str = Field(..., description="Detailed explanation text.")
    analogy: Optional[str] = Field(None, description="Relatable analogy.")
    example: Optional[str] = Field(None, description="Concrete real-world example.")
    key_terms: list[str] = Field(default_factory=list, description="3-5 key terms.")


# Aliases for compatibility
ExplanationRequest = ExplainRequest
ExplanationResponse = ExplainResponse


# -------------------------------------------------------
# POST /api/quiz (Relational Quiz Assessment)
# -------------------------------------------------------

class QuizRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    concepts: list[str] = Field(..., min_length=1)
    num_questions: int = Field(default=4, ge=1, le=10)


class QuizQuestion(BaseModel):
    id: str = Field(default="", description="Question ID.")
    question: str = Field(..., description="Question testing concept relationships.")
    options: list[str] = Field(..., min_length=4, max_length=4, description="Exactly 4 options.")
    correct_index: int = Field(..., ge=0, le=3, description="Index 0-3 of the correct option.")
    explanation: str = Field(..., description="Educational explanation for why the answer is correct.")

    @model_validator(mode="before")
    @classmethod
    def ensure_id(cls, data: dict):
        if isinstance(data, dict) and not data.get("id"):
            import uuid
            data["id"] = f"q_{uuid.uuid4().hex[:6]}"
        return data


class QuizResponse(BaseModel):
    topic: str
    questions: list[QuizQuestion]


# -------------------------------------------------------
# POST /api/narrate (Voice Narration)
# -------------------------------------------------------

class NarrateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)

NarrationRequest = NarrateRequest
