# LUMINA — System Design Document

> **Version:** 1.0
> **Last Updated:** August 25, 2026
> **Status:** Active
> **Related Docs:** [API_CONTRACT.md](file:///d:/content/docs/API_CONTRACT.md)

---

## 1. System Overview

LUMINA is a **2-tier web application** that transforms any topic into an interactive, animated knowledge graph powered by AI.

| Tier | Technology | Responsibility |
|------|-----------|----------------|
| **Frontend** | Next.js 14 + TypeScript + Tailwind CSS + React Flow | UI rendering, graph visualization, state management, animations |
| **Backend** | FastAPI + Python | AI orchestration, concept extraction, explanation generation, quiz generation, voice narration |

There is **no database tier**. The API is fully stateless — every request is self-contained, and no user data is persisted. AI responses are generated on-the-fly via external LLM and TTS services.

### Key Design Decisions

- **Stateless API:** No database, no sessions, no persistent storage. This eliminates an entire class of complexity and keeps the architecture simple for a hackathon-scoped project.
- **Server-side AI orchestration:** All OpenAI and ElevenLabs calls are made from the backend, keeping API keys secure and allowing prompt engineering to be iterated without frontend redeployment.
- **Client-side graph layout:** Dagre layout computation happens in the browser, keeping the backend focused purely on AI content generation.

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          DEPLOYMENT OVERVIEW                           │
│                                                                        │
│  ┌──────────────────────────────┐    ┌──────────────────────────────┐  │
│  │         Vercel (CDN)         │    │    Railway / Render (PaaS)   │  │
│  │  ┌────────────────────────┐  │    │  ┌────────────────────────┐  │  │
│  │  │   Next.js 14 (SSG)     │  │    │  │   FastAPI + Uvicorn    │  │  │
│  │  │                        │  │    │  │                        │  │  │
│  │  │  • React Frontend      │  │    │  │  • /api/extract        │  │  │
│  │  │  • React Flow Graph    │  │    │  │  • /api/explain        │  │  │
│  │  │  • Framer Motion       │  │    │  │  • /api/quiz           │  │  │
│  │  │  • Tailwind + shadcn   │  │    │  │  • /api/voice          │  │  │
│  │  └────────────────────────┘  │    │  └───────────┬────────────┘  │  │
│  └──────────────┬───────────────┘    └──────────────┼───────────────┘  │
│                 │                                   │                  │
└─────────────────┼───────────────────────────────────┼──────────────────┘
                  │          HTTPS (JSON)              │
                  │◄─────────────────────────────────►│
                  │                                   │
                  │                          ┌────────┴────────┐
                  │                          │                 │
                  │                    ┌─────▼──────┐   ┌──────▼──────┐
                  │                    │  OpenAI    │   │ ElevenLabs  │
                  │                    │  GPT-4     │   │ TTS API     │
                  │                    │            │   │             │
                  │                    │ • Extract  │   │ • Narrate   │
                  │                    │ • Explain  │   │             │
                  │                    │ • Quiz     │   │             │
                  │                    └────────────┘   └─────────────┘
                  │
     ┌────────────▼────────────┐
     │        User             │
     │   (Modern Browser)      │
     │                         │
     │  Types topic → sees     │
     │  animated knowledge     │
     │  graph → clicks nodes   │
     │  → reads explanations   │
     │  → takes quizzes        │
     └─────────────────────────┘
```

### Request Flow Summary

```
User ──► Browser ──► Next.js (Vercel) ──► FastAPI (Railway) ──► GPT-4 / ElevenLabs
                         │                       │
                         │  POST /api/extract    │  openai.chat.completions.create()
                         │  POST /api/explain    │  elevenlabs.generate()
                         │  POST /api/quiz       │
                         │  POST /api/voice      │
                         │◄──────────────────────│
                         │     JSON response     │
                         ▼
                    React Flow renders graph
                    Framer Motion animates
```

---

## 3. Component Architecture

### 3.1 Frontend Component Tree

```
app/
└── page.tsx                          ← Root page (state machine controller)
    │
    ├── Header                        ← App title, branding, nav actions
    │
    ├── HeroSection                   ← Landing state: topic input + CTA
    │   ├── TopicInput                ← Animated input field with placeholder rotation
    │   └── ExploreButton             ← Primary CTA, triggers extraction
    │
    ├── LoadingState                  ← Extraction in progress: progress messages
    │   └── ProgressMessages          ← Rotating status text with fade transitions
    │
    ├── ConceptGraph                  ← Main graph visualization (React Flow)
    │   ├── ConceptNode (×N)          ← Custom node: icon + label + glow effect
    │   ├── ConceptEdge (×N)          ← Custom edge: animated dashed lines
    │   └── GraphControls             ← Zoom, fit-view, reset controls
    │
    ├── NodeDetailPanel               ← Slide-in panel for node explanations
    │   ├── ExplanationContent        ← Markdown-rendered explanation text
    │   ├── DifficultySelector        ← Beginner / Intermediate / Advanced toggle
    │   └── VoiceButton               ← Play/stop narration (ElevenLabs)
    │
    └── QuizMode                      ← Quiz overlay modal
        ├── QuizQuestion              ← Single question with multiple-choice options
        ├── QuizProgress              ← Progress bar (e.g., 3/5)
        └── QuizResults               ← Score summary + feedback
```

### 3.2 Backend Service Architecture

```
FastAPI Application
│
├── Routers (API Layer)
│   ├── concepts.py                   ← POST /api/extract
│   ├── explanations.py               ← POST /api/explain
│   ├── quiz.py                       ← POST /api/quiz
│   └── voice.py                      ← POST /api/voice
│
├── Services (Business Logic)
│   ├── concept_extractor.py          ← Builds extraction prompt, calls GPT-4,
│   │                                    parses + validates JSON response
│   ├── explanation_gen.py            ← Builds level-specific explanation prompt,
│   │                                    calls GPT-4, returns markdown
│   ├── quiz_generator.py            ← Builds quiz prompt for concept set,
│   │                                    calls GPT-4, returns structured questions
│   └── voice_service.py             ← Sends text to ElevenLabs TTS,
│                                        returns audio bytes
│
├── Models (Pydantic Schemas)
│   ├── requests.py                   ← TopicRequest, ExplainRequest, QuizRequest, etc.
│   └── responses.py                  ← ConceptMap, Explanation, Quiz, etc.
│
├── Prompts (Prompt Templates)
│   ├── extraction_prompt.py          ← System + user prompt for concept extraction
│   ├── explanation_prompt.py         ← Level-parameterized explanation prompt
│   └── quiz_prompt.py               ← Quiz generation prompt
│
└── External API Clients
    ├── OpenAI GPT-4                  ← via openai Python SDK
    └── ElevenLabs                    ← via elevenlabs Python SDK or REST
```

---

## 4. Data Flow Diagrams

### 4.1 Flow 1: Topic → Knowledge Graph

This is the primary flow — the core experience of LUMINA.

```
Step  Actor          Action
─────────────────────────────────────────────────────────────────────────
 1    User           Types a topic (e.g., "Machine Learning") into HeroSection
 2    User           Clicks "Explore" button (or presses Enter)
 3    Frontend       Transitions state: HERO → LOADING
 4    Frontend       Shows LoadingState with rotating progress messages
 5    Frontend       Sends POST /api/extract { "topic": "Machine Learning" }
 6    Backend        Receives request, validates with Pydantic
 7    Backend        Builds extraction prompt with topic
 8    Backend        Calls OpenAI GPT-4 chat completion (temperature=0.7)
 9    GPT-4          Returns structured JSON with concepts + relationships
10    Backend        Parses GPT-4 response, validates against ConceptMap schema
11    Backend        Returns ConceptMap JSON to frontend (200 OK)
12    Frontend       Receives ConceptMap { concepts: [...], relationships: [...] }
13    Frontend       Passes concepts + relationships to Dagre layout engine
14    Dagre          Calculates x,y positions for each node (top-down hierarchy)
15    Frontend       Transitions state: LOADING → GRAPH
16    React Flow     Renders nodes + edges with calculated positions
17    Framer Motion  Animates nodes in with staggered fade-up (50ms delay each)
18    Framer Motion  Animates edges in after nodes complete
19    User           Sees interactive, animated knowledge graph
```

```
┌──────┐   POST /api/extract   ┌──────────┐   GPT-4 API    ┌────────┐
│      │ ────────────────────► │          │ ──────────────► │        │
│ Next │   { topic }           │ FastAPI  │  Prompt +       │ OpenAI │
│  .js │                       │          │  Schema         │ GPT-4  │
│      │ ◄──────────────────── │          │ ◄────────────── │        │
└──────┘   ConceptMap JSON     └──────────┘   JSON response └────────┘
    │
    ▼
┌──────────┐     ┌─────────────┐     ┌────────────────┐
│  Dagre   │ ──► │ React Flow  │ ──► │ Framer Motion  │
│  Layout  │     │  Render     │     │  Animate       │
└──────────┘     └─────────────┘     └────────────────┘
```

### 4.2 Flow 2: Node Click → Explanation

```
Step  Actor          Action
─────────────────────────────────────────────────────────────────────────
 1    User           Clicks a concept node in the graph
 2    Frontend       Opens NodeDetailPanel (slide-in from right)
 3    Frontend       Shows skeleton/spinner placeholder in panel
 4    Frontend       Sends POST /api/explain {
                       "concept": "Neural Networks",
                       "topic": "Machine Learning",
                       "level": "beginner"
                     }
 5    Backend        Builds level-specific explanation prompt
                       - beginner: "Explain like I'm 10 years old"
                       - intermediate: "Explain for a college student"
                       - advanced: "Explain for a graduate researcher"
 6    Backend        Calls GPT-4 with parameterized prompt
 7    GPT-4          Returns markdown explanation text
 8    Backend        Returns explanation to frontend (200 OK)
 9    Frontend       Replaces skeleton with rendered explanation
10    User           Reads explanation, optionally switches difficulty level
11    User           (Optional) Clicks Voice button → triggers Flow 4
```

### 4.3 Flow 3: Quiz Generation

```
Step  Actor          Action
─────────────────────────────────────────────────────────────────────────
 1    User           Clicks "Quiz Me" button on the graph view
 2    Frontend       Sends POST /api/quiz {
                       "topic": "Machine Learning",
                       "concepts": ["Neural Networks", "Supervised Learning", ...]
                     }
 3    Backend        Builds quiz prompt referencing extracted concepts
 4    Backend        Calls GPT-4, requests 5 multiple-choice questions
 5    GPT-4          Returns structured quiz JSON
 6    Backend        Validates quiz structure, returns to frontend (200 OK)
 7    Frontend       Transitions state: GRAPH → QUIZ (modal overlay)
 8    Frontend       Displays first question with 4 options
 9    User           Selects answer → immediate feedback (correct/incorrect)
10    User           Progresses through all questions
11    Frontend       Shows QuizResults with score + feedback
12    User           Closes quiz → state returns to GRAPH
```

### 4.4 Flow 4: Voice Narration

```
Step  Actor          Action
─────────────────────────────────────────────────────────────────────────
 1    User           Clicks Voice/Play button in NodeDetailPanel
 2    Frontend       Sends POST /api/voice {
                       "text": "<explanation text>",
                       "voice_id": "rachel"
                     }
 3    Backend        Sends text to ElevenLabs TTS API
 4    ElevenLabs     Returns audio data (MP3/WAV)
 5    Backend        Returns audio bytes to frontend
 6    Frontend       Creates Audio blob, plays through Web Audio API
 7    User           Hears spoken explanation
 8    User           (Optional) Clicks Stop to halt playback
```

---

## 5. State Management

The frontend uses a **finite state machine** pattern to control which UI components are visible and what interactions are available.

### 5.1 State Diagram

```
                          ┌─────────────────┐
                          │                 │
            ┌────────────►│   HERO State    │◄──────────────┐
            │             │                 │               │
            │             │  • HeroSection  │               │
            │             │  • TopicInput   │               │
            │             │  • Header       │               │
            │             └────────┬────────┘               │
            │                      │                        │
            │            User clicks "Explore"              │
            │            (with valid topic)                  │
            │                      │                        │
            │                      ▼                        │
            │             ┌─────────────────┐               │
            │             │                 │               │
            │             │ LOADING State   │               │
            │             │                 │               │
            │             │ • LoadingState   │               │
            │             │ • Progress msgs │               │
            │             └────────┬────────┘               │
            │                      │                        │
            │              API returns ConceptMap           │
            │              (or error → back to HERO)        │
            │                      │                        │
            │                      ▼                        │
            │             ┌─────────────────┐               │
            │             │                 │               │
            └─────────────│  GRAPH State    │───────────────┘
           User clicks    │                 │  User clicks
           "New Topic"    │ • ConceptGraph  │  "New Topic"
                          │ • NodeDetail*   │  (from quiz)
                          │ • Header        │
                          └────────┬────────┘
                                   │
                          User clicks "Quiz Me"
                                   │
                                   ▼
                          ┌─────────────────┐
                          │                 │
                          │  QUIZ State     │
                          │                 │
                          │ • QuizMode      │
                          │ • (Graph behind)│
                          └────────┬────────┘
                                   │
                            Quiz completed /
                            User closes modal
                                   │
                                   ▼
                             Back to GRAPH
```

### 5.2 State Definitions

| State | Visible Components | Available Actions |
|-------|-------------------|-------------------|
| **HERO** | Header, HeroSection (TopicInput, ExploreButton) | Type topic, click Explore, select demo topic |
| **LOADING** | Header, LoadingState (progress messages) | None (wait for API response) |
| **GRAPH** | Header, ConceptGraph, NodeDetailPanel (optional) | Click nodes, pan/zoom, click Quiz Me, click New Topic |
| **QUIZ** | QuizMode overlay (graph dimmed behind) | Answer questions, close quiz |

### 5.3 State Transitions

| From | To | Trigger | Side Effects |
|------|----|---------|-------------|
| HERO | LOADING | User submits valid topic | Fire `POST /api/extract`, start progress animation |
| LOADING | GRAPH | API returns `ConceptMap` | Run Dagre layout, mount React Flow, start node animations |
| LOADING | HERO | API returns error | Show error toast, reset input |
| GRAPH | HERO | User clicks "New Topic" | Clear graph data, reset to landing |
| GRAPH | QUIZ | User clicks "Quiz Me" | Fire `POST /api/quiz`, show modal overlay |
| QUIZ | GRAPH | User completes/closes quiz | Dismiss modal, restore graph interaction |

### 5.4 Implementation

```typescript
// Simplified state management (React useState or useReducer)
type AppState = 'hero' | 'loading' | 'graph' | 'quiz';

interface AppContext {
  state: AppState;
  topic: string | null;
  conceptMap: ConceptMap | null;
  selectedNode: string | null;
  quiz: Quiz | null;
}
```

---

## 6. API Layer

The backend exposes a RESTful JSON API. All endpoints are prefixed with `/api`.

> **📋 Full API specification:** See [API_CONTRACT.md](file:///d:/content/docs/API_CONTRACT.md) for complete request/response schemas, validation rules, and error codes.

### Endpoint Summary

| Method | Endpoint | Purpose | Avg Latency |
|--------|----------|---------|-------------|
| `POST` | `/api/extract` | Extract concepts + relationships from a topic | 5–15s |
| `POST` | `/api/explain` | Generate explanation for a specific concept | 3–8s |
| `POST` | `/api/quiz` | Generate quiz questions for concept set | 5–10s |
| `POST` | `/api/voice` | Generate voice narration for text | 2–5s |
| `GET` | `/api/health` | Health check / readiness probe | <100ms |

### Request/Response Pattern

All endpoints follow a consistent pattern:

```
Request  → Pydantic model validation
         → Service layer (prompt building + AI call)
         → Pydantic response model
         → JSON response

Errors   → { "error": "human-readable message" }
         → Appropriate HTTP status code (400, 422, 500, 503)
```

---

## 7. External Dependencies

### 7.1 Service Dependency Matrix

| Service | Purpose | SDK / Client | Required | Failure Strategy |
|---------|---------|-------------|----------|------------------|
| **OpenAI GPT-4** | Concept extraction, explanations, quiz generation | `openai` Python SDK | ✅ Yes (core) | Show error toast, retry once with exponential backoff, then show friendly error message |
| **ElevenLabs** | Text-to-speech voice narration | `elevenlabs` Python SDK or REST | ❌ No (enhancement) | Hide voice button entirely, degrade gracefully — app is fully functional without it |

### 7.2 Failure Handling Details

#### OpenAI GPT-4 (Critical Dependency)

```
Request fails
    │
    ├── Retry once (after 2s backoff)
    │       │
    │       ├── Success → return response normally
    │       │
    │       └── Fail again → return 503 to frontend
    │                             │
    │                             └── Frontend shows error toast:
    │                                 "Something went wrong. Please try again."
    │                                 Transition back to HERO state
    │
    └── Rate limit (429) → return 503 with retry-after hint
```

#### ElevenLabs (Optional Dependency)

```
On startup / first request:
    │
    ├── ElevenLabs reachable → voice features enabled
    │
    └── ElevenLabs unreachable → voice features disabled
            │
            └── Voice button hidden from UI
                No error shown (user never knows it exists)
```

### 7.3 Dependency Versions

| Package | Version | Purpose |
|---------|---------|---------|
| `openai` | ^1.x | GPT-4 API client |
| `elevenlabs` | ^1.x | TTS API client |
| `fastapi` | ^0.100+ | Web framework |
| `uvicorn` | ^0.20+ | ASGI server |
| `pydantic` | ^2.x | Request/response validation |
| `next` | ^14.x | React meta-framework |
| `reactflow` | ^11.x | Graph visualization |
| `dagre` | ^0.8.x | Directed graph layout |
| `framer-motion` | ^10.x | Animation library |

---

## 8. Deployment Architecture

### 8.1 Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        GitHub Repository                        │
│                                                                 │
│   ┌──────────────────┐              ┌────────────────────┐     │
│   │  /frontend        │              │  /backend           │     │
│   │  (Next.js app)    │              │  (FastAPI app)      │     │
│   └────────┬─────────┘              └─────────┬──────────┘     │
│            │                                   │                │
└────────────┼───────────────────────────────────┼────────────────┘
             │ git push                          │ git push
             ▼                                   ▼
    ┌─────────────────┐                 ┌─────────────────┐
    │     Vercel       │                 │    Railway /     │
    │                  │                 │    Render        │
    │  • Auto-build    │                 │                  │
    │  • CDN edge      │   HTTPS API    │  • Auto-build    │
    │  • Static +      │◄──────────────►│  • Container     │
    │    SSR hosting   │   (CORS)       │  • uvicorn       │
    │                  │                 │                  │
    └─────────────────┘                 └─────────────────┘
```

### 8.2 Frontend Deployment (Vercel)

| Setting | Value |
|---------|-------|
| **Platform** | Vercel |
| **Framework** | Next.js 14 |
| **Build Command** | `npm run build` |
| **Output Directory** | `.next` |
| **Node Version** | 18.x |
| **Deploy Trigger** | Push to `main` branch |
| **Domain** | `lumina-app.vercel.app` (or custom domain) |

**Environment Variables (Vercel):**

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g., `https://lumina-api.railway.app`) |

