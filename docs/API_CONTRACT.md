# LUMINA — API Contract

> **Version:** 1.0  
> **Last Updated:** August 25, 2026  
> **Status:** LOCKED — Changes require agreement from both frontend and backend developers  
> **Example Topic:** Photosynthesis (used throughout this document)

This document is the single source of truth for all communication between the LUMINA frontend and backend. Both developers will code independently against this contract. If it's not in this document, it doesn't exist.

---

## Table of Contents

1. [Base URL](#1-base-url)
2. [Authentication](#2-authentication)
3. [Common Headers](#3-common-headers)
4. [Error Response Format](#4-error-response-format)
5. [CORS Configuration](#5-cors-configuration)
6. [Rate Limits](#6-rate-limits)
7. [Endpoints](#7-endpoints)
   - [GET /api/health](#71-get-apihealth)
   - [POST /api/extract](#72-post-apiextract)
   - [POST /api/explain](#73-post-apiexplain)
   - [POST /api/quiz](#74-post-apiquiz)
   - [POST /api/narrate](#75-post-apinarrate)
8. [TypeScript Interfaces](#8-typescript-interfaces)
9. [Python Pydantic Models](#9-python-pydantic-models)
10. [Endpoint Summary Table](#10-endpoint-summary-table)

---

## 1. Base URL

| Environment | URL                          | Notes                                      |
|-------------|------------------------------|---------------------------------------------|
| Development | `http://localhost:8000`       | FastAPI dev server                          |
| Production  | Set via env variable         | Frontend reads `NEXT_PUBLIC_API_URL`        |

**Frontend usage:**

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
```

All endpoint paths below are relative to this base URL.

---

## 2. Authentication

**None.** This is a hackathon project. No API keys, no tokens, no auth headers.

---

## 3. Common Headers

Every request from the frontend **MUST** include:

```
Content-Type: application/json
Accept: application/json
```

**Exception:** `POST /api/narrate` — the *response* Content-Type is `audio/mpeg`, not JSON. The request itself is still JSON.

---

## 4. Error Response Format

All error responses across all endpoints use this **exact** shape:

```json
{
  "error": "Short error code or title",
  "detail": "Human-readable explanation of what went wrong"
}
```

**HTTP status codes used:**

| Code | Meaning                  | When                                          |
|------|--------------------------|-----------------------------------------------|
| 400  | Bad Request              | Missing/invalid fields in request body        |
| 500  | Internal Server Error    | GPT-4 API failure or unexpected server error  |
| 503  | Service Unavailable      | ElevenLabs API is down or unreachable         |
| 504  | Gateway Timeout          | GPT-4 did not respond within 30 seconds       |

**Example error response (400):**

```json
{
  "error": "Invalid request",
  "detail": "Field 'topic' is required and cannot be empty."
}
```

**Example error response (504):**

```json
{
  "error": "Timeout",
  "detail": "The AI model did not respond within 30 seconds. Please try again."
}
```

---

## 5. CORS Configuration

The backend **MUST** configure CORS to allow:

| Setting            | Value                                              |
|--------------------|----------------------------------------------------|
| Allowed Origins    | `http://localhost:3000` (dev), production URL (prod)|
| Allowed Methods    | `GET`, `POST`                                      |
| Allowed Headers    | `Content-Type`                                     |
| Allow Credentials  | `false`                                            |

**Backend implementation (FastAPI):**

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        # Add production URL here when deployed
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    allow_credentials=False,
)
```

---

## 6. Rate Limits

**None.** No rate limiting for the hackathon. Both developers should be aware that this means no throttling protection exists — the backend should still handle concurrent requests gracefully.

---

## 7. Endpoints

### 7.1 GET /api/health

**Purpose:** Health check. Frontend calls this on mount to verify the backend is reachable.

**Request:**
- Method: `GET`
- Body: None
- Query params: None

**Response (200 OK):**

```json
{
  "status": "ok"
}
```

**Error cases:** None — if the server is down, the request simply fails at the network level.

**Frontend usage:**

```typescript
// Call on app mount to show connection status
const res = await fetch(`${API_BASE}/api/health`);
const data = await res.json(); // { status: "ok" }
```

---

### 7.2 POST /api/extract

**Purpose:** Takes a topic string, sends it to GPT-4, and returns a structured concept map with nodes and edges suitable for rendering as a knowledge graph.

**Request:**

```
POST /api/extract
Content-Type: application/json
```

```json
{
  "topic": "Photosynthesis"
}
```

| Field   | Type     | Required | Constraints                    |
|---------|----------|----------|--------------------------------|
| `topic` | `string` | Yes      | Non-empty, max 200 characters  |

**Response (200 OK):**

```json
{
  "topic": "Photosynthesis",
  "summary": "Photosynthesis is the biological process by which green plants, algae, and some bacteria convert light energy into chemical energy stored in glucose, using carbon dioxide and water as raw materials and releasing oxygen as a byproduct.",
  "nodes": [
    {
      "id": "node_1",
      "label": "Photosynthesis",
      "description": "Process converting light energy into chemical energy",
      "category": "core"
    },
    {
      "id": "node_2",
      "label": "Chloroplast",
      "description": "Organelle where photosynthesis takes place",
      "category": "component"
    },
    {
      "id": "node_3",
      "label": "Chlorophyll",
      "description": "Green pigment that absorbs light energy",
      "category": "component"
    },
    {
      "id": "node_4",
      "label": "Light Reactions",
      "description": "Stage that captures light and produces ATP",
      "category": "process"
    },
    {
      "id": "node_5",
      "label": "Calvin Cycle",
      "description": "Stage that fixes carbon dioxide into glucose",
      "category": "process"
    },
    {
      "id": "node_6",
      "label": "Carbon Dioxide",
      "description": "Gas absorbed from atmosphere as carbon source",
      "category": "component"
    },
    {
      "id": "node_7",
      "label": "Water",
      "description": "Molecule split to provide electrons and hydrogen",
      "category": "component"
    },
    {
      "id": "node_8",
      "label": "Glucose",
      "description": "Sugar molecule produced as stored chemical energy",
      "category": "component"
    },
    {
      "id": "node_9",
      "label": "Oxygen",
      "description": "Byproduct gas released into the atmosphere",
      "category": "component"
    },
    {
      "id": "node_10",
      "label": "ATP",
      "description": "Energy currency molecule used to power reactions",
      "category": "component"
    },
    {
      "id": "node_11",
      "label": "Thylakoid Membrane",
      "description": "Inner membrane system housing light reaction machinery",
      "category": "component"
    },
    {
      "id": "node_12",
      "label": "Stroma",
      "description": "Fluid region where the Calvin Cycle occurs",
      "category": "component"
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2",
      "relationship": "occurs inside"
    },
    {
      "id": "edge_2",
      "source": "node_2",
      "target": "node_3",
      "relationship": "contains"
    },
    {
      "id": "edge_3",
      "source": "node_3",
      "target": "node_4",
      "relationship": "powers"
    },
    {
      "id": "edge_4",
      "source": "node_4",
      "target": "node_10",
      "relationship": "produces"
    },
    {
      "id": "edge_5",
      "source": "node_10",
      "target": "node_5",
      "relationship": "fuels"
    },
    {
      "id": "edge_6",
      "source": "node_6",
      "target": "node_5",
      "relationship": "feeds into"
    },
    {
      "id": "edge_7",
      "source": "node_7",
      "target": "node_4",
      "relationship": "split during"
    },
    {
      "id": "edge_8",
      "source": "node_5",
      "target": "node_8",
      "relationship": "produces"
    },
    {
      "id": "edge_9",
      "source": "node_4",
      "target": "node_9",
      "relationship": "releases"
    },
    {
      "id": "edge_10",
      "source": "node_4",
      "target": "node_11",
      "relationship": "occurs in"
    },
    {
      "id": "edge_11",
      "source": "node_5",
      "target": "node_12",
      "relationship": "occurs in"
    },
    {
      "id": "edge_12",
      "source": "node_2",
      "target": "node_11",
      "relationship": "contains"
    },
    {
      "id": "edge_13",
      "source": "node_2",
      "target": "node_12",
      "relationship": "contains"
    }
  ]
}
```

**Response field details:**

| Field     | Type       | Description                                         |
|-----------|------------|-----------------------------------------------------|
| `topic`   | `string`   | Echo of the requested topic                         |
| `summary` | `string`   | 1-3 sentence overview of the topic                  |
| `nodes`   | `Node[]`   | Array of 8-15 concept nodes                         |
| `edges`   | `Edge[]`   | Array of relationships connecting nodes              |

**Node fields:**

| Field         | Type     | Description                          | Constraints                                                  |
|---------------|----------|--------------------------------------|--------------------------------------------------------------|
| `id`          | `string` | Unique identifier                    | Format: `node_{n}` (1-indexed)                               |
| `label`       | `string` | Display name of the concept          | 1-4 words                                                    |
| `description` | `string` | Brief explanation                    | Max 15 words                                                 |
| `category`    | `string` | Semantic category for visual styling | One of: `core`, `process`, `component`, `event`, `person`, `definition` |

**Edge fields:**

| Field          | Type     | Description                           | Constraints                  |
|----------------|----------|---------------------------------------|------------------------------|
| `id`           | `string` | Unique identifier                     | Format: `edge_{n}` (1-indexed)|
| `source`       | `string` | ID of the source node                 | Must match a valid `node.id` |
| `target`       | `string` | ID of the target node                 | Must match a valid `node.id` |
| `relationship` | `string` | Label describing the connection       | 2-4 words                   |

**Category color mapping (frontend reference):**

| Category     | Color    | Hex       | Usage                           |
|--------------|----------|-----------|----------------------------------|
| `core`       | Indigo   | `#818CF8` | Main topic / central concept     |
| `process`    | Emerald  | `#34D399` | Actions, transformations, cycles |
| `component`  | Sky      | `#38BDF8` | Parts, materials, inputs/outputs |
| `event`      | Amber    | `#FBBF24` | Historical events, triggers      |
| `person`     | Rose     | `#FB7185` | People, scientists, figures      |
| `definition` | Violet   | `#A78BFA` | Terms, laws, principles          |

**Error cases:**

| Status | Condition                  | Example Response                                                                        |
|--------|---------------------------|-----------------------------------------------------------------------------------------|
| 400    | Empty or missing `topic`  | `{ "error": "Invalid request", "detail": "Field 'topic' is required and cannot be empty." }` |
| 500    | GPT-4 API call failed     | `{ "error": "AI service error", "detail": "Failed to generate concept map. Please try again." }` |
| 504    | GPT-4 timeout (>30s)      | `{ "error": "Timeout", "detail": "The AI model did not respond within 30 seconds. Please try again." }` |

**Backend timeout:** The backend MUST set a 30-second timeout on the GPT-4 API call. If exceeded, return 504.

---

### 7.3 POST /api/explain

**Purpose:** Generates an explanation for a specific concept, contextualized within the broader topic, at one of four difficulty levels.

**Request:**

```
POST /api/explain
Content-Type: application/json
```

```json
{
  "concept": "Calvin Cycle",
  "topic_context": "Photosynthesis",
  "level": "beginner"
}
```

| Field           | Type     | Required | Constraints                                          |
|-----------------|----------|----------|------------------------------------------------------|
| `concept`       | `string` | Yes      | Non-empty                                            |
| `topic_context` | `string` | Yes      | Non-empty, the parent topic for context              |
| `level`         | `string` | Yes      | One of: `"eli5"`, `"beginner"`, `"intermediate"`, `"advanced"` |

**Difficulty level guide (for GPT-4 prompt engineering):**

| Level          | Target Audience            | Language Style                        |
|----------------|----------------------------|---------------------------------------|
| `eli5`         | 5-year-old child           | Simple metaphors, no jargon           |
| `beginner`     | High school student        | Basic terms, relatable analogies      |
| `intermediate` | College student            | Technical terms with explanations     |
| `advanced`     | Graduate / domain expert   | Full technical depth, assumes knowledge|

**Response (200 OK):**

```json
{
  "explanation": "The Calvin Cycle is like a tiny factory inside a plant cell. It takes carbon dioxide from the air and uses energy (ATP) from the light reactions to build sugar molecules. Think of it as the 'cooking' stage of photosynthesis — the light reactions gather the ingredients and energy, and the Calvin Cycle does the actual cooking to make glucose, the plant's food.",
  "analogy": "Imagine a bakery: the light reactions are like buying flour, sugar, and turning on the oven. The Calvin Cycle is the baker who actually mixes the ingredients and bakes the bread.",
  "example": "Every time you eat a piece of fruit, the sugars you taste were originally built by the Calvin Cycle inside the plant's cells, using nothing more than air and sunlight energy.",
  "key_terms": [
    "carbon fixation",
    "glucose",
    "ATP",
    "stroma",
    "RuBisCO"
  ]
}
```

**Response field details:**

| Field       | Type              | Description                                        | Nullable |
|-------------|-------------------|----------------------------------------------------|----------|
| `explanation` | `string`        | Main explanation at the requested difficulty level | No       |
| `analogy`     | `string \| null`| An analogy to aid understanding                    | Yes      |
| `example`     | `string \| null`| A concrete, real-world example                     | Yes      |
| `key_terms`   | `string[]`      | 3-6 important related terms                        | No (can be empty array) |

> [!NOTE]
> `analogy` and `example` may be `null` at the `advanced` level where analogies can be reductive. The frontend must handle null gracefully.

**Error cases:**

| Status | Condition                    | Example Response                                                                                   |
|--------|------------------------------|----------------------------------------------------------------------------------------------------|
| 400    | Missing or invalid fields    | `{ "error": "Invalid request", "detail": "Fields 'concept', 'topic_context', and 'level' are all required." }` |
| 400    | Invalid `level` value        | `{ "error": "Invalid request", "detail": "Level must be one of: eli5, beginner, intermediate, advanced." }` |
| 500    | GPT-4 API call failed        | `{ "error": "AI service error", "detail": "Failed to generate explanation. Please try again." }`  |

---

### 7.4 POST /api/quiz

**Purpose:** Generates multiple-choice quiz questions based on the concept map, to test the user's understanding of the topic.

**Request:**

```
POST /api/quiz
Content-Type: application/json
```

```json
{
  "topic": "Photosynthesis",
  "concepts": [
    "Chloroplast",
    "Light Reactions",
    "Calvin Cycle",
    "Chlorophyll",
    "ATP"
  ],
  "num_questions": 3
}
```

| Field            | Type       | Required | Constraints                       |
|------------------|------------|----------|-----------------------------------|
| `topic`          | `string`   | Yes      | Non-empty                         |
| `concepts`       | `string[]` | Yes      | Non-empty array of concept labels |
| `num_questions`  | `number`   | Yes      | Integer, min 3, max 5             |

**Response (200 OK):**

```json
{
  "questions": [
    {
      "id": "q_1",
      "question": "Where do the light reactions of photosynthesis take place?",
      "options": [
        "Stroma",
        "Thylakoid membrane",
        "Cell wall",
        "Mitochondria"
      ],
      "correct_index": 1,
      "explanation": "The light reactions occur on the thylakoid membranes inside the chloroplast, where chlorophyll absorbs light energy and converts it to ATP and NADPH."
    },
    {
      "id": "q_2",
      "question": "What is the primary role of chlorophyll in photosynthesis?",
      "options": [
        "Transporting water through the plant",
        "Storing glucose for later use",
        "Absorbing light energy to power reactions",
        "Breaking down carbon dioxide molecules"
      ],
      "correct_index": 2,
      "explanation": "Chlorophyll is a green pigment that absorbs light energy, primarily from the red and blue wavelengths, and uses it to drive the light reactions of photosynthesis."
    },
    {
      "id": "q_3",
      "question": "What does the Calvin Cycle produce as its primary output?",
      "options": [
        "Oxygen gas",
        "ATP energy molecules",
        "Glucose sugar",
        "Water molecules"
      ],
      "correct_index": 2,
      "explanation": "The Calvin Cycle fixes carbon dioxide into a stable sugar (glucose) using the ATP and NADPH produced by the light reactions. This is the 'carbon fixation' stage of photosynthesis."
    }
  ]
}
```

**Response field details:**

| Field                    | Type       | Description                          | Constraints         |
|--------------------------|------------|--------------------------------------|---------------------|
| `questions`              | `Question[]` | Array of quiz questions           | Length = `num_questions` |
| `questions[].id`         | `string`   | Unique question identifier           | Format: `q_{n}`     |
| `questions[].question`   | `string`   | The question text                    |                     |
| `questions[].options`    | `string[]` | Four answer choices                  | Exactly 4 items     |
| `questions[].correct_index` | `number` | Index of the correct option        | 0, 1, 2, or 3      |
| `questions[].explanation`| `string`   | Why the correct answer is correct    |                     |

**Error cases:**

| Status | Condition                     | Example Response                                                                                       |
|--------|-------------------------------|--------------------------------------------------------------------------------------------------------|
| 400    | Missing fields                | `{ "error": "Invalid request", "detail": "Fields 'topic', 'concepts', and 'num_questions' are all required." }` |
| 400    | `num_questions` out of range  | `{ "error": "Invalid request", "detail": "num_questions must be between 3 and 5." }`                  |
| 400    | Empty `concepts` array        | `{ "error": "Invalid request", "detail": "At least one concept is required." }`                       |
| 500    | GPT-4 API call failed         | `{ "error": "AI service error", "detail": "Failed to generate quiz. Please try again." }`             |

---

### 7.5 POST /api/narrate

**Purpose:** Converts text to speech using the ElevenLabs API and returns an audio stream. Used for reading explanations aloud.

**Request:**

```
POST /api/narrate
Content-Type: application/json
```

```json
{
  "text": "The Calvin Cycle is like a tiny factory inside a plant cell. It takes carbon dioxide from the air and uses energy from the light reactions to build sugar molecules."
}
```

| Field  | Type     | Required | Constraints                     |
|--------|----------|----------|---------------------------------|
| `text` | `string` | Yes      | Non-empty, max 5000 characters  |

**Response (200 OK):**

- **Content-Type:** `audio/mpeg`
- **Body:** Raw binary audio stream (MP3 format)
- **No JSON wrapper** — the response body IS the audio file.

**Frontend usage:**

```typescript
const res = await fetch(`${API_BASE}/api/narrate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text: explanationText }),
});

if (!res.ok) {
  const error = await res.json(); // Error responses are still JSON
  throw new Error(error.detail);
}

const audioBlob = await res.blob();
const audioUrl = URL.createObjectURL(audioBlob);
const audio = new Audio(audioUrl);
audio.play();
```

> [!IMPORTANT]
> **Success responses** are binary `audio/mpeg`. **Error responses** are JSON. The frontend must check `res.ok` before deciding how to parse the response.

**Error cases:**

| Status | Condition                      | Example Response                                                                                   |
|--------|--------------------------------|----------------------------------------------------------------------------------------------------|
| 400    | Empty or missing `text`        | `{ "error": "Invalid request", "detail": "Field 'text' is required and cannot be empty." }`       |
| 503    | ElevenLabs API unavailable     | `{ "error": "Service unavailable", "detail": "Text-to-speech service is currently unavailable." }` |

---

## 8. TypeScript Interfaces

These are the **exact** types the frontend developer should use. Place them in `src/types/api.ts`.

```typescript
// ============================================================
// src/types/api.ts — LUMINA API Type Definitions
// Generated from API_CONTRACT.md v1.0
// ============================================================

// -------------------------------------------------------
// Shared / Common
// -------------------------------------------------------

/** Standard error response returned by all endpoints on failure. */
export interface ApiError {
  error: string;
  detail: string;
}

// -------------------------------------------------------
// GET /api/health
// -------------------------------------------------------

export interface HealthResponse {
  status: "ok";
}

// -------------------------------------------------------
// POST /api/extract
// -------------------------------------------------------

export interface ExtractRequest {
  topic: string;
}

export type NodeCategory =
  | "core"
  | "process"
  | "component"
  | "event"
  | "person"
  | "definition";

export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  category: NodeCategory;
}

export interface ConceptEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
}

export interface ConceptMap {
  topic: string;
  summary: string;
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}

// ExtractResponse is identical to ConceptMap
export type ExtractResponse = ConceptMap;

// -------------------------------------------------------
// POST /api/explain
// -------------------------------------------------------

export type DifficultyLevel = "eli5" | "beginner" | "intermediate" | "advanced";

export interface ExplainRequest {
  concept: string;
  topic_context: string;
  level: DifficultyLevel;
}

export interface ExplainResponse {
  explanation: string;
  analogy: string | null;
  example: string | null;
  key_terms: string[];
}

// -------------------------------------------------------
// POST /api/quiz
// -------------------------------------------------------

export interface QuizRequest {
  topic: string;
  concepts: string[];
  num_questions: number; // 3-5
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string]; // exactly 4
  correct_index: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

// -------------------------------------------------------
// POST /api/narrate
// -------------------------------------------------------

export interface NarrateRequest {
  text: string;
}

// NarrateResponse is a Blob (audio/mpeg), not JSON.
// Use: const blob = await res.blob();
```

---

## 9. Python Pydantic Models

These are the **exact** models the backend developer should use. Place them in `app/models.py`.

```python
# ============================================================
# app/models.py — LUMINA API Pydantic Models
# Generated from API_CONTRACT.md v1.0
# ============================================================

from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


# -------------------------------------------------------
# Shared / Common
# -------------------------------------------------------

class ErrorResponse(BaseModel):
    """Standard error response returned by all endpoints on failure."""
    error: str
    detail: str


# -------------------------------------------------------
# GET /api/health
# -------------------------------------------------------

class HealthResponse(BaseModel):
    status: str = "ok"


# -------------------------------------------------------
# POST /api/extract
# -------------------------------------------------------

class ExtractRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=200)


class NodeCategory(str, Enum):
    CORE = "core"
    PROCESS = "process"
    COMPONENT = "component"
    EVENT = "event"
    PERSON = "person"
    DEFINITION = "definition"


class ConceptNode(BaseModel):
    id: str
    label: str
    description: str = Field(..., max_length=120)  # ~15 words
    category: NodeCategory


class ConceptEdge(BaseModel):
    id: str
    source: str
    target: str
    relationship: str


class ConceptMap(BaseModel):
    topic: str
    summary: str
    nodes: list[ConceptNode] = Field(..., min_length=8, max_length=15)
    edges: list[ConceptEdge]


# ExtractResponse is ConceptMap
ExtractResponse = ConceptMap


# -------------------------------------------------------
# POST /api/explain
# -------------------------------------------------------

class DifficultyLevel(str, Enum):
    ELI5 = "eli5"
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class ExplainRequest(BaseModel):
    concept: str = Field(..., min_length=1)
    topic_context: str = Field(..., min_length=1)
    level: DifficultyLevel


class ExplainResponse(BaseModel):
    explanation: str
    analogy: Optional[str] = None
    example: Optional[str] = None
    key_terms: list[str] = Field(default_factory=list)


# -------------------------------------------------------
# POST /api/quiz
# -------------------------------------------------------

class QuizRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    concepts: list[str] = Field(..., min_length=1)
    num_questions: int = Field(..., ge=3, le=5)


class QuizQuestion(BaseModel):
    id: str
    question: str
    options: list[str] = Field(..., min_length=4, max_length=4)
    correct_index: int = Field(..., ge=0, le=3)
    explanation: str


class QuizResponse(BaseModel):
    questions: list[QuizQuestion]


# -------------------------------------------------------
# POST /api/narrate
# -------------------------------------------------------

class NarrateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)

# NarrateResponse is a StreamingResponse (audio/mpeg), not a Pydantic model.
# Use: from fastapi.responses import StreamingResponse
```

---

## 10. Endpoint Summary Table

| # | Method | Path            | Request Body    | Response Body     | Success Code | Timeout |
|---|--------|-----------------|-----------------|-------------------|--------------|---------|
| 1 | GET    | `/api/health`   | —               | `HealthResponse`  | 200          | —       |
| 2 | POST   | `/api/extract`  | `ExtractRequest`| `ConceptMap`      | 200          | 30s     |
| 3 | POST   | `/api/explain`  | `ExplainRequest`| `ExplainResponse` | 200          | 30s     |
| 4 | POST   | `/api/quiz`     | `QuizRequest`   | `QuizResponse`    | 200          | 30s     |
| 5 | POST   | `/api/narrate`  | `NarrateRequest`| `audio/mpeg` blob | 200          | 15s     |

---

## Appendix: Frontend Fetch Helper (Reference)

This is a suggested utility pattern. The frontend developer may adapt as needed.

```typescript
// src/lib/api.ts

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

class ApiClientError extends Error {
  constructor(
    public status: number,
    public error: string,
    public detail: string
  ) {
    super(detail);
    this.name = "ApiClientError";
  }
}

async function apiRequest<TResponse>(
  endpoint: string,
  options?: RequestInit
): Promise<TResponse> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new ApiClientError(res.status, err.error, err.detail);
  }

  return res.json();
}

// --- Typed endpoint functions ---

export async function checkHealth() {
  return apiRequest<HealthResponse>("/api/health");
}

export async function extractConcepts(topic: string) {
  return apiRequest<ConceptMap>("/api/extract", {
    method: "POST",
    body: JSON.stringify({ topic }),
  });
}

export async function explainConcept(req: ExplainRequest) {
  return apiRequest<ExplainResponse>("/api/explain", {
    method: "POST",
    body: JSON.stringify(req),
  });
}

export async function generateQuiz(req: QuizRequest) {
  return apiRequest<QuizResponse>("/api/quiz", {
    method: "POST",
    body: JSON.stringify(req),
  });
}

export async function narrate(text: string): Promise<Blob> {
  const res = await fetch(`${API_BASE}/api/narrate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new ApiClientError(res.status, err.error, err.detail);
  }

  return res.blob(); // Returns audio/mpeg Blob
}
```

---

> **This contract is locked.** Any changes must be agreed upon by both frontend and backend developers, documented with a version bump, and the `Last Updated` date must be refreshed.
