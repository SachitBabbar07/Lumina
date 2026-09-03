# LUMINA — Backend Development Roadmap

> **Owner:** Backend Developer & Integration Lead  
> **Stack:** FastAPI · Python 3.10+ · Groq API (`llama-3.3-70b-versatile`) · ElevenLabs · Docker · Railway / Render  
> **Source Documents:** [`docs/DEV_ROADMAP.md`](./DEV_ROADMAP.md) · [`docs/BACKEND_SPEC.md`](./BACKEND_SPEC.md) · [`docs/API_CONTRACT.md`](./API_CONTRACT.md) · [`docs/SYSTEM_DESIGN.md`](./SYSTEM_DESIGN.md) · [`docs/BLUEPRINT.md`](./BLUEPRINT.md)  
> **Status:** Active Master Roadmap  

---

## Table of Contents

1. [Executive Summary & Current State](#1-executive-summary--current-state)
2. [Target Backend Directory Structure](#2-target-backend-directory-structure)
3. [Phase 1: Foundation (Day 1)](#3-phase-1-foundation-day-1)
4. [Phase 2: Core Integration (Day 2)](#4-phase-2-core-integration-day-2)
5. [Phase 3: Features & Resilience (Day 3)](#5-phase-3-features--resilience-day-3)
6. [Phase 4: Containerization, Testing & Polish (Day 4)](#6-phase-4-containerization-testing--polish-day-4)
7. [Phase 5: Production Deployment & Demo Support (Day 5)](#7-phase-5-production-deployment--demo-support-day-5)
8. [API Endpoint Implementation Matrix](#8-api-endpoint-implementation-matrix)
9. [Risk Mitigation & Cut Order](#9-risk-mitigation--cut-order)

---

## 1. Executive Summary & Current State

The Lumina frontend is **~95% complete** with all user interfaces (Landing, Studio, Detail Drawer, Quizzing, Multi-layout switching, Topic library) functioning via client mock fallbacks. 

The backend has **not been created yet** (0% completed). The entire backend service layer, API routes, Groq LPU prompt pipelines (`llama-3.3-70b-versatile`), ElevenLabs voice service, and deployment containers need to be built and integrated.

```
Total Roadmap Phases:       5 Phases (Days 1 to 5)
Total Backend Tasks:        17 Discrete Work Packages
LLM Engine:                 Groq API (LPU-accelerated Llama 3.3 70B / 3.1 8B)
Critical P0 Endpoints:      /api/health, /api/extract, /api/explain
Important P1 Endpoints:     /api/quiz
Optional P2 Endpoints:      /api/narrate (ElevenLabs)
Target Deployment:          Railway / Render + Docker (Python 3.12-slim)
```

---

## 2. Target Backend Directory Structure

All backend work must be contained inside the `backend/` root directory, strictly following [`docs/BACKEND_SPEC.md §1`](./BACKEND_SPEC.md#1-project-setup):

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application instance, CORS, error handlers
│   ├── config.py                   # Pydantic BaseSettings (.env loading)
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py              # Pydantic request/response schemas (API_CONTRACT.md)
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── concepts.py             # /api/extract, /api/explain, /api/quiz
│   │   └── voice.py                # /api/narrate
│   ├── services/
│   │   ├── __init__.py
│   │   ├── concept_extractor.py    # GPT-4 concept decomposition & validation
│   │   ├── explanation_gen.py      # Multi-tier explanation generation
│   │   ├── quiz_generator.py       # Relational question assessment generator
│   │   └── voice_service.py        # ElevenLabs text-to-speech integration
│   └── prompts/
│       ├── __init__.py
│       ├── extraction.py           # System & user extraction prompt templates
│       ├── explanation.py          # Level instructions (ELI5, Beginner, Intermediate, Advanced)
│       └── quiz.py                 # Assessment prompt templates
├── data/
│   └── cache/                      # Pre-cached static JSON fallback topics
│       ├── photosynthesis.json
│       ├── world_war_ii.json
│       └── machine_learning.json
├── tests/
│   ├── __init__.py
│   ├── test_health.py
│   ├── test_extract.py
│   ├── test_explain.py
│   └── test_quiz.py
├── requirements.txt                # Pinned production dependencies
├── .env.example                    # Template for environment variables
└── Dockerfile                      # Multi-stage production container
```

---

## 3. Phase 1: Foundation (Day 1)

*Focus: Project scaffolding, environment configuration, OpenAI client initialization, and core concept extraction (`POST /api/extract`).*

### Task 1.1: Backend Project Scaffolding
- **Files:** `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`
- **Specification:** [`BACKEND_SPEC.md §1`](./BACKEND_SPEC.md#1-project-setup)
- **Action Items:**
  - Create `backend/` directory.
  - Populate `requirements.txt` with pinned dependencies:
    ```
    fastapi==0.111.0
    uvicorn[standard]==0.30.1
    openai==1.35.7
    pydantic==2.7.4
    pydantic-settings==2.3.4
    python-dotenv==1.0.1
    httpx==0.27.0
    pytest==8.2.2
    pytest-asyncio==0.23.7
    ```
  - Create `.env.example` declaring `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`, `FRONTEND_URL`, `HOST`, and `PORT`.

### Task 1.2: Settings & Configuration
- **File:** `backend/app/config.py`
- **Specification:** [`BACKEND_SPEC.md §2`](./BACKEND_SPEC.md#2-configuration)
- **Action Items:**
  - Implement `Settings(BaseSettings)` with `pydantic-settings`.
  - Validate required `OPENAI_API_KEY` (fail fast on boot if missing).
  - Configure default `FRONTEND_URL = "http://localhost:3000"`, `HOST = "0.0.0.0"`, `PORT = 8000`.

### Task 1.3: Pydantic Schema Definitions
- **File:** `backend/app/models/schemas.py`
- **Specification:** [`API_CONTRACT.md §9`](./API_CONTRACT.md#9-python-pydantic-models) & [`BACKEND_SPEC.md §3`](./BACKEND_SPEC.md#3-pydantic-models)
- **Action Items:**
  - Implement `NodeCategory` enum (`core`, `process`, `component`, `event`, `person`, `definition`).
  - Implement `ConceptNode` (`id`, `label`, `description` $\le 120$ chars, `category`).
  - Implement `ConceptEdge` (`id`, `source`, `target`, `relationship` or `label`).
  - Implement `ConceptMap` (`topic`, `summary`, `nodes: list[ConceptNode]` min 8 max 15, `edges: list[ConceptEdge]`).
  - Implement `ExtractRequest` (`topic: str` min 1 max 200).
  - Implement `HealthResponse` (`status = "ok"`, `version = "0.1.0"`).
  - Implement standard `ErrorResponse` (`error: str`, `detail: str`).

### Task 1.4: Main FastAPI Setup & Middleware
- **File:** `backend/app/main.py`
- **Specification:** [`BACKEND_SPEC.md §4`](./BACKEND_SPEC.md#4-main-app)
- **Action Items:**
  - Instantiate `app = FastAPI(title="LUMINA API", version="0.1.0")`.
  - Configure `CORSMiddleware` reading `settings.FRONTEND_URL`, allowing headers `*` and methods `*`.
  - Set up `GET /health` returning `{"status": "ok", "version": "0.1.0"}`.
  - Register global exception handlers for `ValueError` (400), `TimeoutError` (504), and unhandled `Exception` (500).

### Task 1.5: Concept Extraction Prompt Engineering
- **File:** `backend/app/prompts/extraction.py`
- **Specification:** [`BACKEND_SPEC.md §5.1`](./BACKEND_SPEC.md#51-extraction-prompt)
- **Action Items:**
  - Define `EXTRACTION_SYSTEM_PROMPT` enforcing:
    1. 8 to 15 concept nodes (inclusive).
    2. Node 1 (`node_1`) is the central topic.
    3. Category distribution (at least 1 core, 2 subtopics/processes, 1 application/component).
    4. Zero orphaned nodes (every node connected by at least one directed edge).
    5. Pure valid JSON output matching schema.
  - Implement `build_extraction_user_prompt(topic: str) -> str`.

### Task 1.6: Concept Extractor Service
- **File:** `backend/app/services/concept_extractor.py`
- **Specification:** [`BACKEND_SPEC.md §6.1`](./BACKEND_SPEC.md#61-concept-extractor)
- **Action Items:**
  - Implement `async def extract_concepts(topic: str) -> ConceptMap`.
  - Use `AsyncOpenAI`, model `gpt-4o`, `temperature=0.7`, `response_format={"type": "json_object"}`, `timeout=30`.
  - Add graph validation:
    - Node count between 8 and 15.
    - All edge `source` and `target` IDs exist in node ID set.
  - Implement automatic 1-time retry on JSON or schema validation failure.

### Task 1.7: Extraction Router
- **File:** `backend/app/routers/concepts.py`
- **Specification:** [`BACKEND_SPEC.md §7.1`](./BACKEND_SPEC.md#71-concepts-router)
- **Action Items:**
  - Implement `POST /api/extract` accepting `ExtractRequest`.
  - Return `ConceptMap` (HTTP 200).
  - Catch errors and return standardized `ErrorResponse` (HTTP 400 or 500).
  - Mount router to `app/main.py`.

### Phase 1 Checkpoint
- [ ] `GET http://localhost:8000/health` returns `200 OK` with status `"ok"`.
- [ ] `POST http://localhost:8000/api/extract` with `{"topic": "Photosynthesis"}` returns 8–15 nodes and valid edges in $<15$s.
- [ ] Empty topic `{"topic": ""}` returns `400 Bad Request` with `{ "error": "validation_error" }`.

---

## 4. Phase 2: Core Integration (Day 2)

*Focus: Multi-level explanations, relational quiz generation, and local frontend-backend integration.*

### Task 2.1: Explanation Prompt Engineering
- **File:** `backend/app/prompts/explanation.py`
- **Specification:** [`BACKEND_SPEC.md §5.2`](./BACKEND_SPEC.md#52-explanation-prompt)
- **Action Items:**
  - Define `EXPLANATION_SYSTEM_PROMPT`.
  - Define `LEVEL_INSTRUCTIONS` dictionary for:
    - `eli5`: Fun analogies, short sentences ($<12$ words), zero jargon, playful tone.
    - `beginner`: Everyday language, gentle definitions, relatable real-world example.
    - `intermediate`: Technical terms, mechanisms, connections, edge cases.
    - `advanced`: Academic depth, subtle nuances, trade-offs, formal terminology.
  - Implement `build_explanation_user_prompt(concept, topic_context, level)`.

### Task 2.2: Explanation Generator Service & Endpoint
- **Files:** `backend/app/services/explanation_gen.py`, `backend/app/routers/concepts.py`
- **Specification:** [`BACKEND_SPEC.md §6.2`](./BACKEND_SPEC.md#62-explanation-generator) & [`§7.1`](./BACKEND_SPEC.md#71-concepts-router)
- **Action Items:**
  - Implement `async def generate_explanation(concept, topic_context, level) -> ExplanationResponse`.
  - Call GPT-4o with `temperature=0.8`, `response_format={"type": "json_object"}`.
  - Extract `explanation`, `analogy`, `example`, and `key_terms` (3–5 items).
  - Add route `POST /api/explain` accepting `ExplanationRequest`.

### Task 2.3: Quiz Prompt Engineering
- **File:** `backend/app/prompts/quiz.py`
- **Specification:** [`BACKEND_SPEC.md §5.3`](./BACKEND_SPEC.md#53-quiz-prompt)
- **Action Items:**
  - Define `QUIZ_SYSTEM_PROMPT` mandating relational questions (cause/effect, prerequisites, dependencies) rather than rote definitions.
  - Enforce exactly 4 options per question and zero-based `correct_index` (0–3).
  - Implement `build_quiz_user_prompt(topic, concepts, num_questions)`.

### Task 2.4: Quiz Generator Service & Endpoint
- **Files:** `backend/app/services/quiz_generator.py`, `backend/app/routers/concepts.py`
- **Specification:** [`BACKEND_SPEC.md §6.3`](./BACKEND_SPEC.md#63-quiz-generator) & [`§7.1`](./BACKEND_SPEC.md#71-concepts-router)
- **Action Items:**
  - Implement `async def generate_quiz(topic, concepts, num_questions) -> QuizResponse`.
  - Validate option length (must equal 4) and index range ($0 \le \text{correct\_index} \le 3$).
  - Add route `POST /api/quiz` accepting `QuizRequest`.

### Task 2.5: Full Frontend-to-Backend Wiring
- **Files:** `frontend/src/app/app/page.tsx`, `frontend/.env.local`
- **Action Items:**
  - Ensure `frontend/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000`.
  - In `frontend/src/app/app/page.tsx`, switch `const USE_MOCK = false;`.
  - Verify full user flow:
    1. Search "Quantum Computing" on frontend.
    2. Real React Flow DAG displays nodes from FastAPI.
    3. Click node $\rightarrow$ API returns live explanation.
    4. Toggle between ELI5 and Advanced $\rightarrow$ text updates from live API.
    5. Click "Quiz Me" $\rightarrow$ generates dynamic questions for current nodes.

### Phase 2 Checkpoint
- [ ] `POST /api/explain` works for all 4 difficulty levels with distinct vocabulary.
- [ ] `POST /api/quiz` returns 3–5 validated questions testing relationships.
- [ ] Frontend studio runs cleanly against `http://localhost:8000` with zero console CORS errors.

---

## 5. Phase 3: Features & Resilience (Day 3)

*Focus: Voice narration service, error handling, rate limiting, and static demo topic caching.*

### Task 3.1: Voice Narration Service (ElevenLabs)
- **Files:** `backend/app/services/voice_service.py`, `backend/app/routers/voice.py`
- **Specification:** [`BACKEND_SPEC.md §6.4`](./BACKEND_SPEC.md#64-voice-service) & [`§7.2`](./BACKEND_SPEC.md#72-voice-router)
- **Action Items:**
  - Implement `async def narrate_text(text: str) -> bytes`.
  - Connect to ElevenLabs TTS API (`https://api.elevenlabs.io/v1/text-to-speech/{voice_id}`).
  - Voice ID: `21m00Tcm4TlvDq8ikWAM` ("Rachel" neutral voice), model: `eleven_monolingual_v1`.
  - Implement `POST /api/narrate` returning `StreamingResponse(content, media_type="audio/mpeg")`.
  - Graceful fallback: If `ELEVENLABS_API_KEY` is not set or quota exceeded, raise `ElevenLabsUnavailableError` and return HTTP 503 (`{ "error": "narration_unavailable" }`).

### Task 3.2: Static Demo Fallback Cache
- **Files:** `backend/data/cache/photosynthesis.json`, `backend/data/cache/world_war_ii.json`, `backend/data/cache/machine_learning.json`
- **Specification:** [`DEV_ROADMAP.md §3.6`](./DEV_ROADMAP.md)
- **Action Items:**
  - Generate pre-cached JSON files for the 3 official demo topics.
  - Implement fallback middleware/hook in `concept_extractor.py`: if OpenAI API times out or throws rate limit errors during a live demo, automatically serve from local disk cache.

### Task 3.3: Production Error Handling Audit
- **Files:** `backend/app/main.py`
- **Specification:** [`BACKEND_SPEC.md §8`](./BACKEND_SPEC.md#8-error-handling)
- **Action Items:**
  - Audit all routes to ensure no unhandled exceptions leak stack traces.
  - Confirm HTTP status codes strictly match contract:
    - `400 Bad Request`: Validation failure.
    - `422 Unprocessable Entity`: Schema type mismatch.
    - `500 Internal Server Error`: GPT parsing failure after retries.
    - `503 Service Unavailable`: ElevenLabs unavailable.
    - `504 Gateway Timeout`: OpenAI request exceeds 30s.

### Phase 3 Checkpoint
- [ ] `POST /api/narrate` streams MP3 audio when ElevenLabs key is present.
- [ ] `POST /api/narrate` returns clean 503 JSON when key is omitted without crashing server.
- [ ] Demo topics load instantly from cache if offline flag is enabled.

---

## 6. Phase 4: Containerization, Testing & Polish (Day 4)

*Focus: Production Docker container, automated smoke test suite, latency benchmarking.*

### Task 4.1: Production Dockerfile
- **File:** `backend/Dockerfile`
- **Specification:** [`BACKEND_SPEC.md §9`](./BACKEND_SPEC.md#9-deployment)
- **Action Items:**
  - Create multi-stage build:
    - Stage 1 (`builder`): Install dependencies into `/install` from `python:3.12-slim`.
    - Stage 2 (`runtime`): Copy dependencies to `/usr/local`, copy `app/` and `data/`.
  - Expose `${PORT}` (default 8000).
  - CMD: `uvicorn app.main:app --host 0.0.0.0 --port ${PORT}`.

### Task 4.2: Automated Backend Test Suite
- **Files:** `backend/tests/test_api.py`
- **Specification:** [`BACKEND_SPEC.md §10`](./BACKEND_SPEC.md#10-testing)
- **Action Items:**
  - Write `pytest` test cases using `httpx.AsyncClient`:
    - `test_health`: Asserts 200 OK and status format.
    - `test_extract_validation`: Asserts 400 on empty topic.
    - `test_explain_levels`: Asserts 422 on invalid level (`phd`).
    - `test_quiz_structure`: Asserts 4 options per question.

### Task 4.3: Latency & Performance Tuning
- **Action Items:**
  - Benchmark extraction latency (target: $\le 10$s with GPT-4o).
  - Verify uvicorn ASGI worker handling concurrent frontend requests without thread blocking.

### Phase 4 Checkpoint
- [ ] `docker build -t lumina-backend backend/` builds successfully with zero errors.
- [ ] `docker run -p 8000:8000 -e OPENAI_API_KEY=... lumina-backend` starts and passes health check.
- [ ] `pytest` passes 100% of test assertions.

---

## 7. Phase 5: Production Deployment & Demo Support (Day 5)

*Focus: Cloud PaaS deployment, CORS production lock, live smoke tests, demo video assistance.*

### Task 5.1: Railway / Render Deployment
- **Files:** `railway.json` / Render dashboard configuration
- **Specification:** [`BACKEND_SPEC.md §9`](./BACKEND_SPEC.md#railway-deployment-steps)
- **Action Items:**
  - Deploy `backend/` to Railway (or Render).
  - Configure production environment variables:
    - `OPENAI_API_KEY`
    - `ELEVENLABS_API_KEY`
    - `FRONTEND_URL` (set to production Vercel domain: e.g. `https://lumina.vercel.app`)
  - Set Railway health check path to `/health`.

### Task 5.2: Production E2E Verification
- **Action Items:**
  - Update Vercel environment variable `NEXT_PUBLIC_API_URL` to point to production Railway backend.
  - Run full test with the 3 official demo topics:
    1. *Photosynthesis*
    2. *World War II*
    3. *Machine Learning*
  - Verify SSL certificate, HTTPS headers, and sub-10 second cold-start response.

### Task 5.3: Demo Video & Submission Support
- **Specification:** [`docs/DEMO_SCRIPT.md`](./DEMO_SCRIPT.md)
- **Action Items:**
  - Monitor backend logs during demo recording.
  - Ensure pre-cached responses are available in case of OpenAI latency spikes during video recording.
  - Assist with API metrics and architecture overview slides for the 1:25–1:40 video segment.

---

## 8. API Endpoint Implementation Matrix

All endpoints are locked as per [`docs/API_CONTRACT.md §10`](./API_CONTRACT.md#10-endpoint-summary-table):

| # | Method | Path | Request Body | Response Body | Status | Timeout | Priority |
|---|---|---|---|---|---|---|---|
| **1** | `GET` | `/api/health` | — | `HealthResponse` | 200 | — | **P0** |
| **2** | `POST` | `/api/extract` | `ExtractRequest` | `ConceptMap` | 200 | 30s | **P0** |
| **3** | `POST` | `/api/explain` | `ExplainRequest` | `ExplainResponse` | 200 | 30s | **P0** |
| **4** | `POST` | `/api/quiz` | `QuizRequest` | `QuizResponse` | 200 | 30s | **P1** |
| **5** | `POST` | `/api/narrate` | `NarrateRequest` | `audio/mpeg` (Binary) | 200 | 15s | **P2** |

---

## 9. Risk Mitigation & Cut Order

If time becomes constrained before submission deadline, follow the strict cut order defined in [`docs/DEV_ROADMAP.md §Cut Order`](./DEV_ROADMAP.md) and [`docs/BLUEPRINT.md §4`](./BLUEPRINT.md#4-feature-specifications):

1. **Cut 1 (P2): Voice Narration (`POST /api/narrate`)**
   - *Impact:* The frontend automatically falls back to browser-native `window.speechSynthesis`.
2. **Cut 2 (P2): Dynamic Topic Caching**
   - *Impact:* Live GPT-4o calls used exclusively; fallback to frontend mock data if down.
3. **Cut 3 (P1): Quiz Generation (`POST /api/quiz`)**
   - *Impact:* The core product is still complete (graph visualization + multi-tier explanations).
4. **NEVER CUT (P0): Concept Extraction (`/api/extract`) & Explanations (`/api/explain`)**
   - *Reason:* These two endpoints constitute the fundamental core of Lumina.