### 8.3 Backend Deployment (Railway / Render)

| Setting | Value |
|---------|-------|
| **Platform** | Railway (primary) or Render (fallback) |
| **Runtime** | Python 3.11+ |
| **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| **Deploy Trigger** | Push to `main` branch |
| **Domain** | `lumina-api.railway.app` (auto-assigned) |

**Environment Variables (Railway/Render):**

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-4 access |
| `ELEVENLABS_API_KEY` | ElevenLabs API key for TTS |
| `FRONTEND_URL` | Frontend origin for CORS (e.g., `https://lumina-app.vercel.app`) |
| `PORT` | Server port (auto-set by platform) |

### 8.4 CORS Configuration

```python
# backend/app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

**CORS rules:**
- `allow_origins` is restricted to the exact frontend URL — no wildcards in production
- Only `GET` and `POST` methods are allowed (no PUT, DELETE, PATCH)
- During development, `http://localhost:3000` is permitted

---

## 9. Performance Considerations

### 9.1 Latency Budget

| Operation | Expected Latency | User Experience Strategy |
|-----------|-----------------|--------------------------|
| Topic extraction (GPT-4) | 5–15 seconds | Full-screen `LoadingState` with rotating progress messages ("Analyzing topic…", "Extracting concepts…", "Building connections…") |
| Explanation generation (GPT-4) | 3–8 seconds | Skeleton placeholder + spinner inside `NodeDetailPanel` |
| Quiz generation (GPT-4) | 5–10 seconds | Loading spinner in quiz modal |
| Voice narration (ElevenLabs) | 2–5 seconds | Pulsing animation on voice button while loading |
| Graph layout (Dagre, client-side) | <100ms | Instant — computed synchronously before render |
| Node animation (Framer Motion) | ~1.5s total | Staggered 50ms delay per node, 300ms fade-up each |

