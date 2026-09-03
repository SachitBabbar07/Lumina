# LUMINA — Development Roadmap

> **Total Build Time:** 5 days (August 25–29, 2026)
> **Team:** 2 people — Frontend Dev + Backend Dev
> **Strategy:** Build in parallel, integrate daily at end-of-day syncs

---

## Overview

LUMINA is an AI-powered educational web app that transforms any topic into an interactive visual knowledge graph. Users type a topic, GPT-4 extracts core concepts and relationships, and the frontend renders an animated, explorable graph with explanations, difficulty levels, quizzes, and optional voice narration.

### Tech Stack

| Layer    | Stack                                                        |
| -------- | ------------------------------------------------------------ |
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, React Flow, Framer Motion |
| Backend  | FastAPI, Python, OpenAI GPT-4, ElevenLabs TTS               |
| Deploy   | Vercel (frontend) + Railway (backend)                        |

### Design Tokens

| Token      | Value                        |
| ---------- | ---------------------------- |
| Background | `#0A0E1A`                    |
| Accent     | `#818CF8` (Indigo-400)       |
| Font       | Geist (Sans + Mono)          |
| Style      | Dark ambient minimalism      |

### Parallel Workflow

```
Day 1  ██ Frontend: Scaffold + Landing     ██ Backend: Scaffold + /extract
Day 2  ██ Frontend: Graph + Integration     ██ Backend: /explain + /quiz
Day 3  ██ Frontend: Detail Panel + UX       ██ Backend: Error handling + /narrate
Day 4  ██ Frontend: Animation + Polish      ██ Backend: Deploy + Optimize
Day 5  ██████████ Both: Deploy + Test + Demo + Ship ██████████
```

---

## Day 1 — Monday, Aug 25: Foundation

> **Goal:** Both sides independently functional. Frontend renders a landing page. Backend returns concept map JSON.

### Frontend Tasks

#### Hours 1–2: Project Scaffold

- Initialize Next.js 14 with App Router and TypeScript:
  ```bash
  npx create-next-app@latest lumina-frontend --typescript --tailwind --eslint --app --src-dir
  ```
- Install core dependencies:
  ```bash
  npm install reactflow dagre @dagrejs/dagre framer-motion
  npx shadcn-ui@latest init
  npx shadcn-ui@latest add button input card dialog tabs badge
  ```
- Configure Tailwind dark theme in `tailwind.config.ts`:
  - Set `darkMode: 'class'`
  - Extend colors: `background: '#0A0E1A'`, `accent: '#818CF8'`, category palette
  - Add Geist font family
- Set up project folder structure:
  ```
  src/
  ├── app/
  │   ├── layout.tsx        # Root layout with dark theme, Geist font
  │   ├── page.tsx           # Main page (state machine: hero/loading/graph)
  │   └── globals.css        # Tailwind base + custom CSS vars
  ├── components/
  │   ├── HeroSection.tsx
  │   ├── TopicInput.tsx
  │   ├── ConceptGraph.tsx
  │   ├── ConceptNode.tsx
  │   ├── NodeDetailPanel.tsx
  │   ├── DifficultyToggle.tsx
  │   ├── LoadingState.tsx
  │   └── QuizMode.tsx
  ├── lib/
  │   ├── api.ts             # Backend API client functions
  │   ├── layout.ts          # Dagre graph layout logic
  │   └── utils.ts           # Shared utilities
  └── types/
      └── index.ts           # All TypeScript interfaces
  ```

#### Hours 2–3: Types & Mock Data

- Create all TypeScript interfaces in `src/types/index.ts` matching the API contract:
  - `Concept` — id, label, category, description, importance
  - `Relationship` — source, target, label
  - `ConceptMap` — topic, concepts[], relationships[], summary
  - `Explanation` — concept_id, difficulty, content, key_points[], analogy
  - `QuizQuestion` — question, options[], correct_index, explanation
  - `NarrationResponse` — audio_url, duration
  - `DifficultyLevel` — `'beginner' | 'intermediate' | 'advanced' | 'expert'`
  - `AppState` — `'hero' | 'loading' | 'graph'`
- Create `src/lib/mock-data.ts` with a complete mock `ConceptMap` for "Photosynthesis":
  - 8–10 nodes across categories (process, molecule, organism, structure)
  - 10–12 edges with descriptive labels
  - Use this for all frontend development until backend is connected

