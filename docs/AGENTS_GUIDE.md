# LUMINA — AI Coding Agents Guide

> **Purpose:** Tell every developer on this team exactly how to use AI coding agents (Cursor, v0, Claude, OX Alpha, etc.) to build LUMINA faster **without** introducing bugs, style drift, or hallucinated code.
>
> **Audience:** Frontend dev · Backend dev · Any contributor using AI-assisted coding tools.
>
> **Last updated:** August 25, 2026

---

## Table of Contents

1. [Golden Rules for AI Agents](#1-golden-rules-for-ai-agents)
2. [Context Files to Feed Your Agent](#2-context-files-to-feed-your-agent)
3. [Frontend Agent Prompting Strategy](#3-frontend-agent-prompting-strategy)
4. [Backend Agent Prompting Strategy](#4-backend-agent-prompting-strategy)
5. [Common AI Agent Mistakes to Watch For](#5-common-ai-agent-mistakes-to-watch-for)
6. [Quality Checklist](#6-quality-checklist)
7. [Master Design Prompt](#7-master-design-prompt)

---

## 1. Golden Rules for AI Agents

These rules apply regardless of which tool you use — Cursor, v0, Claude, OX Alpha, Copilot, or anything else.

### Rule 1 — Always Provide Context Files Before Asking the Agent to Code

Never open a fresh chat and say *"build me a search bar."* The agent has zero knowledge of LUMINA's stack, design tokens, or API shape. Feed it the relevant context files (see §2) **first**, then ask for code.

```
❌  "Create a search input component."
✅  "Read the attached DESIGN_SYSTEM.md and FRONTEND_SPEC.md, then create the
     TopicInput search component described in FRONTEND_SPEC §3.1."
```

### Rule 2 — Never Let the Agent Guess the Design System

AI agents will invent colors, spacing values, border radii, and font sizes on the spot. Every prompt must include — or reference — the exact design tokens:

| Token | Value |
|---|---|
| Background | `#0A0E1A` |
| Surface | `#111827` |
| Accent (Indigo) | `#818CF8` |
| Accent Hover | `#6366F1` |
| Text Primary | `#F9FAFB` |
| Text Secondary | `#9CA3AF` |
| Font | `Geist Sans` / `Geist Mono` |
| Border Radius | `12px` (cards), `9999px` (pills) |
| Transition | `200ms ease` (micro), `500ms cubic-bezier(0.4,0,0.2,1)` (macro) |

Copy the relevant slice of these tokens directly into the prompt (or point the agent at `DESIGN_SYSTEM.md`).

### Rule 3 — One Component per Prompt for Complex Components

When a component has animation, state management, API integration, and responsive behavior, break it up:

1. **Prompt 1:** Generate the static markup + styling.
2. **Prompt 2:** Add state and API integration.
3. **Prompt 3:** Add Framer Motion animations.
4. **Prompt 4:** Add responsive / accessibility polish.

This prevents the agent from cutting corners on any single concern.

### Rule 4 — Review Every AI Output Before Committing

Treat AI-generated code like a pull request from a junior developer who has never seen the codebase. Check:

- Import paths (are they real?)
- Prop names (do they match the library's actual API?)
- Design token usage (did it use `#818CF8` or invent its own blue?)
- Type safety (any `any` types snuck in?)

**Never `git add .` blindly.**

### Rule 5 — If the Agent Hallucinates a Library or Prop, Correct It Immediately

Agents confidently fabricate APIs. If the output references a prop, hook, or package that doesn't exist, reply with the correction **in the same conversation** so the agent's context is fixed going forward.

```
❌  Agent: `<Button loading={true}>Submit</Button>`
✅  You: "shadcn/ui Button does not have a `loading` prop. Use a `disabled`
     prop combined with a Loader2 icon from lucide-react spinning inside
     the button children instead."
```

### Rule 6 — Keep Prompts Specific, Not Vague

| Vague (bad) | Specific (good) |
|---|---|
| "Make it look nice" | "Use bg `#111827`, border `1px solid rgba(129,140,248,0.15)`, rounded-xl, p-6" |
| "Add an animation" | "Use Framer Motion `motion.div` with `initial={{ opacity: 0, y: 20 }}`, `animate={{ opacity: 1, y: 0 }}`, `transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}`" |
| "Connect to the API" | "Fetch `POST /api/generate` with body `{ topic: string }`, expect response `{ concepts: Concept[], edges: Edge[] }` as defined in `API_CONTRACT.md §2.1`" |

---

## 2. Context Files to Feed Your Agent

Before the agent writes **any** code, load the right context. This is the single highest-leverage thing you can do.

### Frontend Agent — Required Context

| Priority | File | Why |
|---|---|---|
| 🔴 Must | `docs/BLUEPRINT.md` | Project overview, architecture, tech stack |
| 🔴 Must | `docs/FRONTEND_SPEC.md` | Component inventory, page structure, state management |
| 🔴 Must | `docs/DESIGN_SYSTEM.md` | Colors, typography, spacing, animation tokens |
| 🟡 Important | `docs/API_CONTRACT.md` | Request/response shapes the frontend consumes |
| 🟡 Important | `src/types/index.ts` | TypeScript interfaces (`Concept`, `Edge`, `GraphData`, etc.) |
| 🟢 Helpful | The specific component file if editing | Current implementation for modification tasks |
| 🟢 Helpful | `tailwind.config.ts` | Custom theme values already configured |

**How to load in Cursor:** Use `@file` to attach docs, or paste the file contents into the chat. In v0, paste the design tokens directly into the system prompt.

### Backend Agent — Required Context

| Priority | File | Why |
|---|---|---|
| 🔴 Must | `docs/BLUEPRINT.md` | Project overview, architecture, tech stack |
| 🔴 Must | `docs/BACKEND_SPEC.md` | Service layer, prompt engineering, pipeline design |
| 🔴 Must | `docs/API_CONTRACT.md` | Endpoint signatures, response schemas |
| 🟡 Important | `app/models/schemas.py` | Pydantic models (single source of truth for types) |
| 🟢 Helpful | `app/core/config.py` | Settings / environment variable structure |
| 🟢 Helpful | The specific service file if editing | Current implementation for modification tasks |

### Context Loading Cheat Sheet (Cursor)

```
# Start of every Cursor chat for frontend work:
@BLUEPRINT.md @FRONTEND_SPEC.md @DESIGN_SYSTEM.md @API_CONTRACT.md @src/types/index.ts

# Start of every Cursor chat for backend work:
@BLUEPRINT.md @BACKEND_SPEC.md @API_CONTRACT.md @app/models/schemas.py
```

---

## 3. Frontend Agent Prompting Strategy

### 3.1 Prompt Template — Generating a New Component

```markdown
## Task
Create the `{ComponentName}` component for the LUMINA app.

## Design System (use these exact values)
- Background: #0A0E1A (page) / #111827 (surface/cards)
- Accent: #818CF8 (primary actions, highlights, graph edges)
- Accent Hover: #6366F1
- Text: #F9FAFB (primary) / #9CA3AF (secondary/muted)
- Font: Geist Sans (UI), Geist Mono (code/data)
- Border Radius: 12px (cards), 9999px (pills/badges)
- Spacing: Tailwind defaults (p-4, gap-6, etc.)

## Requirements
{bullet list of functional requirements from FRONTEND_SPEC.md}

## Tech Constraints
- Next.js 14 App Router (use 'use client' if component needs interactivity)
- TypeScript — no `any` types
- Tailwind CSS for all styling, no CSS modules
- shadcn/ui primitives where applicable (Button, Dialog, Input, etc.)
- Framer Motion (`motion/react`) for animations
- Import types from `@/types`

## File Location
`src/components/{component-folder}/{ComponentName}.tsx`
```

### 3.2 Prompt Template — Fixing a Component

```markdown
## Bug Report
Component: `{ComponentName}` at `src/components/{path}`
Current behavior: {what's happening}
Expected behavior: {what should happen}

## Reproduction
{steps or screenshot}

## Constraints
- Do not change the component's public prop interface.
- Maintain all existing Framer Motion animations.
- Keep design system colors intact (#0A0E1A bg, #818CF8 accent).
```

### 3.3 Prompt Template — Adding Animation

```markdown
## Task
Add entrance animation to `{ComponentName}`.

## Animation Spec
- Library: Framer Motion (import from `motion/react`)
- Element: Wrap the outer container in `motion.div`
- initial: { opacity: 0, y: 20 }
- animate: { opacity: 1, y: 0 }
- transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }

## Rules
- Define animation variants OUTSIDE the component (module-level const)
  to avoid re-renders.
- If elements unmount, wrap the parent in `<AnimatePresence>` and add
  an `exit` prop.
- Use `layout` prop on `motion.div` for position/size transitions.
- Never use `motion.custom()` — it doesn't exist.
```

### 3.4 Prompt Template — Integrating React Flow

```markdown
## Task
Build the `KnowledgeGraph` component that renders an interactive
knowledge graph using React Flow.

## Tech Constraints
- Package: `@xyflow/react` (v12+). Do NOT use the old `reactflow` package.
- Import: `import { ReactFlow, Background, Controls, type Node, type Edge } from '@xyflow/react'`
- Styles: `import '@xyflow/react/dist/style.css'`
- Custom nodes: register via `nodeTypes` prop (memoize with useMemo)
- Custom node component: use `Handle` from `@xyflow/react`, Position enum

## Graph Requirements
- Nodes: `ConceptNode` custom node (rounded card, accent border, label)
- Edges: animated, style={{ stroke: '#818CF8', strokeWidth: 2 }}
- Background: dots variant, color '#1E293B', gap 20
- Fit view on load: `fitView` prop on `<ReactFlow>`
- Dark theme: set `colorMode="dark"` or apply className for dark bg
```

### 3.5 Example Prompts (Copy-Paste Ready)

---

**Example 1 — TopicInput Search Bar (v0 / Cursor)**

```
Create a TopicInput component for LUMINA — an AI education app with a dark
ambient theme.

The component is a centered search bar where users type a topic to generate
a knowledge graph.

Visual spec:
- Full-width container, max-w-2xl, centered on page
- Input: h-14, bg-#111827, border 1px solid rgba(129,140,248,0.15),
  rounded-full, text-#F9FAFB, placeholder text-#6B7280,
  font-family Geist Sans, text-lg, px-6
- On focus: border-color #818CF8, ring-2 ring-#818CF8/20,
  subtle glow via box-shadow 0 0 20px rgba(129,140,248,0.1)
- Submit button: absolute right-2, rounded-full, bg-#818CF8,
  hover:bg-#6366F1, p-2, contains Sparkles icon from lucide-react,
  text-white, transition-colors duration-200
- When loading: button shows Loader2 icon spinning, input is disabled

Tech: Next.js 14, 'use client', TypeScript, Tailwind, shadcn/ui Button,
lucide-react icons. Import from `motion/react` for subtle scale animation
on the button press.

Props: onSubmit: (topic: string) => void, isLoading: boolean
File: src/components/topic-input/TopicInput.tsx
```

---

**Example 2 — ConceptNode for React Flow (Cursor)**

```
@DESIGN_SYSTEM.md @FRONTEND_SPEC.md @src/types/index.ts

Create a custom React Flow node component called ConceptNode for the LUMINA
knowledge graph.

Requirements:
- Package: @xyflow/react (v12). Import { Handle, Position, type NodeProps }
  from '@xyflow/react'.
- The node receives data: { label: string, description: string, importance: number }
- Visual: rounded-xl card, bg-#111827, border 1px solid rgba(129,140,248,0.2),
  p-4, min-w-[180px]
- Label: text-sm font-medium text-#F9FAFB, Geist Sans
- Description: text-xs text-#9CA3AF, line-clamp-2, mt-1
- Importance drives border glow: importance > 0.7 → border-#818CF8 with
  box-shadow 0 0 12px rgba(129,140,248,0.3)
- Handles: source (Position.Bottom), target (Position.Top), styled as
  w-2 h-2 bg-#818CF8 border-none
- Hover state: scale(1.03) via CSS transform, transition 200ms ease
- Must be wrapped in memo() for React Flow performance

File: src/components/graph/ConceptNode.tsx
```

---

**Example 3 — GraphSkeleton Loading State (Cursor)**

```
@DESIGN_SYSTEM.md

Create a GraphSkeleton component that displays while the knowledge graph
is loading.

Requirements:
- Show 5 fake circular "nodes" (w-20 h-20 rounded-full bg-#111827)
  arranged loosely in the center of the viewport
- Connect them with thin dashed lines (stroke #1E293B)
- Each node pulses using Framer Motion (import from `motion/react`):
  animate={{ opacity: [0.3, 0.6, 0.3] }},
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
  stagger each node by 0.2s using custom delay
- Below the nodes, centered text: "Extracting concepts..." in text-sm
  text-#9CA3AF, Geist Sans, also pulsing opacity
- Full parent height/width, flex items-center justify-center

File: src/components/graph/GraphSkeleton.tsx
```

---

**Example 4 — Animated Page Transition Wrapper (Cursor)**

```
Create a PageTransition wrapper component for LUMINA.

Every page in the app wraps its content in this component for consistent
enter/exit animations.

Spec:
- Import { motion, AnimatePresence } from 'motion/react'
- Props: children: React.ReactNode, className?: string
- Wrap children in <motion.div> with:
  initial={{ opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -12 }}
  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
- The parent page must wrap <PageTransition> in <AnimatePresence mode="wait">
  with a unique `key` prop (use the route pathname)
- Define variants as a module-level const OUTSIDE the component

File: src/components/layout/PageTransition.tsx
```

---

**Example 5 — Dashboard Stats Cards (v0)**

```
Create a row of 3 stats cards for the LUMINA dashboard page.

Design system:
- Card bg: #111827, border: 1px solid rgba(129,140,248,0.1), rounded-xl, p-6
- Page bg: #0A0E1A
- Label: text-sm text-#9CA3AF font-normal, Geist Sans
- Value: text-3xl font-bold text-#F9FAFB, Geist Sans
- Icon: 20x20, text-#818CF8, lucide-react (Brain, GitBranch, Clock)

Cards:
1. "Topics Explored" — icon Brain — value from props
2. "Concepts Mapped" — icon GitBranch — value from props
3. "Time Spent" — icon Clock — value from props

Entrance animation: stagger each card by 0.1s, slide up 20px + fade in,
duration 0.5s, ease [0.4, 0, 0.2, 1]. Use motion/react.

Props: stats: { topicsExplored: number, conceptsMapped: number, timeSpent: string }
Tech: Next.js 14, 'use client', TypeScript, Tailwind
File: src/components/dashboard/StatsCards.tsx
```

---

**Example 6 — Sidebar Navigation (Cursor)**

```
@DESIGN_SYSTEM.md @FRONTEND_SPEC.md

Build the Sidebar navigation component for LUMINA.

Layout: fixed left, w-64, h-screen, bg-#0A0E1A, border-r border-white/5
Logo area: p-6, LUMINA text in text-xl font-bold text-#F9FAFB
Nav items: vertical list, each item is a link:
  - py-2.5 px-4 rounded-lg text-sm text-#9CA3AF hover:text-#F9FAFB
    hover:bg-white/5 transition-colors duration-200
  - Active state: text-#F9FAFB bg-#818CF8/10 border-l-2 border-#818CF8
  - Icons from lucide-react (Home, Search, BookOpen, Settings), size 18,
    mr-3, inline with label

Links: Home (/), Explore (/explore), Library (/library), Settings (/settings)

Use next/link with usePathname() to determine active state.
Tech: Next.js 14, 'use client', TypeScript, Tailwind
File: src/components/layout/Sidebar.tsx
```

---

## 4. Backend Agent Prompting Strategy

### 4.1 Prompt Template — Creating a FastAPI Endpoint

```markdown
## Task
Create the `{endpoint_name}` endpoint for the LUMINA FastAPI backend.

## Endpoint Spec (from API_CONTRACT.md)
- Method: {GET/POST}
- Path: `/api/{path}`
- Request Body: {Pydantic model or None}
- Response Model: {Pydantic model}
- Status Codes: 200 (success), 422 (validation), 500 (server error)

## Tech Constraints
- FastAPI with async def
- Pydantic v2 models (import from app.models.schemas)
- Raise HTTPException for errors with meaningful detail messages
- Use dependency injection for services
- Add OpenAPI docstring (summary + description)
- Log errors with structlog / logging

## File Location
`app/api/routes/{route_file}.py`
```

### 4.2 Prompt Template — Writing GPT-4 Integration Code

```markdown
## Task
Write the `{ServiceName}` service that calls OpenAI GPT-4 to {purpose}.

## Requirements
- Use `openai` Python SDK (AsyncOpenAI client)
- Model: "gpt-4" (configurable via settings)
- System prompt: {paste the exact system prompt or reference BACKEND_SPEC.md}
- User prompt: constructed from the input parameters
- Parse the response as JSON using `response_format={"type": "json_object"}`
- Validate parsed output against the Pydantic model `{ModelName}`
- Handle errors: openai.APIError, openai.RateLimitError, JSON parse errors
- Add retry logic: tenacity with 3 retries, exponential backoff
- Return the validated Pydantic model instance

## File Location
`app/services/{service_file}.py`
```

### 4.3 Prompt Template — Creating Pydantic Models

```markdown
## Task
Create Pydantic v2 models for the `{feature}` feature.

## Models Needed
{List each model with its fields, types, validators, and descriptions}

## Rules
- Pydantic v2 syntax: use `model_validator`, `field_validator`, `ConfigDict`
- Every field has a `Field(description="...")` for OpenAPI docs
- Use `Annotated` types for complex validations
- Add example values via `model_config = ConfigDict(json_schema_extra={"examples": [...]})`
- Enums go in the same file, defined above the models that use them

## File Location
`app/models/schemas.py`
```

### 4.4 Prompt Template — Error Handling Patterns

```markdown
## Task
Add robust error handling to `{function/endpoint}`.

## Requirements
- Wrap external API calls (OpenAI, ElevenLabs) in try/except
- Catch specific exceptions, not bare `except:`
- Map exceptions to appropriate HTTPException status codes:
  - External API timeout → 504
  - External API rate limit → 429
  - Invalid input → 422
  - Internal processing error → 500
- Log the full traceback at ERROR level
- Return user-friendly error messages (never leak stack traces)
- Add a circuit breaker pattern if calling unreliable services
```

### 4.5 Example Prompts (Copy-Paste Ready)

---

**Example 1 — Topic Generation Endpoint**

```
@BLUEPRINT.md @API_CONTRACT.md @app/models/schemas.py

Create the POST /api/generate endpoint for LUMINA.

This endpoint receives a topic string, calls the ConceptExtractorService
to extract concepts using GPT-4, and returns the knowledge graph data.

Request body (use the TopicRequest Pydantic model):
  { "topic": "Quantum Computing", "depth": 2 }

Response (use the GraphResponse Pydantic model):
  { "concepts": [...], "edges": [...], "metadata": { "topic": "...", "count": N } }

Steps:
1. Validate the request with the Pydantic model
2. Call concept_extractor_service.extract(topic, depth) — this is async
3. Return GraphResponse
4. On error: catch OpenAI errors → 502, validation errors → 422,
   unknown → 500 with logged traceback

Use FastAPI dependency injection to get the service instance.
Add rate limiting: max 10 requests/minute per IP (use slowapi).

File: app/api/routes/generate.py
```

---

**Example 2 — Concept Extractor Service**

```
@BACKEND_SPEC.md @app/models/schemas.py

Create the ConceptExtractorService class for LUMINA.

This service calls OpenAI GPT-4 to extract concepts and relationships
from a topic.

System prompt (use exactly this):
"""
You are an expert knowledge mapper. Given a topic, extract the key concepts
and their relationships. Return valid JSON with this structure:
{
  "concepts": [{ "id": "string", "label": "string", "description": "string", "importance": 0.0-1.0 }],
  "edges": [{ "source": "concept_id", "target": "concept_id", "label": "relationship_type" }]
}
Extract 8-15 concepts. Every concept must connect to at least one other.
Importance reflects how central the concept is to the topic.
"""

Requirements:
- AsyncOpenAI client, model from settings.openai_model
- response_format={"type": "json_object"}
- Parse and validate against GraphData Pydantic model
- Retry: 3 attempts, exponential backoff (tenacity)
- Specific error handling for openai.APIError, openai.RateLimitError,
  json.JSONDecodeError
- Inject via dependency injection (use a factory function)

File: app/services/concept_extractor.py
```

---

**Example 3 — Health Check + Readiness Probe**

```
Create two utility endpoints for the LUMINA backend:

1. GET /health
   - Returns { "status": "ok", "timestamp": "ISO8601" }
   - Always 200, no auth required
   - Used by Railway health checks

2. GET /ready
   - Checks: OpenAI API key is set, database (if any) is reachable
   - Returns { "status": "ready", "checks": { "openai": true, "database": true } }
   - Returns 503 if any check fails

Both endpoints should be in a separate router.
File: app/api/routes/health.py
```

---

**Example 4 — ElevenLabs TTS Service**

```
@BACKEND_SPEC.md

Create the TextToSpeechService for LUMINA's audio narration feature.

The service takes a concept description and returns an audio stream
using the ElevenLabs API.

Requirements:
- Use the `elevenlabs` Python SDK (AsyncElevenLabs client)
- Voice ID from settings.elevenlabs_voice_id
- Model: "eleven_multilingual_v2"
- Output format: mp3_44100_128
- Return a StreamingResponse (audio/mpeg content type)
- Handle: API errors, rate limits, empty text input
- Add a 30-second timeout on the API call
- Cache audio for repeated concept descriptions (use an LRU dict
  with max 100 entries, keyed by hash of text)

File: app/services/text_to_speech.py
```

---

## 5. Common AI Agent Mistakes to Watch For

These are **real** mistakes that AI agents make repeatedly when generating code for this stack. Catch them early.

### 5.1 Wrong Import Paths

| Mistake | Correct |
|---|---|
| `import { motion } from 'framer-motion'` | `import { motion } from 'motion/react'` |
| `import { ReactFlow } from 'reactflow'` | `import { ReactFlow } from '@xyflow/react'` |
| `import 'reactflow/dist/style.css'` | `import '@xyflow/react/dist/style.css'` |
| `from pydantic import validator` | `from pydantic import field_validator` (v2) |

> **Why:** Agents are trained on older code. `framer-motion` rebranded to `motion`, React Flow moved from `reactflow` to `@xyflow/react`, Pydantic v2 changed its validator API. Always verify import paths against the actual installed package.

### 5.2 Hallucinated Component Props

| Hallucination | Reality |
|---|---|
| `<Button loading={true}>` | shadcn/ui `Button` has no `loading` prop. Use `disabled` + a `Loader2` icon. |
| `<Input error="message">` | shadcn/ui `Input` has no `error` prop. Wrap in a div with a separate `<p>` for errors. |
| `<Dialog onClose={...}>` | shadcn/ui `Dialog` uses `onOpenChange`, not `onClose`. |
| `<motion.div animatePresence>` | `AnimatePresence` is a separate wrapper component, not a prop. |

> **Fix:** Cross-reference every shadcn/ui prop against [ui.shadcn.com/docs](https://ui.shadcn.com/docs). Cross-reference Framer Motion against [motion.dev/docs](https://motion.dev/docs/react-quick-start).

### 5.3 Inconsistent Styling

Agents often:
- Use arbitrary Tailwind colors (`bg-gray-900`) instead of project tokens (`bg-[#111827]`)
- Mix `rem` and `px` units
- Forget dark mode is the **only** mode (no light theme to support)
- Add `dark:` prefixes when the entire app is already dark

**Rule:** If you see a color value not in our design system table (§1, Rule 2), reject it.

### 5.4 Missing Error Handling

Agents generate the happy path beautifully and skip:
- API fetch failures (`try/catch` around `fetch`)
- Loading states (no skeleton / spinner while data loads)
- Empty states (what if the API returns zero concepts?)
- Network timeout handling

**Rule:** Every component that fetches data must handle **four states**: `idle`, `loading`, `success`, `error`.

### 5.5 Inline Animation Variants (Framer Motion)

```tsx
// ❌ BAD — creates new object every render, triggers unnecessary re-renders
function Card() {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
      }}
    />
  );
}

// ✅ GOOD — stable reference, no re-render overhead
const cardVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

function Card() {
  return <motion.div variants={cardVariants} />;
}
```

**Rule:** Always define `variants`, `initial`, `animate`, and `transition` objects as **module-level constants** outside the component.

### 5.6 Forgetting AnimatePresence for Exit Animations

```tsx
// ❌ BAD — exit animation never plays because React unmounts instantly
{showPanel && <motion.div exit={{ opacity: 0 }}>...</motion.div>}

// ✅ GOOD — AnimatePresence delays unmount until exit animation completes
<AnimatePresence>
  {showPanel && <motion.div key="panel" exit={{ opacity: 0 }}>...</motion.div>}
</AnimatePresence>
```

**Rule:** Any conditionally rendered `motion` element that needs an exit animation **must** be wrapped in `<AnimatePresence>`. The element **must** have a `key` prop.

### 5.7 Using the Old React Flow API

| Old API (`reactflow` v11) | New API (`@xyflow/react` v12+) |
|---|---|
| `import ReactFlow from 'reactflow'` | `import { ReactFlow } from '@xyflow/react'` |
| `useNodesState` / `useEdgesState` | `useNodesState` / `useEdgesState` (same name, different package) |
| `nodeTypes` as object literal inside component | `nodeTypes` memoized with `useMemo` or defined outside component |
| `<MiniMap nodeColor={...} />` | `<MiniMap nodeColor={...} />` (same, but import from `@xyflow/react`) |
| `node.data.__rf` internal fields | Removed in v12 |

**Rule:** Always import from `@xyflow/react`. If the agent generates `from 'reactflow'`, it's using stale training data. Correct it.

### 5.8 Backend-Specific Pitfalls

| Mistake | Correct |
|---|---|
| `@app.post(...)` in every file | Use `APIRouter`, register in main app |
| `openai.ChatCompletion.create(...)` | `client.chat.completions.create(...)` (v1+ SDK) |
| `class Model(BaseModel): class Config:` | `model_config = ConfigDict(...)` (Pydantic v2) |
| `@validator("field")` | `@field_validator("field")` (Pydantic v2) |
| Synchronous `openai` calls in async endpoints | Use `AsyncOpenAI` client |
| Bare `except:` or `except Exception:` | Catch specific exceptions |

---

## 6. Quality Checklist

Run this checklist on **every AI-generated file** before committing. Copy it into your PR description.

### Frontend File Checklist

```markdown
- [ ] **Design tokens** — Uses exact project colors (#0A0E1A, #111827, #818CF8, etc.), not arbitrary values
- [ ] **Correct imports** — motion/react (not framer-motion), @xyflow/react (not reactflow), lucide-react icons
- [ ] **TypeScript** — No `any` types, props interface defined, proper generics
- [ ] **Component directive** — Has 'use client' if it uses hooks, state, or browser APIs
- [ ] **Loading state** — Shows skeleton/spinner while data is fetching
- [ ] **Error state** — Handles fetch failures gracefully with user-facing message
- [ ] **Empty state** — Handles zero-data case (no concepts, no results)
- [ ] **Responsive** — Works on mobile (≥375px), tablet, and desktop
- [ ] **Accessible** — Buttons have labels, inputs have associated labels, sufficient color contrast (4.5:1 minimum)
- [ ] **Animation variants** — Defined outside the component as module-level constants
- [ ] **AnimatePresence** — Used for any conditionally rendered animated elements
- [ ] **No console.log** — Remove all debug logging before commit
- [ ] **Consistent naming** — PascalCase component, camelCase props, kebab-case file/folder
```

### Backend File Checklist

```markdown
- [ ] **Pydantic v2** — Uses field_validator, model_config, ConfigDict (not v1 syntax)
- [ ] **Async** — All I/O-bound functions are async, uses AsyncOpenAI / AsyncElevenLabs
- [ ] **Error handling** — Catches specific exceptions, maps to proper HTTP status codes
- [ ] **No secrets in code** — API keys from environment variables via settings
- [ ] **Type hints** — Every function has parameter and return type hints
- [ ] **OpenAPI docs** — Endpoint has summary, description, response_model
- [ ] **Logging** — Errors logged with context, no sensitive data in logs
- [ ] **Input validation** — Pydantic models validate all user input, appropriate Field constraints
- [ ] **Router** — Uses APIRouter, not direct @app decoration
- [ ] **Tests** — Unit test exists or is planned (noted in PR)
```

---

## 7. Master Design Prompt

Copy-paste this entire block into any AI tool (v0, Cursor system prompt, Claude, OX Alpha, etc.) before asking it to generate LUMINA UI code. This sets the full visual context in a single shot.

---

````markdown
# LUMINA Design System — AI Agent Context

You are generating UI code for LUMINA, an AI-powered educational web app that
transforms topics into interactive visual knowledge graphs. Follow this design
system exactly. Do not invent colors, spacing, or typography values.

## Theme: Dark Ambient Minimalism
The entire app uses a dark theme. There is NO light mode. Every surface is dark.
The visual feel is: focused, calm, futuristic, educational, clean.

## Color Palette (use these exact hex values)

| Role             | Token               | Hex Value  | Tailwind                           |
|------------------|----------------------|------------|------------------------------------|
| Page Background  | --bg-primary         | #0A0E1A    | bg-[#0A0E1A]                      |
| Surface / Cards  | --bg-surface         | #111827    | bg-[#111827]                      |
| Elevated Surface | --bg-elevated        | #1F2937    | bg-[#1F2937]                      |
| Accent (Indigo)  | --color-accent       | #818CF8    | text-[#818CF8] bg-[#818CF8]      |
| Accent Hover     | --color-accent-hover | #6366F1    | hover:bg-[#6366F1]               |
| Accent Glow      | --color-glow         | rgba(129,140,248,0.15) | shadow-[0_0_20px_rgba(129,140,248,0.15)] |
| Text Primary     | --text-primary       | #F9FAFB    | text-[#F9FAFB]                   |
| Text Secondary   | --text-secondary     | #9CA3AF    | text-[#9CA3AF]                   |
| Text Muted       | --text-muted         | #6B7280    | text-[#6B7280]                   |
| Border Default   | --border-default     | rgba(255,255,255,0.06) | border-white/[0.06]         |
| Border Accent    | --border-accent      | rgba(129,140,248,0.2)  | border-[rgba(129,140,248,0.2)] |
| Success          | --color-success      | #34D399    | text-[#34D399]                   |
| Warning          | --color-warning      | #FBBF24    | text-[#FBBF24]                   |
| Error            | --color-error        | #F87171    | text-[#F87171]                   |

## Typography

| Element        | Font         | Size   | Weight   | Tailwind                          |
|----------------|--------------|--------|----------|-----------------------------------|
| H1 (hero)      | Geist Sans   | 48px   | 700      | text-5xl font-bold font-sans      |
| H2 (section)   | Geist Sans   | 30px   | 600      | text-3xl font-semibold font-sans  |
| H3 (card)      | Geist Sans   | 20px   | 600      | text-xl font-semibold font-sans   |
| Body           | Geist Sans   | 16px   | 400      | text-base font-normal font-sans   |
| Small / Label  | Geist Sans   | 14px   | 500      | text-sm font-medium font-sans     |
| Caption        | Geist Sans   | 12px   | 400      | text-xs font-normal font-sans     |
| Code / Data    | Geist Mono   | 14px   | 400      | text-sm font-normal font-mono     |

## Spacing
Use Tailwind's default spacing scale. Common patterns:
- Page padding: px-6 py-8 (mobile: px-4 py-6)
- Card padding: p-6
- Section gap: gap-8
- Element gap: gap-4
- Compact gap: gap-2

## Border Radius
- Cards / panels: rounded-xl (12px)
- Buttons: rounded-lg (8px)
- Pills / badges / search input: rounded-full (9999px)
- Small elements: rounded-md (6px)

## Shadows & Glow
- Card shadow: shadow-lg shadow-black/20
- Accent glow: shadow-[0_0_20px_rgba(129,140,248,0.15)]
- Hover glow: shadow-[0_0_30px_rgba(129,140,248,0.25)]

## Animation (Framer Motion — import from 'motion/react')
- Micro interactions: 200ms ease
- Entrance animations: 500ms cubic-bezier(0.4, 0, 0.2, 1)
- Page transitions: 400ms cubic-bezier(0.4, 0, 0.2, 1)
- Stagger children: 0.1s delay between items
- Hover scale: scale(1.02) - scale(1.05), transition 200ms
- ALWAYS define animation variants as module-level constants outside components
- ALWAYS use AnimatePresence for exit animations

## Component Library
- UI primitives: shadcn/ui (Button, Dialog, Input, Card, etc.)
- Icons: lucide-react
- Graphs: @xyflow/react (v12+)
- Charts (if needed): Recharts with dark theme

## Tech Stack
- Next.js 14 App Router
- TypeScript (strict, no `any`)
- Tailwind CSS (no CSS modules, no styled-components)
- 'use client' directive for interactive components

## Key Rules
1. NEVER use colors outside this palette
2. NEVER use framer-motion — use motion/react
3. NEVER use reactflow — use @xyflow/react
4. NEVER use `any` TypeScript type
5. ALWAYS handle loading, error, and empty states
6. ALWAYS make components responsive (mobile-first)
````

---

## Quick Reference Card

| Situation | Action |
|---|---|
| Starting a new frontend chat | Load: BLUEPRINT.md, FRONTEND_SPEC.md, DESIGN_SYSTEM.md, API_CONTRACT.md, types/index.ts |
| Starting a new backend chat | Load: BLUEPRINT.md, BACKEND_SPEC.md, API_CONTRACT.md, schemas.py |
| Agent uses wrong color | Paste the color table from §7 and correct it |
| Agent uses `framer-motion` | Tell it: "Use `motion/react`, not `framer-motion`" |
| Agent uses `reactflow` | Tell it: "Use `@xyflow/react`, not `reactflow`" |
| Agent adds `loading` prop to Button | Tell it: "shadcn Button has no loading prop. Use disabled + Loader2 icon" |
| Agent skips error handling | Ask: "Add loading, error, and empty states to this component" |
| Agent puts variants inline | Tell it: "Move animation variants to module-level constants outside the component" |
| Agent uses Pydantic v1 syntax | Tell it: "Use Pydantic v2: field_validator, ConfigDict, model_config" |
| Agent uses sync OpenAI | Tell it: "Use AsyncOpenAI for async endpoints" |

---

*This guide is a living document. When you discover a new agent mistake pattern, add it to §5. When you write a prompt that works well, add it to §3 or §4 as an example.*