### 9.2 Optimization Strategies

#### Pre-cached Demo Topics

To ensure a reliable, fast demo experience, **3 demo topics** are pre-cached as static JSON files:

```
frontend/public/demos/
├── machine-learning.json     ← Pre-extracted ConceptMap
├── solar-system.json         ← Pre-extracted ConceptMap
└── world-war-2.json          ← Pre-extracted ConceptMap
```

When a user selects a demo topic:
- **Skip the API call entirely** — load from static JSON
- Instant transition from HERO → GRAPH (no LOADING state)
- Eliminates dependency on OpenAI for demo/presentation scenarios

#### Frontend Performance

- **React Flow virtualization:** Only renders visible nodes/edges, efficient for graphs up to ~100 nodes
- **Memoized components:** `ConceptNode` and `ConceptEdge` wrapped in `React.memo` to prevent unnecessary re-renders
- **Lazy loading:** Quiz and Voice components loaded on demand with `React.lazy` / dynamic imports

#### Backend Performance

- **Async/await throughout:** All FastAPI route handlers and service calls are async
- **No database queries:** Zero I/O beyond external API calls
- **Pydantic v2:** Rust-backed validation for fast request/response parsing

### 9.3 Stateless Architecture

```
                    No database
                    No Redis
                    No session store
                    No file storage
                         │
                         ▼
    ┌─────────────────────────────────────────┐
    │          Every request is:              │
    │                                         │
    │   • Self-contained (topic in, graph out)│
    │   • Independently processable           │
    │   • Horizontally scalable               │
    │   • Cache-friendly (same input = same   │
    │     structure, though GPT-4 output may  │
    │     vary slightly)                      │
    └─────────────────────────────────────────┘
```