#### Hours 3–5: HeroSection + TopicInput

- **`HeroSection.tsx`** — Full-screen centered hero:
  - LUMINA logo/title with subtle glow animation
  - Tagline: *"Transform any topic into a visual knowledge map"*
  - Fade-in entrance animation (Framer Motion)
- **`TopicInput.tsx`** — The primary search bar:
  - Large, centered input field with `#818CF8` focus ring
  - Animated placeholder cycling through example topics:
    `"Photosynthesis"` → `"World War II"` → `"Machine Learning"` → `"Solar System"` → `"Democracy"`
  - Submit on Enter key or button click
  - Disabled state during loading
  - Subtle glow effect on focus

#### Hours 5–6: Main Page State Machine

- **`page.tsx`** — Three-state UI:
  ```
  'hero'    → Show HeroSection + TopicInput
  'loading' → Show LoadingState (placeholder for now)
  'graph'   → Show ConceptGraph + NodeDetailPanel
  ```
- Wire up `useState` for `appState`, `currentTopic`, `conceptMap`
- On topic submit: set state to `'loading'`, call API (mock for now), set state to `'graph'`

#### ✅ Day 1 Frontend Milestone

> Landing page renders with animated search bar. Typing a topic transitions to loading state. Using mock data, the graph state is reachable.

---

### Backend Tasks

#### Hours 1–2: Project Scaffold

- Create project structure:
  ```
  lumina-backend/
  ├── app/
  │   ├── main.py            # FastAPI app, CORS, lifespan
  │   ├── config.py          # Settings via pydantic-settings
  │   ├── schemas.py         # Pydantic response/request models
  │   ├── routers/
  │   │   ├── extract.py     # /api/extract
  │   │   ├── explain.py     # /api/explain
  │   │   ├── quiz.py        # /api/quiz
  │   │   ├── narrate.py     # /api/narrate
  │   │   └── health.py      # /api/health
  │   ├── services/
  │   │   ├── openai_service.py    # GPT-4 interaction layer
  │   │   ├── elevenlabs_service.py # TTS service
  │   │   └── cache_service.py     # Response caching
  │   └── prompts/
  │       ├── extract.py     # Concept extraction prompt templates
  │       ├── explain.py     # Explanation prompt templates
  │       └── quiz.py        # Quiz generation prompt templates
  ├── data/
  │   └── cache/             # Pre-generated demo responses
  ├── requirements.txt
  ├── .env.example
  └── Dockerfile
  ```
- Install dependencies:
  ```bash
  pip install fastapi uvicorn openai pydantic pydantic-settings python-dotenv httpx elevenlabs
  ```
- Configure `.env` with `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`, `ALLOWED_ORIGINS`
- Set up CORS middleware allowing the frontend origin

#### Hours 2–3: Schemas & OpenAI Client

- Define Pydantic models in `schemas.py` mirroring the frontend types:
  - `ConceptSchema`, `RelationshipSchema`, `ConceptMapResponse`
  - `ExplainRequest`, `ExplainResponse`
  - `QuizRequest`, `QuizResponse`, `QuizQuestionSchema`
  - `NarrateRequest`, `NarrateResponse`
  - `TopicRequest` (input: topic string, optional: max_concepts)
- Initialize OpenAI async client in `openai_service.py`:
  - Use `gpt-4` or `gpt-4-turbo` model
  - Set temperature, max_tokens defaults
  - Add response parsing with JSON mode

#### Hours 3–6: Concept Extraction Prompt Engineering

- Write the core extraction prompt in `prompts/extract.py`:
  - System prompt defining the AI's role as an educational concept mapper
  - Instruct structured JSON output with concepts and relationships
  - Each concept needs: id, label, category, description, importance (1–10)
  - Each relationship needs: source_id, target_id, label
  - Target 6–12 concepts per topic for visual clarity
  - Categories should be contextually appropriate (e.g., "process", "organism", "event", "theory")
