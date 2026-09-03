# LUMINA — Backend Specification

> **Owner:** Backend Developer (AI Coding Agent: OX Alpha)
> **Stack:** FastAPI · Python 3.10+ · OpenAI GPT-4 · ElevenLabs
> **Deployment:** Railway (or Render)
> **Deadline:** August 29, 2026

---

## Table of Contents

1. [Project Setup](#1-project-setup)
2. [Configuration](#2-configuration)
3. [Pydantic Models](#3-pydantic-models)
4. [Main App](#4-main-app)
5. [GPT-4 Prompt Templates](#5-gpt-4-prompt-templates)
6. [Services](#6-services)
7. [Router Implementation](#7-router-implementation)
8. [Error Handling](#8-error-handling)
9. [Deployment](#9-deployment)
10. [Testing](#10-testing)

---

## 1. Project Setup

### Runtime

- **Python:** 3.10 or higher
- **Framework:** FastAPI
- **Server:** uvicorn (ASGI)

### Folder Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── concepts.py
│   │   └── voice.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── concept_extractor.py
│   │   ├── explanation_gen.py
│   │   ├── quiz_generator.py
│   │   └── voice_service.py
│   └── prompts/
│       ├── __init__.py
│       ├── extraction.py
│       ├── explanation.py
│       └── quiz.py
├── requirements.txt
├── .env.example
└── Dockerfile
```

Every `__init__.py` file can be empty. They exist only to make each directory a Python package.

### requirements.txt

```
fastapi==0.111.0
uvicorn[standard]==0.30.1
openai==1.35.7
pydantic==2.7.4
pydantic-settings==2.3.4
python-dotenv==1.0.1
httpx==0.27.0
```

> [!NOTE]
> Pin exact versions in production. The versions above are known-compatible as of mid-2026. Bump only when explicitly needed.

### .env.example

```env
# === Required ===
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# === Optional ===
ELEVENLABS_API_KEY=el-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# === Server ===
FRONTEND_URL=http://localhost:3000
HOST=0.0.0.0
PORT=8000
```

---

## 2. Configuration

**File:** `app/config.py`

```python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables / .env file.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    # --- Required ---
    OPENAI_API_KEY: str

    # --- Optional ---
    ELEVENLABS_API_KEY: str | None = None

    # --- Server ---
    FRONTEND_URL: str = "http://localhost:3000"
    HOST: str = "0.0.0.0"
    PORT: int = 8000


settings = Settings()
```

**Rules:**

- `OPENAI_API_KEY` — **must** be set or the app fails at startup.
- `ELEVENLABS_API_KEY` — optional; when absent the `/api/narrate` endpoint returns HTTP 503.
- `FRONTEND_URL` — used in CORS `allow_origins`. In production set to the Vercel deployment URL (e.g. `https://lumina-app.vercel.app`).
- `HOST` and `PORT` — default to `0.0.0.0:8000`; Railway overrides `PORT` via its own env.

---

## 3. Pydantic Models

**File:** `app/models/schemas.py`

Every request and response body in the API **must** use these models. Do not use raw dicts.

```python
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


# ────────────────────────────────────────────
# Concept Map (used by POST /api/extract)
# ────────────────────────────────────────────

class ConceptNode(BaseModel):
    """A single concept within the knowledge graph."""
    id: str = Field(
        ...,
        description="Unique identifier, e.g. 'node_1'.",
        examples=["node_1"],
    )
    label: str = Field(
        ...,
        description="Human-readable name of the concept.",
        examples=["Photosynthesis"],
    )
    category: Literal[
        "core",
        "subtopic",
        "application",
        "example",
        "prerequisite",
    ] = Field(
        ...,
        description="Semantic role of this concept in the graph.",
    )
    description: str = Field(
        ...,
        description="One-sentence summary of this concept.",
        examples=["The process by which plants convert light energy into chemical energy."],
    )


class ConceptEdge(BaseModel):
    """A directed relationship between two concept nodes."""
    source: str = Field(..., description="ID of the source node.")
    target: str = Field(..., description="ID of the target node.")
    label: str = Field(
        ...,
        description="Short label describing the relationship.",
        examples=["enables", "is a type of", "requires"],
    )


class ConceptMap(BaseModel):
    """Complete concept map returned by the extraction endpoint."""
    topic: str = Field(..., description="The original topic submitted by the user.")
    nodes: list[ConceptNode] = Field(
        ...,
        min_length=1,
        description="List of concept nodes (8-15 expected).",
    )
    edges: list[ConceptEdge] = Field(
        ...,
        min_length=1,
        description="List of directed edges connecting nodes.",
    )


# ────────────────────────────────────────────
# Explanation (used by POST /api/explain)
# ────────────────────────────────────────────

class ExplanationRequest(BaseModel):
    concept: str = Field(
        ...,
        min_length=1,
        description="The concept to explain.",
        examples=["Photosynthesis"],
    )
    topic_context: str = Field(
        ...,
        min_length=1,
        description="The broader topic the concept belongs to.",
        examples=["Biology"],
    )
    level: Literal["eli5", "beginner", "intermediate", "advanced"] = Field(
        default="beginner",
        description="Difficulty level of the explanation.",
    )


class ExplanationResponse(BaseModel):
    concept: str
    level: str
    explanation: str = Field(..., description="Main explanation text (2-4 paragraphs).")
    analogy: str = Field(..., description="A relatable analogy for the concept.")
    example: str = Field(..., description="A concrete real-world example.")
    key_terms: list[str] = Field(
        ...,
        description="3-5 key terms or phrases the learner should know.",
    )


# ────────────────────────────────────────────
# Quiz (used by POST /api/quiz)
# ────────────────────────────────────────────

class QuizRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    concepts: list[str] = Field(
        ...,
        min_length=1,
        description="List of concept labels from the knowledge graph.",
    )
    num_questions: int = Field(
        default=5,
        ge=1,
        le=10,
        description="Number of quiz questions to generate.",
    )


class QuizQuestion(BaseModel):
    question: str = Field(..., description="The question text.")
    options: list[str] = Field(
        ...,
        min_length=4,
        max_length=4,
        description="Exactly 4 answer options.",
    )
    correct_index: int = Field(
        ...,
        ge=0,
        le=3,
        description="Zero-based index of the correct option.",
    )
    explanation: str = Field(
        ...,
        description="Why the correct answer is right.",
    )


class QuizResponse(BaseModel):
    topic: str
    questions: list[QuizQuestion]


# ────────────────────────────────────────────
# Voice / Narration (used by POST /api/narrate)
# ────────────────────────────────────────────

class NarrationRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="Text to convert to speech.",
    )


# ────────────────────────────────────────────
# Shared / Utility
# ────────────────────────────────────────────

class ErrorResponse(BaseModel):
    error: str = Field(..., description="Short error code or category.")
    detail: str = Field(..., description="Human-readable error message.")


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    version: str = "0.1.0"
```

---

## 4. Main App

**File:** `app/main.py`

```python
import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.models.schemas import ErrorResponse
from app.routers import concepts, voice

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="LUMINA API",
    description="AI-powered educational knowledge-graph backend.",
    version="0.1.0",
)

# ── CORS ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────
app.include_router(concepts.router)
app.include_router(voice.router)


# ── Health Check ──────────────────────────────────────
@app.get("/health", response_model=dict)
async def health_check():
    return {"status": "ok", "version": "0.1.0"}


# ── Global Exception Handlers ────────────────────────
@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    logger.error(f"Validation error: {exc}")
    return JSONResponse(
        status_code=400,
        content=ErrorResponse(error="validation_error", detail=str(exc)).model_dump(),
    )


@app.exception_handler(TimeoutError)
async def timeout_error_handler(request: Request, exc: TimeoutError):
    logger.error(f"Timeout: {exc}")
    return JSONResponse(
        status_code=504,
        content=ErrorResponse(error="timeout", detail="The request timed out.").model_dump(),
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="internal_error",
            detail="An unexpected error occurred.",
        ).model_dump(),
    )
```

**Key requirements:**

| Concern | Detail |
|---|---|
| CORS | Only `settings.FRONTEND_URL` is allowed as origin. In production this is the Vercel URL. |
| Health | `GET /health` returns `{ "status": "ok", "version": "0.1.0" }`. Use this for Railway health checks. |
| Logging | All errors logged to stdout (Railway captures stdout automatically). |
| Exception handlers | Catch `ValueError` → 400, `TimeoutError` → 504, catch-all `Exception` → 500. All return `ErrorResponse` JSON. |

---

## 5. GPT-4 Prompt Templates

> [!IMPORTANT]
> This is the **most critical section**. The quality of LUMINA's output depends entirely on these prompts. Implement them **exactly** as written. Do not paraphrase, shorten, or "improve" them without explicit approval.

---

### 5.1 Extraction Prompt

**File:** `app/prompts/extraction.py`

```python
EXTRACTION_SYSTEM_PROMPT = """\
You are an expert educational concept mapper. Your job is to take a topic and \
decompose it into a structured knowledge graph that helps learners understand \
the topic and the relationships between its key ideas.

## RULES

1. Generate between 8 and 15 concept nodes (inclusive).
2. The FIRST node (id: "node_1") MUST be the main topic itself.
3. Every other node is a concept that is directly relevant to understanding the topic.
4. Each node must have:
   - "id": a unique string in the format "node_1", "node_2", etc.
   - "label": a short, human-readable name (2-5 words max).
   - "category": one of "core", "subtopic", "application", "example", "prerequisite".
   - "description": exactly one sentence describing the concept.
5. Generate directed edges that represent meaningful educational relationships. \
   Each edge connects a "source" node to a "target" node with a short "label" \
   describing the relationship (e.g. "enables", "is a type of", "requires", \
   "is used in", "leads to", "consists of").
6. Every node must be connected to at least one other node (no orphans).
7. Aim for educational coherence — the graph should tell a story a student can follow.
8. Categories should be distributed: at least 1 core, at least 2 subtopics, \
   and at least 1 application or example.

## OUTPUT FORMAT

Return ONLY valid JSON matching this exact schema — no markdown, no commentary:

{
  "topic": "<original topic>",
  "nodes": [
    {
      "id": "node_1",
      "label": "<label>",
      "category": "<core|subtopic|application|example|prerequisite>",
      "description": "<one sentence>"
    }
  ],
  "edges": [
    {
      "source": "node_1",
      "target": "node_2",
      "label": "<relationship>"
    }
  ]
}
"""


def build_extraction_user_prompt(topic: str) -> str:
    """Build the user message for concept extraction."""
    return (
        f"Create a comprehensive educational concept map for the topic: "
        f"\"{topic}\"\n\n"
        f"Remember:\n"
        f"- 8-15 nodes, first node is the main topic\n"
        f"- Meaningful directed edges with relationship labels\n"
        f"- Every node connected (no orphans)\n"
        f"- Return ONLY valid JSON"
    )
```

---

### 5.2 Explanation Prompt

**File:** `app/prompts/explanation.py`

```python
EXPLANATION_SYSTEM_PROMPT = """\
You are a world-class educator who adapts explanations to match a learner's \
level. You will be given a concept and the broader topic it belongs to. \
Explain the concept at the specified difficulty level.

## OUTPUT FORMAT

Return ONLY valid JSON matching this exact schema — no markdown, no commentary:

{
  "explanation": "<2-4 paragraphs of explanation>",
  "analogy": "<a single relatable analogy>",
  "example": "<a concrete real-world example>",
  "key_terms": ["<term1>", "<term2>", "<term3>"]
}
"""

LEVEL_INSTRUCTIONS: dict[str, str] = {
    "eli5": (
        "Explain this like I'm 5 years old. Use very simple words that a young "
        "child would understand. Include a fun, playful analogy (toys, animals, "
        "food, playground). Keep sentences short (under 12 words each). Use an "
        "excited, friendly tone. Avoid ANY technical jargon — if you must use a "
        "big word, immediately explain it in parentheses. The explanation should "
        "feel like a fun story."
    ),
    "beginner": (
        "Explain this for someone encountering the topic for the first time. "
        "Use clear, everyday language. Introduce terminology gently — define "
        "each new term when it first appears. Provide a real-world analogy the "
        "reader likely already understands. Give a practical example from daily "
        "life. The tone should be encouraging and approachable."
    ),
    "intermediate": (
        "Explain this for a learner with foundational knowledge of the topic. "
        "Use proper technical terminology but explain non-obvious terms. Discuss "
        "the underlying mechanisms and how this concept connects to related ideas. "
        "Provide a concrete, detailed example. Mention edge cases or common "
        "misconceptions if relevant. The tone should be informative and precise."
    ),
    "advanced": (
        "Explain this at full technical depth for an expert or advanced student. "
        "Use precise terminology without simplification. Discuss nuances, trade-offs, "
        "and current debates or open questions in the field. Reference foundational "
        "principles or theories. Provide a sophisticated example that demonstrates "
        "subtle aspects. The tone should be scholarly and rigorous."
    ),
}


def build_explanation_user_prompt(
    concept: str,
    topic_context: str,
    level: str,
) -> str:
    """Build the user message for explanation generation."""
    level_instruction = LEVEL_INSTRUCTIONS.get(level, LEVEL_INSTRUCTIONS["beginner"])
    return (
        f"Concept: \"{concept}\"\n"
        f"Broader topic: \"{topic_context}\"\n\n"
        f"Level: {level.upper()}\n\n"
        f"Instructions for this level:\n{level_instruction}\n\n"
        f"Provide 3-5 key terms in the key_terms array.\n"
        f"Return ONLY valid JSON."
    )
```

---

### 5.3 Quiz Prompt

**File:** `app/prompts/quiz.py`

```python
QUIZ_SYSTEM_PROMPT = """\
You are an expert educational assessment designer. You create multiple-choice \
questions that test genuine UNDERSTANDING of concepts and the RELATIONSHIPS \
between them — not rote memorization of definitions.

## RULES

1. Each question must test how concepts relate, interact, or depend on each other.
2. Avoid trivial "What is the definition of X?" questions.
3. Good question patterns:
   - "What would happen if X were removed from the system?"
   - "Which concept is a prerequisite for understanding Y?"
   - "How does X enable/influence/lead to Y?"
   - "What is the relationship between X and Y?"
   - Scenario-based: "In situation S, which concept best explains the outcome?"
4. Each question has EXACTLY 4 options (indices 0-3).
5. Exactly ONE option is correct; the other three are plausible but clearly wrong \
   upon careful thought.
6. Wrong options should be common misconceptions or closely related but incorrect ideas.
7. Provide a clear, educational explanation for WHY the correct answer is right.

## OUTPUT FORMAT

Return ONLY valid JSON matching this exact schema — no markdown, no commentary:

{
  "questions": [
    {
      "question": "<question text>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correct_index": 0,
      "explanation": "<why the correct answer is right>"
    }
  ]
}
"""


def build_quiz_user_prompt(
    topic: str,
    concepts: list[str],
    num_questions: int,
) -> str:
    """Build the user message for quiz generation."""
    concept_list = ", ".join(f'"{c}"' for c in concepts)
    return (
        f"Topic: \"{topic}\"\n"
        f"Concepts from the knowledge graph: [{concept_list}]\n\n"
        f"Generate exactly {num_questions} multiple-choice questions.\n\n"
        f"Focus on RELATIONSHIPS between these concepts — how they connect, "
        f"depend on, or influence each other.\n"
        f"Return ONLY valid JSON."
    )
```

---

## 6. Services

### 6.1 Concept Extractor

**File:** `app/services/concept_extractor.py`

```python
import json
import logging

from openai import AsyncOpenAI

from app.config import settings
from app.models.schemas import ConceptMap
from app.prompts.extraction import (
    EXTRACTION_SYSTEM_PROMPT,
    build_extraction_user_prompt,
)

logger = logging.getLogger(__name__)

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

MODEL = "gpt-4o"
TEMPERATURE = 0.7
TIMEOUT = 30          # seconds
MAX_RETRIES = 1       # retry once on failure


async def extract_concepts(topic: str) -> ConceptMap:
    """
    Call GPT-4 to decompose a topic into a concept map.

    Steps:
      1. Send system + user prompt with response_format=json_object.
      2. Parse the JSON response.
      3. Validate with Pydantic (ConceptMap).
      4. Check node count (8-15) and edge integrity (all source/target IDs
         must reference existing node IDs).
      5. If validation fails, retry once with the same prompt.

    Raises:
        ValueError: If topic is empty.
        TimeoutError: If OpenAI does not respond within TIMEOUT seconds.
        RuntimeError: If extraction fails after retries.
    """
    if not topic or not topic.strip():
        raise ValueError("Topic must not be empty.")

    user_prompt = build_extraction_user_prompt(topic.strip())
    last_error: Exception | None = None

    for attempt in range(1 + MAX_RETRIES):
        try:
            response = await client.chat.completions.create(
                model=MODEL,
                temperature=TEMPERATURE,
                response_format={"type": "json_object"},
                timeout=TIMEOUT,
                messages=[
                    {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
            )

            raw = response.choices[0].message.content
            data = json.loads(raw)
            concept_map = ConceptMap(**data)

            # ── Validate node count ──
            node_count = len(concept_map.nodes)
            if not (8 <= node_count <= 15):
                raise ValueError(
                    f"Expected 8-15 nodes, got {node_count}."
                )

            # ── Validate edge integrity ──
            valid_ids = {n.id for n in concept_map.nodes}
            for edge in concept_map.edges:
                if edge.source not in valid_ids:
                    raise ValueError(
                        f"Edge source '{edge.source}' is not a valid node ID."
                    )
                if edge.target not in valid_ids:
                    raise ValueError(
                        f"Edge target '{edge.target}' is not a valid node ID."
                    )

            return concept_map

        except (json.JSONDecodeError, ValueError, KeyError) as exc:
            last_error = exc
            logger.warning(
                f"Extraction attempt {attempt + 1} failed: {exc}"
            )
            continue

    raise RuntimeError(
        f"Concept extraction failed after {1 + MAX_RETRIES} attempts: {last_error}"
    )
```

---

### 6.2 Explanation Generator

**File:** `app/services/explanation_gen.py`

```python
import json
import logging

from openai import AsyncOpenAI

from app.config import settings
from app.models.schemas import ExplanationResponse
from app.prompts.explanation import (
    EXPLANATION_SYSTEM_PROMPT,
    build_explanation_user_prompt,
)

logger = logging.getLogger(__name__)

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

MODEL = "gpt-4o"
TEMPERATURE = 0.8
TIMEOUT = 30


async def generate_explanation(
    concept: str,
    topic_context: str,
    level: str,
) -> ExplanationResponse:
    """
    Generate a level-appropriate explanation for a concept.

    Raises:
        RuntimeError: If GPT-4 returns invalid JSON.
    """
    user_prompt = build_explanation_user_prompt(concept, topic_context, level)

    response = await client.chat.completions.create(
        model=MODEL,
        temperature=TEMPERATURE,
        response_format={"type": "json_object"},
        timeout=TIMEOUT,
        messages=[
            {"role": "system", "content": EXPLANATION_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    )

    raw = response.choices[0].message.content

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        logger.error(f"Explanation JSON decode error: {exc}")
        raise RuntimeError("Failed to parse explanation response from GPT-4.")

    return ExplanationResponse(
        concept=concept,
        level=level,
        explanation=data["explanation"],
        analogy=data["analogy"],
        example=data["example"],
        key_terms=data["key_terms"],
    )
```

---

### 6.3 Quiz Generator

**File:** `app/services/quiz_generator.py`

```python
import json
import logging

from openai import AsyncOpenAI

from app.config import settings
from app.models.schemas import QuizQuestion, QuizResponse
from app.prompts.quiz import QUIZ_SYSTEM_PROMPT, build_quiz_user_prompt

logger = logging.getLogger(__name__)

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

MODEL = "gpt-4o"
TEMPERATURE = 0.7
TIMEOUT = 30


async def generate_quiz(
    topic: str,
    concepts: list[str],
    num_questions: int = 5,
) -> QuizResponse:
    """
    Generate a relationship-focused quiz about the given concepts.

    Validation:
      - Each question must have exactly 4 options.
      - correct_index must be 0-3.

    Raises:
        RuntimeError: If GPT-4 returns invalid or malformed JSON.
    """
    user_prompt = build_quiz_user_prompt(topic, concepts, num_questions)

    response = await client.chat.completions.create(
        model=MODEL,
        temperature=TEMPERATURE,
        response_format={"type": "json_object"},
        timeout=TIMEOUT,
        messages=[
            {"role": "system", "content": QUIZ_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    )

    raw = response.choices[0].message.content

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        logger.error(f"Quiz JSON decode error: {exc}")
        raise RuntimeError("Failed to parse quiz response from GPT-4.")

    questions: list[QuizQuestion] = []
    for q in data["questions"]:
        if len(q["options"]) != 4:
            raise RuntimeError(
                f"Expected 4 options, got {len(q['options'])} for question: "
                f"{q['question'][:60]}..."
            )
        if not (0 <= q["correct_index"] <= 3):
            raise RuntimeError(
                f"correct_index {q['correct_index']} out of range for question: "
                f"{q['question'][:60]}..."
            )
        questions.append(QuizQuestion(**q))

    return QuizResponse(topic=topic, questions=questions)
```

---

### 6.4 Voice Service

**File:** `app/services/voice_service.py`

```python
import logging

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

ELEVENLABS_TTS_URL = "https://api.elevenlabs.io/v1/text-to-speech"
VOICE_ID = "21m00Tcm4TlvDq8ikWAM"  # "Rachel" — clear, neutral English voice
MODEL_ID = "eleven_monolingual_v1"
TIMEOUT = 30  # seconds


class ElevenLabsUnavailableError(Exception):
    """Raised when ElevenLabs API key is missing or the service is unreachable."""
    pass


async def narrate_text(text: str) -> bytes:
    """
    Convert text to speech using ElevenLabs API.

    Returns:
        Raw MP3 audio bytes.

    Raises:
        ElevenLabsUnavailableError: If API key is not configured or the API
            returns a non-200 status.
    """
    if not settings.ELEVENLABS_API_KEY:
        raise ElevenLabsUnavailableError(
            "ElevenLabs API key is not configured."
        )

    url = f"{ELEVENLABS_TTS_URL}/{VOICE_ID}"
    headers = {
        "xi-api-key": settings.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }
    payload = {
        "text": text,
        "model_id": MODEL_ID,
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75,
        },
    }

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        response = await client.post(url, json=payload, headers=headers)

    if response.status_code != 200:
        logger.error(
            f"ElevenLabs API error {response.status_code}: "
            f"{response.text[:300]}"
        )
        raise ElevenLabsUnavailableError(
            f"ElevenLabs returned status {response.status_code}."
        )

    return response.content
```

---

## 7. Router Implementation

### 7.1 Concepts Router

**File:** `app/routers/concepts.py`

```python
import logging

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    ConceptMap,
    ErrorResponse,
    ExplanationRequest,
    ExplanationResponse,
    QuizRequest,
    QuizResponse,
)
from app.services.concept_extractor import extract_concepts
from app.services.explanation_gen import generate_explanation
from app.services.quiz_generator import generate_quiz

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["concepts"])


@router.post(
    "/extract",
    response_model=ConceptMap,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Extract a concept map from a topic",
)
async def extract_endpoint(payload: dict):
    """
    Accepts: { "topic": "Quantum Computing" }
    Returns: ConceptMap
    """
    topic = payload.get("topic", "").strip()
    if not topic:
        raise HTTPException(
            status_code=400,
            detail={"error": "validation_error", "detail": "Topic must not be empty."},
        )

    try:
        concept_map = await extract_concepts(topic)
        return concept_map
    except RuntimeError as exc:
        logger.error(f"Extraction failed: {exc}")
        raise HTTPException(
            status_code=500,
            detail={"error": "extraction_failed", "detail": str(exc)},
        )


@router.post(
    "/explain",
    response_model=ExplanationResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Generate a level-appropriate explanation",
)
async def explain_endpoint(req: ExplanationRequest):
    """
    Accepts: ExplanationRequest body.
    Returns: ExplanationResponse
    """
    try:
        result = await generate_explanation(
            concept=req.concept,
            topic_context=req.topic_context,
            level=req.level,
        )
        return result
    except RuntimeError as exc:
        logger.error(f"Explanation failed: {exc}")
        raise HTTPException(
            status_code=500,
            detail={"error": "explanation_failed", "detail": str(exc)},
        )


@router.post(
    "/quiz",
    response_model=QuizResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
    summary="Generate a concept-relationship quiz",
)
async def quiz_endpoint(req: QuizRequest):
    """
    Accepts: QuizRequest body.
    Returns: QuizResponse
    """
    try:
        result = await generate_quiz(
            topic=req.topic,
            concepts=req.concepts,
            num_questions=req.num_questions,
        )
        return result
    except RuntimeError as exc:
        logger.error(f"Quiz generation failed: {exc}")
        raise HTTPException(
            status_code=500,
            detail={"error": "quiz_failed", "detail": str(exc)},
        )
```

---

### 7.2 Voice Router

**File:** `app/routers/voice.py`

```python
import logging

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.models.schemas import ErrorResponse, NarrationRequest
from app.services.voice_service import ElevenLabsUnavailableError, narrate_text

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["voice"])


@router.post(
    "/narrate",
    responses={
        200: {"content": {"audio/mpeg": {}}},
        400: {"model": ErrorResponse},
        503: {"model": ErrorResponse},
    },
    summary="Convert text to speech audio",
)
async def narrate_endpoint(req: NarrationRequest):
    """
    Accepts: NarrationRequest body.
    Returns: StreamingResponse with audio/mpeg content.
    """
    try:
        audio_bytes = await narrate_text(req.text)
    except ElevenLabsUnavailableError as exc:
        logger.warning(f"Narration unavailable: {exc}")
        raise HTTPException(
            status_code=503,
            detail={
                "error": "narration_unavailable",
                "detail": str(exc),
            },
        )

    return StreamingResponse(
        content=iter([audio_bytes]),
        media_type="audio/mpeg",
        headers={
            "Content-Disposition": "inline; filename=narration.mp3",
        },
    )
```

---

## 8. Error Handling

### Error Response Contract

All error responses **must** conform to the `ErrorResponse` schema:

```json
{
  "error": "short_error_code",
  "detail": "Human-readable explanation of what went wrong."
}
```

### HTTP Status Code Map

| Status | When | `error` value |
|--------|------|---------------|
| **400** | Request body validation fails (empty topic, missing fields, invalid level) | `validation_error` |
| **500** | GPT-4 returns malformed JSON, Pydantic validation fails, or any other unhandled server error | `extraction_failed`, `explanation_failed`, `quiz_failed`, or `internal_error` |
| **503** | ElevenLabs API key is missing or ElevenLabs returns an error | `narration_unavailable` |
| **504** | OpenAI API does not respond within 30 seconds | `timeout` |

### Logging

- All errors are logged to stdout via Python's `logging` module at `ERROR` or `WARNING` level.
- Include the exception message and, for unexpected errors, the full traceback (`exc_info=True`).
- Railway captures stdout/stderr automatically — no log aggregation setup is needed.

---

## 9. Deployment

### Dockerfile

**File:** `backend/Dockerfile`

```dockerfile
# ── Stage 1: Build ────────────────────────────────
FROM python:3.12-slim AS builder

WORKDIR /build

COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# ── Stage 2: Runtime ──────────────────────────────
FROM python:3.12-slim

WORKDIR /app

# Copy installed packages from builder
COPY --from=builder /install /usr/local

# Copy application code
COPY . .

# Railway injects PORT as an env variable
ENV PORT=8000

EXPOSE ${PORT}

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
```

### Railway Deployment Steps

1. **Create a new Railway project** at [railway.app](https://railway.app).
2. **Connect the GitHub repo** (or push via Railway CLI).
3. **Set the root directory** to `backend/` in the Railway service settings.
4. **Add environment variables** on the Railway dashboard:

   | Variable | Value |
   |----------|-------|
   | `OPENAI_API_KEY` | `sk-...` |
   | `ELEVENLABS_API_KEY` | `el-...` (optional) |
   | `FRONTEND_URL` | `https://lumina-app.vercel.app` (your Vercel URL) |

5. Railway auto-detects the `Dockerfile` and builds.
6. The generated domain (e.g. `lumina-api-production.up.railway.app`) is your API base URL.
7. **Health check:** configure Railway to ping `GET /health`.

---

## 10. Testing

### Prerequisites

```bash
# Start the server locally
cd backend
cp .env.example .env
# Fill in your OPENAI_API_KEY in .env
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The server runs at `http://localhost:8000`.

---

### Test: Health Check

```bash
curl http://localhost:8000/health
```

**Expected response:**

```json
{
  "status": "ok",
  "version": "0.1.0"
}
```

---

### Test: Extract Concepts

```bash
curl -X POST http://localhost:8000/api/extract \
  -H "Content-Type: application/json" \
  -d '{"topic": "Photosynthesis"}'
```

**Expected response** (structure — actual content varies):

```json
{
  "topic": "Photosynthesis",
  "nodes": [
    {
      "id": "node_1",
      "label": "Photosynthesis",
      "category": "core",
      "description": "The process by which green plants convert light energy into chemical energy."
    },
    {
      "id": "node_2",
      "label": "Chloroplast",
      "category": "subtopic",
      "description": "The organelle where photosynthesis takes place."
    }
  ],
  "edges": [
    {
      "source": "node_1",
      "target": "node_2",
      "label": "occurs in"
    }
  ]
}
```

**Verify:** 8-15 nodes, all edge source/target IDs exist in nodes.

---

### Test: Explain a Concept

```bash
curl -X POST http://localhost:8000/api/explain \
  -H "Content-Type: application/json" \
  -d '{
    "concept": "Chloroplast",
    "topic_context": "Photosynthesis",
    "level": "eli5"
  }'
```

**Expected response:**

```json
{
  "concept": "Chloroplast",
  "level": "eli5",
  "explanation": "Imagine a tiny kitchen inside a leaf...",
  "analogy": "A chloroplast is like a solar panel on a house...",
  "example": "When you see a leaf in sunlight...",
  "key_terms": ["chloroplast", "sunlight", "leaf"]
}
```

---

### Test: Generate Quiz

```bash
curl -X POST http://localhost:8000/api/quiz \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Photosynthesis",
    "concepts": ["Photosynthesis", "Chloroplast", "Light Reactions", "Carbon Dioxide", "Glucose"],
    "num_questions": 3
  }'
```

**Expected response:**

```json
{
  "topic": "Photosynthesis",
  "questions": [
    {
      "question": "What would happen to the light reactions if chloroplasts were removed from a plant cell?",
      "options": [
        "Light reactions would stop entirely",
        "Light reactions would move to the mitochondria",
        "Light reactions would increase in efficiency",
        "Light reactions would continue in the cytoplasm"
      ],
      "correct_index": 0,
      "explanation": "Chloroplasts are the site of the light reactions..."
    }
  ]
}
```

**Verify:** Each question has exactly 4 options, `correct_index` is 0-3.

---

### Test: Narration

```bash
curl -X POST http://localhost:8000/api/narrate \
  -H "Content-Type: application/json" \
  -d '{"text": "Photosynthesis is the process by which plants convert sunlight into energy."}' \
  --output narration.mp3
```

**Expected:** `narration.mp3` file is saved and playable.

If `ELEVENLABS_API_KEY` is **not** set:

```json
{
  "error": "narration_unavailable",
  "detail": "ElevenLabs API key is not configured."
}
```

HTTP status: **503**.

---

### Test: Error — Empty Topic

```bash
curl -X POST http://localhost:8000/api/extract \
  -H "Content-Type: application/json" \
  -d '{"topic": ""}'
```

**Expected:** HTTP **400**

```json
{
  "error": "validation_error",
  "detail": "Topic must not be empty."
}
```

---

### Test: Error — Invalid Explain Level

```bash
curl -X POST http://localhost:8000/api/explain \
  -H "Content-Type: application/json" \
  -d '{
    "concept": "Chloroplast",
    "topic_context": "Photosynthesis",
    "level": "phd"
  }'
```

**Expected:** HTTP **422** (Pydantic rejects the invalid literal)

```json
{
  "detail": [
    {
      "type": "literal_error",
      "loc": ["body", "level"],
      "msg": "Input should be 'eli5', 'beginner', 'intermediate' or 'advanced'"
    }
  ]
}
```

---

> [!TIP]
> **Interactive docs** are auto-generated by FastAPI at `http://localhost:8000/docs` (Swagger UI) and `http://localhost:8000/redoc` (ReDoc). Use these during development for faster testing.