---

## 10. Security Considerations

### 10.1 API Key Management

| Rule | Implementation |
|------|---------------|
| **Never commit API keys** | Keys stored exclusively in platform environment variables (Vercel, Railway) |
| **Backend-only API calls** | OpenAI and ElevenLabs SDKs are called only from the Python backend — keys never reach the browser |
| **`.env` for local dev** | Local `.env` files are `.gitignore`'d |
| **No key in frontend** | `NEXT_PUBLIC_` prefix is only used for the backend API URL, never for secrets |

### 10.2 CORS Policy

```
Production:  allow_origins = ["https://lumina-app.vercel.app"]
Development: allow_origins = ["http://localhost:3000"]
```

- **No wildcard `*` in production** — only the exact frontend origin is allowed
- Prevents unauthorized third-party sites from calling the API
- Methods restricted to `GET` and `POST`

### 10.3 Data Privacy

| Concern | Status |
|---------|--------|
| User data stored | ❌ None — no database, no logs of user topics |
| Authentication | ❌ Not needed — hackathon scope, no user accounts |
| PII collection | ❌ None — no sign-up, no tracking |
| Topic content | Sent to OpenAI API — subject to OpenAI's data usage policy |
| Audio content | Sent to ElevenLabs API — subject to ElevenLabs' data usage policy |