- **Test with 5 benchmark topics** and validate output quality:

  | Topic            | Expected Concepts | Key Relationships to Verify           |
  | ---------------- | ----------------- | ------------------------------------- |
  | Photosynthesis   | ~8–10             | light reactions → Calvin cycle        |
  | World War II     | ~10–12            | causes → key events → consequences   |
  | Machine Learning | ~8–10             | supervised → neural networks → etc.   |
  | Solar System     | ~8–10             | Sun → planets → orbits               |
  | Democracy        | ~8–10             | voting → representation → rights     |

- Refine prompt until output is **consistent in structure** across all 5 topics
- Validate JSON parsing succeeds on every response

#### Hours 6–7: Core Endpoints

- **`/api/health`** — GET, returns `{ "status": "healthy", "version": "1.0.0" }`
- **`/api/extract`** — POST, accepts `TopicRequest`, returns `ConceptMapResponse`:
  - Call OpenAI with extraction prompt
  - Parse JSON response into Pydantic models
  - Return validated concept map
  - Handle parsing errors gracefully

#### ✅ Day 1 Backend Milestone

> `curl -X POST http://localhost:8000/api/extract -d '{"topic": "Photosynthesis"}'` returns valid, well-structured concept map JSON.

---

### 🤝 Day 1 Sync (End of Day)

- [ ] Both devs verify `/api/health` returns 200
- [ ] Review concept map JSON structure — confirm it matches TypeScript types exactly
- [ ] **Lock the API contract** — no schema changes after this point without both agreeing
- [ ] Frontend dev takes one real `/api/extract` response and saves it as mock data for Day 2

---

## Day 2 — Tuesday, Aug 26: Core Integration

> **Goal:** End-to-end flow works. Type a topic, see a real AI-generated knowledge graph.

### Frontend Tasks

#### Hours 1–3: Graph Rendering

- **`ConceptNode.tsx`** — Custom React Flow node component:
  - Rounded card with category-based color coding:
    ```
    process    → #818CF8 (indigo)
    structure  → #34D399 (emerald)
    concept    → #F472B6 (pink)
    entity     → #FBBF24 (amber)
    event      → #60A5FA (blue)
    default    → #94A3B8 (slate)
    ```
  - Show label prominently, description as subtitle
  - Importance score determines node size (subtle scaling)
  - Hover effect: slight scale up + glow
  - Click handler to select node (for detail panel)
- **`ConceptGraph.tsx`** — React Flow wrapper:
  - Accept `ConceptMap` data as prop
  - Convert concepts → React Flow nodes, relationships → React Flow edges
  - Apply dagre layout for automatic hierarchical positioning
  - Configure React Flow: dark background, custom edge styles, minimap, controls
  - Handle node click events → propagate selected concept up
- **`src/lib/layout.ts`** — Dagre layout utility:
  - Configure `rankdir: 'TB'` (top-to-bottom) as default
  - Set `nodesep: 80`, `ranksep: 100` for comfortable spacing
  - Return positioned nodes for React Flow

#### Hours 3–4: Backend Connection

- **`src/lib/api.ts`** — API client:
  ```typescript
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  
  export async function extractConcepts(topic: string): Promise<ConceptMap> { ... }
  export async function explainConcept(conceptId: string, difficulty: string): Promise<Explanation> { ... }
  export async function generateQuiz(topic: string): Promise<QuizQuestion[]> { ... }
  ```
- Add error handling: timeouts (30s for extract), network errors, non-200 responses
- Fallback to mock data if backend is unreachable

#### Hours 4–6: End-to-End Flow

- Wire up `page.tsx`:
  1. User types topic → `appState = 'loading'`
  2. Call `extractConcepts(topic)` → receive `ConceptMap`
  3. Set `appState = 'graph'` → render `ConceptGraph` with real data
- Test the full flow with real backend:
  - Type "Photosynthesis" → see colored concept graph
  - Verify node positions look reasonable
  - Verify edges connect correctly with labels

#### ✅ Day 2 Frontend Milestone

> Type "Photosynthesis" → loading state → see actual AI-generated concept graph with colored, categorized nodes and labeled edges.

---

### Backend Tasks

#### Hours 1–3: Explanation Endpoint

- Write explanation prompts for all 4 difficulty levels in `prompts/explain.py`:

  | Level          | Target Audience         | Language Style                       |
  | -------------- | ----------------------- | ------------------------------------ |
  | `beginner`     | 10-year-old             | Simple words, fun analogies          |
  | `intermediate` | High school student     | Clear, some technical terms          |
  | `advanced`     | College student         | Technical, detailed mechanisms       |
  | `expert`       | Graduate researcher     | Full jargon, citations, edge cases   |

- Each explanation response includes:
  - `content` — 2–4 paragraph explanation
  - `key_points` — 3–5 bullet points
  - `analogy` — A relatable analogy (especially for beginner/intermediate)
- Test explanation quality for each level using "Chloroplast" as test concept
- **`/api/explain`** — POST, accepts `{ concept_id, concept_label, topic, difficulty }`:
  - Validates difficulty is one of the 4 levels
  - Returns structured explanation

#### Hours 3–5: Quiz Endpoint

- Write quiz generation prompt in `prompts/quiz.py`:
  - Generate 3–5 multiple-choice questions per topic
  - Each question: question text, 4 options, correct index, brief explanation
  - Questions should test understanding of concept relationships, not just recall
- **`/api/quiz`** — POST, accepts `{ topic, concepts[] }`:
  - Generates contextual quiz questions about the topic's concepts
  - Returns array of `QuizQuestionSchema`
- Test quiz quality — verify questions make sense and answers are correct

#### Hours 5–7: Endpoint Polish

- Add request logging (topic requested, response time)
- Add input validation (topic length 2–200 chars, non-empty)
- Test all 3 endpoints with various topics
- Document any edge cases discovered

#### ✅ Day 2 Backend Milestone

> All 3 core endpoints (`/extract`, `/explain`, `/quiz`) working and returning well-structured responses. Tested with multiple topics.

---

### 🤝 Day 2 Sync (End of Day)

- [ ] **First real integration test** — Frontend calls all 3 backend endpoints successfully
- [ ] Verify concept map renders correctly for at least 3 different topics
- [ ] Note any issues: slow responses, JSON mismatches, layout problems
- [ ] Prioritize Day 3 tasks based on what's working vs. what needs fixes

---

## Day 3 — Wednesday, Aug 27: Features

> **Goal:** Click a node, see a detailed explanation. Change difficulty, see it update. Core UX is complete.

### Frontend Tasks

#### Hours 1–3: Node Detail Panel

- **`NodeDetailPanel.tsx`** — Slide-in panel from the right:
  - Framer Motion `AnimatePresence` for enter/exit transitions
  - Shows selected concept's label, category badge, description
  - Displays explanation content with formatted key points
  - Loading skeleton while explanation is being fetched
  - Close button (X) and click-outside-to-close
  - Width: ~400px on desktop, full-width sheet on mobile

#### Hours 3–4: Difficulty Toggle

- **`DifficultyToggle.tsx`** — Four-level toggle control:
  - Uses shadcn/ui `Tabs` or custom segmented control
  - Labels: 🌱 Beginner | 📚 Intermediate | 🔬 Advanced | 🎓 Expert
  - Positioned at top of `NodeDetailPanel`
  - Highlight active level with accent color
  - Switching difficulty triggers new `/api/explain` call

#### Hours 4–5: Panel ↔ API Integration

- On node click:
  1. Set selected concept in state
  2. Open `NodeDetailPanel` with slide-in animation
  3. Fetch explanation at current difficulty level
  4. Display explanation with fade-in
- On difficulty change:
  1. Show loading skeleton in explanation area
  2. Fetch new explanation at selected difficulty
  3. Animate content swap
- Cache explanations client-side to avoid re-fetching:
  - Key: `{concept_id}_{difficulty}` → `Explanation`

#### Hours 5–7: Loading State

- **`LoadingState.tsx`** — Engaging loading screen between hero and graph:
  - Animated orbital/particle background (Framer Motion)
  - Cycling progress messages:
    ```
    "Analyzing topic..."
    "Extracting key concepts..."
    "Mapping relationships..."
    "Building your knowledge graph..."
    ```
  - Each message fades in/out every 2–3 seconds
  - Subtle progress indicator (not a real progress bar — duration is unpredictable)

#### ✅ Day 3 Frontend Milestone

> Click any node → panel slides in → explanation loads → toggle difficulty → explanation updates. Loading state shows animated messages during extraction.

---

### Backend Tasks

#### Hours 1–3: Error Handling & Resilience