### 10.4 Input Validation

- All request bodies validated by **Pydantic models** with strict type checking
- Topic string length is bounded (e.g., max 200 characters) to prevent abuse
- Concept names and text fields are sanitized before use in prompts
- No raw string interpolation into prompts — structured prompt templates only

### 10.5 Rate Limiting (Future / If Needed)

The current hackathon scope does not include rate limiting, but if the app is exposed publicly, consider:

- **Backend:** `slowapi` middleware for per-IP rate limiting
- **Frontend:** Debounced submit button to prevent accidental double-requests
- **OpenAI:** Built-in rate limits on the API key provide a natural ceiling

---

## Appendix: Technology Rationale

| Choice | Why |
|--------|-----|
| **Next.js 14** | Best-in-class React framework, instant Vercel deployment, great DX |
| **FastAPI** | Async Python, auto-generated docs, Pydantic validation, fast development |
| **React Flow** | Purpose-built for node/edge graphs, excellent interaction model, extensible |
| **Dagre** | Standard directed-graph layout algorithm, deterministic, fast |
| **Framer Motion** | Declarative animations, spring physics, stagger support |
| **Tailwind CSS** | Rapid styling, consistent design tokens, dark mode built-in |
| **shadcn/ui** | Beautiful, accessible components, copy-paste ownership (no dependency lock-in) |
| **Vercel + Railway** | Zero-config deployment, free tiers for hackathon, auto-deploy from GitHub |