- **OpenAI failure handling:**
  - Retry logic: 3 attempts with exponential backoff (1s, 2s, 4s)
  - Handle rate limits (429), timeouts, malformed JSON responses
  - Graceful fallback: return cached response or structured error
- **Input validation:**
  - Sanitize topic strings (strip excessive whitespace, limit length)
  - Reject empty/nonsensical inputs with helpful error messages
  - Validate all enum fields (difficulty levels, etc.)
- **Error response format:**
  ```json
  {
    "error": "extraction_failed",
    "message": "Unable to generate concept map. Please try again.",
    "retry": true
  }
  ```
- Add request timeout handling (30s max for any GPT-4 call)

#### Hours 3–5: Voice Narration Endpoint (If API Key Available)

- **`/api/narrate`** — POST, accepts `{ text, voice_id? }`:
  - Send explanation text to ElevenLabs TTS API
  - Return audio as base64 or streaming audio URL
  - Default voice: clear, educational tone
  - Handle ElevenLabs errors gracefully (quota, rate limits)
- If no ElevenLabs API key:
  - Skip this endpoint entirely
  - Return `501 Not Implemented` with message
  - Frontend will hide the narration button

#### Hours 5–7: Demo Cache

- Pre-generate and cache responses for 3 demo topics as JSON files:

  | File                          | Contents                             |
  | ----------------------------- | ------------------------------------ |
  | `data/cache/photosynthesis.json`   | Full extract + all 4 difficulty explanations for each concept |
  | `data/cache/machine_learning.json` | Full extract + all 4 difficulty explanations for each concept |
  | `data/cache/solar_system.json`     | Full extract + all 4 difficulty explanations for each concept |

- Add cache-check middleware: if topic matches a cached file, return instantly
- This ensures demo reliability even if OpenAI is slow or rate-limited
- Cache format should match the exact API response schema

#### ✅ Day 3 Backend Milestone

> All endpoints handle errors gracefully. Retry logic works. 3 demo topics return instant cached responses. Voice narration works if API key is present.

---

### 🤝 Day 3 Sync (End of Day)

- [ ] **Feature completeness check** — walk through every user flow together
- [ ] Test error scenarios: what happens if OpenAI is slow? If topic is gibberish?
- [ ] **Decide what to cut** if behind schedule (see [Feature Cut Order](#feature-cut-order-if-running-out-of-time))
- [ ] Agree on final list of Day 4 polish tasks

---

## Day 4 — Thursday, Aug 28: Animation + Polish

> **Goal:** App looks and feels polished. Backend is deployed and stable.

### Frontend Tasks

#### Hours 1–3: Graph Entry Animation

- **Staggered node construction animation:**
  1. Graph area appears (fade in dark canvas)
  2. Central/most-important node appears first (scale + fade)
  3. Connected nodes appear one-by-one, radiating outward (stagger: 100ms between nodes)
  4. Edges draw in after their source and target nodes are visible (path animation)
  5. Total animation duration: ~2–3 seconds
- Implementation approach:
  - Use Framer Motion `variants` with `staggerChildren`
  - Animate node `opacity: 0→1` and `scale: 0.8→1`
  - Animate edges with CSS `stroke-dashoffset` for draw-in effect
  - Sort nodes by importance for reveal order

#### Hours 3–4: Page Transition Animation

- **Hero → Loading → Graph transitions:**
  - Hero section fades up and out when topic is submitted
  - Loading state fades in from center
  - Loading state morphs/fades into graph view
  - Use Framer Motion `AnimatePresence` with `mode="wait"`
  - Each transition: ~400ms duration, ease-out curve

#### Hours 4–5: Quiz Mode (If Time Permits)

- **`QuizMode.tsx`** — Modal overlay:
  - Trigger: "Test Your Knowledge" button on graph view
  - Full-screen modal with backdrop blur
  - Display one question at a time
  - Highlight correct/incorrect answers with color
  - Show explanation after answering
  - Progress indicator (Question 1 of 5)
  - Final score screen with option to retry

#### Hours 5–7: UI Polish Pass

- **Spacing & Layout:**
  - Consistent padding/margins across all components
  - Proper responsive breakpoints (mobile: stack, desktop: side-by-side)
  - Test at 1920×1080, 1440×900, 768×1024, 375×812
- **Colors & Contrast:**
  - Verify all text passes WCAG AA contrast on `#0A0E1A` background
  - Consistent use of accent color `#818CF8` for interactive elements
  - Subtle border colors for cards and panels
- **Hover & Focus States:**
  - All buttons have hover/active/focus states
  - Nodes have hover glow effect
  - Input has focus ring animation
  - Keyboard navigation works for accessibility
- **Edge Cases:**
  - Empty state: what if extraction returns 0 concepts?
  - Long labels: truncate with ellipsis, show full on hover
  - Many nodes (15+): ensure graph doesn't overflow, zoom controls work

#### ✅ Day 4 Frontend Milestone

> App looks polished and professional. Animations are smooth. No visual bugs. Responsive on common screen sizes.

---

### Backend Tasks

#### Hours 1–2: Deploy to Railway

- Create `Dockerfile`:
  ```dockerfile
  FROM python:3.11-slim
  WORKDIR /app
  COPY requirements.txt .
  RUN pip install --no-cache-dir -r requirements.txt
  COPY . .
  CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
  ```
- Create `railway.toml` or use Railway CLI:
  - Set environment variables (API keys)
  - Configure health check on `/api/health`
- Deploy and verify the service starts without errors

#### Hours 2–3: Integration Testing (Deployed)

- Test every endpoint on the deployed URL:
  ```bash
  curl https://lumina-backend.up.railway.app/api/health
  curl -X POST https://lumina-backend.up.railway.app/api/extract \
    -H "Content-Type: application/json" \
    -d '{"topic": "Photosynthesis"}'
  ```
- Update frontend `.env.local` → `NEXT_PUBLIC_API_URL=https://lumina-backend.up.railway.app`
- Test CORS: frontend on localhost can call deployed backend

#### Hours 3–5: Deployment Fixes & Optimization

- **Common issues to watch for:**
  - CORS errors → verify `ALLOWED_ORIGINS` includes Vercel domain
  - Cold starts → Railway free tier may sleep; add keep-alive ping
  - Timeouts → OpenAI calls may exceed Railway's default timeout; increase if needed
  - Memory → Monitor RAM usage; GPT-4 responses are text-only so should be fine
- **Response time optimization:**
  - Target: `/extract` < 10s, `/explain` < 5s, `/quiz` < 8s
  - If too slow: reduce `max_tokens`, simplify prompts, or use `gpt-3.5-turbo` as fallback
  - Enable gzip compression in FastAPI
- Add basic request logging for debugging in production

#### ✅ Day 4 Backend Milestone

> Backend deployed to Railway, all endpoints accessible via public URL, CORS configured, response times acceptable.

---

### 🤝 Day 4 Sync (End of Day)

- [ ] **Full integration test on deployed version** — frontend (localhost) → backend (Railway)
- [ ] Test 5 different topics end-to-end
- [ ] Log any bugs for Day 5 morning fix
- [ ] Prepare deployment checklist for Day 5

---

## Day 5 — Friday, Aug 29: Ship 🚀

> **Goal:** Everything deployed, tested, documented, demoed, and submitted.

### Both Devs Together

#### Hours 1–2: Frontend Deployment

- Deploy frontend to Vercel:
  ```bash
  vercel --prod
  ```
- Set environment variable: `NEXT_PUBLIC_API_URL` → Railway backend URL
- Verify build succeeds (no TypeScript errors, no missing deps)
- Test production URL: `https://lumina.vercel.app` (or similar)
- Update backend CORS to allow the Vercel production domain

#### Hours 2–3: Production End-to-End Testing

- Test matrix on production URLs:

  | Test Case                                    | Status |
  | -------------------------------------------- | ------ |
  | Load landing page                            | ☐      |
  | Type "Photosynthesis" → graph renders         | ☐      |
  | Type "Machine Learning" → graph renders       | ☐      |
  | Type "Solar System" → graph renders            | ☐      |
  | Click node → detail panel opens               | ☐      |
  | Switch difficulty → explanation updates        | ☐      |
  | Close panel → reopen on different node         | ☐      |
  | Type new topic → graph refreshes               | ☐      |
  | Mobile responsive check                        | ☐      |
  | Error handling (empty topic, gibberish)         | ☐      |

- Fix any critical bugs immediately
- Non-critical bugs: note for future but don't delay submission

#### Hours 3–4: README & Documentation

- Write `README.md` with:
  - Project title, tagline, and 1-paragraph description
  - Screenshot of the graph view (take a clean screenshot)
  - Features list (bullet points)
  - Tech stack section
  - How to run locally (frontend + backend)
  - Environment variables needed
  - Live demo link
  - Architecture diagram (simple text/mermaid)
  - Team credits

#### Hours 4–6: Demo Video

- **Script the demo** (plan exact flow before recording):
  1. Open LUMINA landing page (3s)
  2. Type "Photosynthesis" slowly (3s)
  3. Show loading animation (3s)
  4. Graph appears with animation (5s)
  5. Pan/zoom the graph briefly (5s)
  6. Click "Chloroplast" node → panel slides in (5s)
  7. Read key points briefly (10s)
  8. Switch to "Beginner" difficulty (5s)
  9. Switch to "Expert" difficulty (5s)
  10. Close panel, type new topic "Machine Learning" (10s)
  11. Show new graph (5s)
  12. End with landing page / logo (3s)
  - **Total target: 60–90 seconds** (under 2 minutes)
- **Record multiple takes** (minimum 3)
- Use screen recording tool (OBS or built-in)
- Record at 1920×1080, ensure text is readable
- Clean browser: no bookmarks bar, no other tabs, hide OS taskbar

#### Hours 6–7: Video Editing

- Trim dead time, awkward pauses
- Add subtle background music (royalty-free, low volume)
- Add text overlays for key features if needed
- Export as MP4, H.264, under 100MB
- Verify video is under 2 minutes
- Upload to required platform

#### Hours 7–8: Final Submission

- Double-check all submission requirements
- Verify all links work (live demo, GitHub repo, video)
- Submit before deadline
- 🎉 **Celebrate**

#### ✅ Day 5 Milestone

> **SUBMITTED.** Live app works. Demo video shows the full flow. README is clean. All links functional.

---

## Emergency Protocols

> When things go wrong, follow these escalation steps.

### Scenario 1: Backend Not Ready by Day 3

| Impact   | Frontend is blocked on real data                            |
| -------- | ----------------------------------------------------------- |
| Response | Frontend switches to **full mock data mode**                |
| Action   | Create comprehensive mock responses for 3 topics            |
| Action   | Add a `USE_MOCK=true` flag in frontend config               |
| Action   | Backend dev focuses solely on `/extract` — get one endpoint working |

### Scenario 2: Frontend Behind by Day 4

| Impact   | Graph + panels not polished                                 |
| -------- | ----------------------------------------------------------- |
| Response | **Cut quiz mode and voice narration entirely**              |
| Action   | Focus 100% on: topic input → graph render → node detail panel |
| Action   | Skip animations, use basic fade transitions                 |
| Action   | Backend dev helps with CSS/UI if possible                   |

### Scenario 3: Both Behind Schedule

| Impact   | Core product at risk                                        |
| -------- | ----------------------------------------------------------- |
| Response | **Cut to absolute minimum viable product**                  |
| Action   | Build ONLY: topic input → API call → graph render → click node → show explanation |
| Action   | No animations, no quiz, no voice, no difficulty toggle      |
| Action   | Use pre-cached responses, skip real-time API calls if needed |

### Scenario 4: Deployment Fails on Day 5

| Impact   | Can't show live demo                                        |
| -------- | ----------------------------------------------------------- |
| Response | **Record demo running on localhost**                        |
| Action   | Run both frontend and backend locally                       |
| Action   | Record demo with `localhost` URL (crop URL bar if needed)   |
| Action   | Mention in submission that deployment is in progress        |

### Scenario 5: OpenAI API Issues (Rate Limits / Downtime)

| Impact   | Backend can't generate responses                            |
| -------- | ----------------------------------------------------------- |
| Response | **Use pre-cached demo responses**                           |
| Action   | Serve cached JSON for demo topics                           |
| Action   | Show "API unavailable" message for non-cached topics        |
| Action   | Record demo using only cached topics                        |

---

## Checkpoint Criteria

> **Do NOT proceed to the next day until these are met.** If a checkpoint is missed, invoke the relevant emergency protocol.

### ✅ End of Day 1 Checkpoint

- [ ] Frontend: Landing page renders at `localhost:3000` with styled search bar
- [ ] Frontend: Typing a topic and pressing Enter triggers loading state
- [ ] Backend: FastAPI server runs at `localhost:8000`
- [ ] Backend: `/api/health` returns `200 OK`
- [ ] Backend: `/api/extract` returns valid JSON for "Photosynthesis"
- [ ] Both: API response JSON structure matches TypeScript types

### ✅ End of Day 2 Checkpoint

- [ ] Frontend: Real concept graph renders with colored nodes and edges
- [ ] Frontend: Graph uses dagre layout (no overlapping nodes)
- [ ] Frontend: Full flow works: type topic → loading → graph
- [ ] Backend: `/api/explain` returns explanations for all 4 difficulty levels
- [ ] Backend: `/api/quiz` returns valid quiz questions
- [ ] Integration: Frontend successfully calls backend `/api/extract`

### ✅ End of Day 3 Checkpoint

- [ ] Frontend: Clicking a node opens detail panel with explanation
- [ ] Frontend: Difficulty toggle switches explanation content
- [ ] Frontend: Loading state shows animated progress messages
- [ ] Backend: All endpoints handle errors without crashing
- [ ] Backend: At least 3 demo topics are cached as JSON
- [ ] Integration: Full flow works with explanation and difficulty switching

### ✅ End of Day 4 Checkpoint

- [ ] Frontend: Graph entry animation works (staggered node appearance)
- [ ] Frontend: UI is polished — no visual bugs, consistent spacing
- [ ] Backend: Deployed to Railway with public URL
- [ ] Backend: All endpoints work via public URL
- [ ] Integration: Frontend (localhost) → Backend (Railway) works end-to-end
- [ ] CORS is configured correctly for both localhost and Vercel domains

### ✅ End of Day 5 Checkpoint

- [ ] Frontend deployed to Vercel
- [ ] End-to-end works on production URLs
- [ ] README.md is complete with screenshots
- [ ] Demo video recorded, edited, under 2 minutes
- [ ] All submission materials prepared
- [ ] **SUBMITTED** ✅

---

## Feature Cut Order (If Running Out of Time)

> Cut from the top. Items at the bottom are the product's core — never cut them.

| Priority | Feature                    | Time Saved | Impact of Cutting                         |
| -------- | -------------------------- | ---------- | ----------------------------------------- |
| Cut 1st  | 🔇 Voice narration          | 4–6 hours  | Low — nice-to-have, not core UX           |
| Cut 2nd  | ❓ Quiz mode                | 3–4 hours  | Medium — removes interactivity but graph stands alone |
| Cut 3rd  | ✨ Hero → graph transition  | 2 hours    | Low — can use simple fade instead         |
| Cut 4th  | 📋 Text paste mode          | 2 hours    | Low — topic input is sufficient           |
| Cut 5th  | 🎭 Staggered graph animation| 2 hours    | Low — graph can appear instantly          |
| —        | ——————————————             | ————       | ————————————————————————————              |
| **NEVER** | 🔍 Topic input              | —          | **THIS IS HOW USERS START**               |
| **NEVER** | 🕸️ Knowledge graph          | —          | **THIS IS THE PRODUCT**                   |
| **NEVER** | 📖 Node detail panel        | —          | **THIS IS THE VALUE**                     |
| **NEVER** | 🎚️ Difficulty toggle        | —          | **THIS IS THE DIFFERENTIATOR**            |

> **The absolute minimum viable product is:** Type a topic → see a graph → click a node → read an explanation → change difficulty level. Everything else is enhancement.

---

## Daily Schedule Template

```
09:00       Start working (both devs)
09:00-09:15 Quick standup (what's planned, any blockers)
09:15-12:00 Morning sprint (focused individual work)
12:00-12:30 Lunch break
12:30-13:00 Mid-day check-in (quick Slack/call if needed)
13:00-16:00 Afternoon sprint (focused individual work)
16:00-16:30 Daily sync (integration test, review, plan next day)
16:30-17:00 Buffer time (fix sync issues, commit code)
```

> **Communication:** Stay in a shared Slack/Discord channel all day. Post updates every 2 hours minimum. Blockers get raised immediately — not at end of day.

---

*Last updated: August 25, 2026*
