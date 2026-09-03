# LUMINA — Team Workflow

> **Team Size:** 2 (Frontend Dev + Backend Dev)
> **Timeline:** August 24–29, 2026 (5 working days)
> **Tools:** AI coding agents, Git, WhatsApp/Discord
> **Deadline:** August 29, 2026 EOD

---

## 1. Git Strategy

### Repository Structure

```
lumina/                    ← single monorepo
├── frontend/              ← Next.js 14 + TypeScript
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
├── backend/               ← FastAPI + Python
│   ├── app/
│   ├── requirements.txt
│   └── ...
├── docs/                  ← shared documentation
│   ├── API_CONTRACT.md
│   ├── TEAM_WORKFLOW.md
│   └── ...
├── .gitignore
└── README.md
```

### Branch Strategy

| Branch | Purpose | Who Merges |
|--------|---------|------------|
| `main` | Stable, deployable code | Either dev after testing |
| `feat/frontend-*` | Frontend feature branches | Frontend dev |
| `feat/backend-*` | Backend feature branches | Backend dev |
| `fix/frontend-*` | Frontend bug fixes | Frontend dev |
| `fix/backend-*` | Backend bug fixes | Backend dev |

**Rules:**
- `main` must always be in a working state.
- Never push directly to `main` — always merge from a feature branch.
- Merge to `main` only when the feature works locally and passes basic smoke tests.
- Pull from `main` before starting any new branch to avoid drift.
- Delete branches after merging.

### Branch Naming Examples

```
feat/frontend-knowledge-graph        # React Flow graph component
feat/frontend-search-bar             # Topic input + animations
feat/frontend-explanation-panel      # Side panel with AI explanation
feat/backend-concept-extraction      # GPT-4 concept extraction endpoint
feat/backend-quiz-generation         # Quiz generation endpoint
feat/backend-voice-narration         # ElevenLabs TTS endpoint
fix/frontend-graph-layout            # Fix node positioning bug
fix/backend-cors-config              # Fix CORS headers
```

### Commit Message Format

All commit messages must be prefixed with `[frontend]` or `[backend]` to make the shared log scannable.

```
[frontend] Add knowledge graph component with React Flow
[frontend] Implement dark theme with ambient glow effects
[backend] Add /api/extract-concepts endpoint with GPT-4
[backend] Configure CORS for localhost:3000
[frontend] Connect search bar to real API
[backend] Fix concept extraction prompt for better relationships
```

For docs or repo-level changes:

```
[docs] Update API contract with quiz endpoint
[repo] Add deployment scripts
```

### Daily Git Routine

```bash
# Morning — start of day
git checkout main
git pull origin main
git checkout -b feat/frontend-my-feature    # or feat/backend-my-feature

# During the day — commit often
git add .
git commit -m "[frontend] Implement feature X"

# End of day — merge if feature works
git checkout main
git pull origin main
git merge feat/frontend-my-feature
git push origin main
git branch -d feat/frontend-my-feature
```

---

## 2. Communication Plan

### Daily Standup (10 minutes, every morning)

**When:** 10:00 AM (or agreed time), every day Aug 24–29
**Format:** Voice call (WhatsApp/Discord) or in-person
**Duration:** 10 minutes max

Each person answers three questions:

1. **What I did yesterday** — completed features, PRs merged
2. **What I'll do today** — planned tasks for the day
3. **Blockers** — anything preventing progress

**Example:**

> **Frontend Dev:** "Yesterday I finished the search bar and graph layout. Today I'll connect the graph to the real API. No blockers — I'll use mock data until the endpoint is ready."
>
> **Backend Dev:** "Yesterday I finished concept extraction. Today I'll add the quiz endpoint. Blocker: I need to know the exact quiz response format — let's finalize it now."

### Async Communication

| Channel | Use For | Response Time |
|---------|---------|---------------|
| WhatsApp/Discord | Quick questions, status updates, screenshots | Within 30 min during work hours |
| Git commit messages | What changed and why | N/A (read at next sync) |
| `API_CONTRACT.md` | API shape discussions | Update together, notify partner |

**Async message etiquette:**
- Prefix messages: `[Q]` for questions, `[FYI]` for info, `[BLOCKER]` for urgent
- Share screenshots of UI progress — it keeps both sides motivated
- Share Postman/curl output for API responses — helps frontend dev plan

### Sync Points

| Time | Activity |
|------|----------|
| Morning | 10-min standup call |
| End of day | Both pull `main`, run full app together, note issues |
| Ad-hoc | Whenever integration is attempted for the first time |

### Emergency Protocol

If you are **blocked for more than 30 minutes**:

1. **Message your partner** with `[BLOCKER]` prefix immediately
2. **Switch to mock data** and continue building your side
3. **Document the assumption** you're making (e.g., "assuming the API returns `{ concepts: [...] }`")
4. **Revisit during next sync** to align on the real implementation

> **Golden rule:** Never sit idle waiting. Mock it and move on.

---

## 3. Parallel Work Strategy

### The Core Principle

Both developers can work **completely independently** from Day 1 by using mock data on the frontend and API-only testing on the backend. Integration happens gradually starting Day 2.

### Frontend: Start with Mock Data

The frontend developer creates a mock data file on Day 1 that mirrors the exact API contract. All UI components are built against this mock data first.

**File:** `frontend/src/lib/mock-data.ts`

```typescript
// frontend/src/lib/mock-data.ts
// Mock data matching API_CONTRACT.md response shapes
// Replace with real API calls during integration

export const MOCK_CONCEPT_MAP = {
  topic: "Machine Learning",
  concepts: [
    {
      id: "ml-001",
      name: "Machine Learning",
      description: "A subset of AI that enables systems to learn from data",
      importance: "high" as const,
      x: 400,
      y: 100,
    },
    {
      id: "ml-002",
      name: "Supervised Learning",
      description: "Learning from labeled training data",
      importance: "high" as const,
      x: 200,
      y: 250,
    },
    {
      id: "ml-003",
      name: "Unsupervised Learning",
      description: "Finding patterns in unlabeled data",
      importance: "high" as const,
      x: 600,
      y: 250,
    },
    {
      id: "ml-004",
      name: "Neural Networks",
      description: "Computing systems inspired by biological neural networks",
      importance: "medium" as const,
      x: 100,
      y: 400,
    },
    {
      id: "ml-005",
      name: "Decision Trees",
      description: "Tree-like model of decisions and consequences",
      importance: "medium" as const,
      x: 300,
      y: 400,
    },
    {
      id: "ml-006",
      name: "Clustering",
      description: "Grouping similar data points together",
      importance: "medium" as const,
      x: 500,
      y: 400,
    },
    {
      id: "ml-007",
      name: "Dimensionality Reduction",
      description: "Reducing the number of input variables",
      importance: "low" as const,
      x: 700,
      y: 400,
    },
  ],
  relationships: [
    { source: "ml-001", target: "ml-002", label: "includes" },
    { source: "ml-001", target: "ml-003", label: "includes" },
    { source: "ml-002", target: "ml-004", label: "uses" },
    { source: "ml-002", target: "ml-005", label: "uses" },
    { source: "ml-003", target: "ml-006", label: "uses" },
    { source: "ml-003", target: "ml-007", label: "uses" },
  ],
};

export const MOCK_EXPLANATION = {
  concept_id: "ml-002",
  concept_name: "Supervised Learning",
  explanation:
    "Supervised learning is like learning with a teacher. You give the algorithm examples where you already know the right answer (labeled data), and it learns the patterns to predict answers for new examples. Think of it like studying flashcards — you see the question and the answer together, and eventually you can answer new questions on your own.",
  key_points: [
    "Requires labeled training data",
    "Goal is to learn a mapping from inputs to outputs",
    "Common algorithms: Linear Regression, Random Forest, SVM",
    "Used for classification and regression tasks",
  ],
  related_concepts: ["ml-004", "ml-005"],
};

export const MOCK_QUIZ = {
  concept_id: "ml-002",
  concept_name: "Supervised Learning",
  questions: [
    {
      id: "q1",
      question: "What type of data does supervised learning require?",
      options: [
        "Unlabeled data",
        "Labeled data",
        "Random data",
        "No data",
      ],
      correct_answer: 1,
      explanation:
        "Supervised learning requires labeled data — examples where the correct output is known, so the algorithm can learn the mapping from input to output.",
    },
    {
      id: "q2",
      question:
        "Which of the following is a supervised learning algorithm?",
      options: [
        "K-Means Clustering",
        "PCA",
        "Decision Trees",
        "DBSCAN",
      ],
      correct_answer: 2,
      explanation:
        "Decision Trees are a supervised learning algorithm used for classification and regression. K-Means, PCA, and DBSCAN are unsupervised.",
    },
    {
      id: "q3",
      question: "What is the goal of supervised learning?",
      options: [
        "Find hidden patterns in data",
        "Reduce data dimensions",
        "Learn a mapping from inputs to outputs",
        "Generate new data samples",
      ],
      correct_answer: 2,
      explanation:
        "The primary goal of supervised learning is to learn a function that maps input features to known output labels.",
    },
  ],
};
```

**How to use mock data in components:**

```typescript
// During development (Day 1)
import { MOCK_CONCEPT_MAP } from "@/lib/mock-data";
const data = MOCK_CONCEPT_MAP;

// After integration (Day 2+)
const data = await fetch(`${API_URL}/api/extract-concepts`, {
  method: "POST",
  body: JSON.stringify({ topic }),
}).then((res) => res.json());
```

### Backend: Start with API-Only Testing

The backend developer builds and tests endpoints independently using Postman, curl, or the FastAPI auto-generated docs at `/docs`.

```bash
# Test concept extraction
curl -X POST http://localhost:8000/api/extract-concepts \
  -H "Content-Type: application/json" \
  -d '{"topic": "Machine Learning"}'

# Test explanation
curl http://localhost:8000/api/explain/ml-002

# Test quiz
curl http://localhost:8000/api/quiz/ml-002
```

### Integration Timeline

```
Day 1  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       Frontend: Build UI with mock data
       Backend:  Build APIs, test with curl/Postman
       Both:     Agree on API contract (finalize API_CONTRACT.md)

Day 2  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       FIRST INTEGRATION — frontend calls real backend
       Fix CORS, data shape mismatches, error handling
       
Day 3  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       Feature complete — all endpoints connected
       Start polish: animations, loading states, error states
       
Day 4  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       Polish & fix bugs
       Test all flows end-to-end together
       Prepare deployment configs

Day 5  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       Deploy frontend (Vercel) + backend (Railway)
       Final testing on production URLs
       Record demo video together
```

---

## 4. Daily Sync Agenda

### Day 1 (Aug 24) — Foundation

**Morning Standup Focus:**
- [ ] Finalize `API_CONTRACT.md` together — agree on every endpoint, request, and response shape
- [ ] Agree on naming conventions (camelCase in JSON? snake_case?)
- [ ] Set up Git repo, both clone, both push a test commit

**Frontend Tasks:**
- [ ] Scaffold Next.js project with TypeScript, Tailwind, shadcn/ui
- [ ] Create mock data file (`mock-data.ts`)
- [ ] Build search/topic input with animations
- [ ] Build knowledge graph component with React Flow (using mock data)
- [ ] Set up dark theme (background `#0A0E1A`, accent `#818CF8`)

**Backend Tasks:**
- [ ] Scaffold FastAPI project with proper folder structure
- [ ] Set up OpenAI GPT-4 integration
- [ ] Build `POST /api/extract-concepts` endpoint
- [ ] Build `GET /api/explain/{concept_id}` endpoint
- [ ] Configure CORS for `http://localhost:3000`

**End-of-Day Sync:**
- [ ] Both pull `main` — does the repo look right?
- [ ] Frontend: show UI screenshot with mock data
- [ ] Backend: show curl output for working endpoints
- [ ] Identify any API contract changes needed

---

### Day 2 (Aug 25) — First Integration

**Morning Standup Focus:**
- [ ] Review Day 1 progress — what's merged to `main`?
- [ ] Plan first integration: frontend will call real backend today
- [ ] Any API contract changes? Update `API_CONTRACT.md` now

**Frontend Tasks:**
- [ ] Replace mock data calls with real API calls (keep mock as fallback)
- [ ] Build explanation panel (sidebar/modal when clicking a concept node)
- [ ] Add loading states (skeleton screens, spinners)
- [ ] Handle API errors gracefully (show toast notifications)

**Backend Tasks:**
- [ ] Build `GET /api/quiz/{concept_id}` endpoint
- [ ] Refine GPT-4 prompts for better concept extraction (more relevant, fewer hallucinations)
- [ ] Add basic error handling (400 for bad input, 500 for API failures)
- [ ] Test all endpoints with real OpenAI calls

**End-of-Day Sync:**
- [ ] **Critical:** Run full flow together — type topic → see graph → click node → see explanation
- [ ] Document any data shape mismatches found during integration
- [ ] Update `API_CONTRACT.md` if anything changed
- [ ] List bugs found, prioritize for Day 3

---

### Day 3 (Aug 26) — Feature Completeness

**Morning Standup Focus:**
- [ ] Review integration bugs from Day 2 — which are fixed?
- [ ] Check feature list: what's done, what's missing, what's cut?
- [ ] Make P1/P2 cut decisions if behind schedule

**Frontend Tasks:**
- [ ] Integrate quiz UI (multiple choice, scoring, visual feedback)
- [ ] Add Framer Motion animations (node appearance, panel transitions, glow effects)
- [ ] Build responsive layout (works on laptop screens at minimum)
- [ ] Integrate voice narration playback (if backend endpoint is ready)

**Backend Tasks:**
- [ ] Build `POST /api/voice/{concept_id}` endpoint (ElevenLabs TTS)
- [ ] Optimize response times (caching, async processing)
- [ ] Add input validation and rate limiting
- [ ] Stress-test endpoints with multiple concurrent requests

**End-of-Day Sync:**
- [ ] **Feature completeness check:** Run every feature end-to-end
- [ ] Working: ✅ or ❌ for each feature (graph, explanation, quiz, voice)
- [ ] Make final cut decisions: what ships, what doesn't
- [ ] Start thinking about deployment — any env vars needed?

---

### Day 4 (Aug 27) — Polish & Pre-Deploy

**Morning Standup Focus:**
- [ ] Final feature status — what's in, what's cut
- [ ] Agree on exact UI polish items (animations, colors, spacing)
- [ ] Review deployment checklist together

**Frontend Tasks:**
- [ ] Polish all animations and transitions
- [ ] Fix any remaining responsive layout issues
- [ ] Add empty states, error boundaries, and edge case handling
- [ ] Set up Vercel project, configure environment variables
- [ ] Test production build locally (`npm run build && npm start`)

**Backend Tasks:**
- [ ] Final prompt tuning for GPT-4 (quality of concept maps and explanations)
- [ ] Set up Railway project, configure environment variables
- [ ] Add health check endpoint (`GET /api/health`)
- [ ] Test with production-like config (environment variables, not local `.env`)

**End-of-Day Sync:**
- [ ] **Full end-to-end test on `main`** — both watch the same screen
- [ ] Test with 5 different topics to check for edge cases
- [ ] Note any last-minute bugs — only fix P0 (crashes/broken features)
- [ ] Confirm deployment plan for tomorrow: who does what, in what order

---

### Day 5 (Aug 28–29) — Deploy & Record

**Morning Standup Focus:**
- [ ] Final bug status — any P0s remaining?
- [ ] Confirm deployment order: backend first, then frontend
- [ ] Plan video recording: script, who records, who narrates

**Deployment Tasks (see Section 7 for details):**
- [ ] Backend dev deploys to Railway → share production URL
- [ ] Frontend dev updates `NEXT_PUBLIC_API_URL` → deploys to Vercel
- [ ] Both test production URLs together
- [ ] Fix any production-only issues (CORS, env vars, cold starts)

**Video Recording (see Section 8 for details):**
- [ ] Agree on demo script and talking points
- [ ] Record 2–3 minute demo video
- [ ] Review video together, re-record if needed

---

## 5. Conflict Resolution

### API Contract Disagreements

The **`API_CONTRACT.md` file is the single source of truth** for all API shapes.

**Resolution process:**
1. Either dev proposes a change by messaging `[API CHANGE]` with the proposed update
2. Both discuss briefly (< 5 min) — voice call preferred
3. One dev updates `API_CONTRACT.md`, commits with `[docs] Update API contract — <reason>`
4. Both acknowledge the change before continuing work

**Rule:** If you disagree and can't resolve in 5 minutes, go with whichever option is simpler to implement. Speed matters more than elegance in a 5-day project.

### If Backend Is Behind Schedule

| Situation | Action |
|-----------|--------|
| API not ready for integration | Frontend uses mock data for all demos |
| API works but response is slow | Frontend adds loading skeletons, shows mock data while loading |
| One endpoint missing | Frontend hides that feature section, shows everything else |
| Backend dev is stuck | Frontend dev helps debug or simplifies the API requirement |

### If Frontend Is Behind Schedule

| Situation | Action |
|-----------|--------|
| Graph component isn't polished | Use simpler node layout, skip complex animations |
| Quiz UI not ready | Cut quiz feature, focus on graph + explanation |
| Animations not working | Ship without animations — functionality first |
| Frontend dev is stuck | Backend dev helps with React components or simplifies data shape |

### If Both Are Behind Schedule

**Cut features in this priority order (cut from bottom first):**

| Priority | Feature | Cut? |
|----------|---------|------|
| P0 — Must Ship | Topic input → AI concept graph appears | ❌ Never cut |
| P0 — Must Ship | Click node → see explanation | ❌ Never cut |
| P1 — Should Ship | Graph animations (node appearance, glow) | Cut animations, keep static |
| P1 — Should Ship | Quiz on concept | ⚠️ Cut if behind |
| P2 — Nice to Have | Voice narration (ElevenLabs) | ✂️ Cut first |
| P2 — Nice to Have | Advanced graph interactions (zoom, pan, filter) | ✂️ Cut first |

**Emergency fallback (worst case):**
Ship a version that does: type topic → see graph → click node → read explanation. That's LUMINA's core value proposition, and it's impressive enough on its own.

---

## 6. Integration Testing Checklist

### Day 2 End-of-Day Sync Tests

Run these tests together with both devs watching:

**Test 1: Basic Flow (MUST PASS)**
```
1. Open frontend at localhost:3000
2. Type "Machine Learning" in the search bar
3. Click submit / press Enter
4. ✅ Loading state appears
5. ✅ Knowledge graph renders with 5+ concept nodes
6. ✅ Edges connect related concepts
7. ✅ Nodes are readable (text visible on dark background)
```

**Test 2: Concept Explanation**
```
1. Click on any concept node in the graph
2. ✅ Explanation panel/modal opens
3. ✅ Shows concept name, description, key points
4. ✅ Loading state appears while fetching
5. ✅ Can close the panel and click another node
```

**Test 3: Error Handling**
```
1. Stop the backend server
2. Type a topic and submit
3. ✅ Frontend shows a user-friendly error message (not a blank screen or console error)
4. Restart backend
5. Submit again
6. ✅ Works normally
```

**Test 4: CORS**
```
1. Open browser DevTools → Network tab
2. Submit a topic
3. ✅ No CORS errors in console
4. ✅ API requests show 200 status
```

### Day 3 End-of-Day Sync Tests

All Day 2 tests, plus:

**Test 5: Quiz Flow**
```
1. Click a concept node → open explanation
2. Click "Take Quiz" (or however it's triggered)
3. ✅ Quiz loads with 3+ multiple-choice questions
4. Select answers
5. ✅ Correct/incorrect feedback shown
6. ✅ Score displayed at end
```

**Test 6: Voice Narration (if implemented)**
```
1. Click a concept node → open explanation
2. Click "Listen" / play button
3. ✅ Audio plays with AI-generated narration
4. ✅ Can pause/stop audio
5. ✅ No audio errors in console
```

**Test 7: Multiple Topics**
```
Test with at least 5 different topics:
1. "Machine Learning"        ✅ / ❌
2. "Photosynthesis"          ✅ / ❌
3. "World War II"            ✅ / ❌
4. "Blockchain"              ✅ / ❌
5. "Human Digestive System"  ✅ / ❌
```

**Test 8: Edge Cases**
```
1. Submit an empty topic         → ✅ Validation error shown
2. Submit a single word "cat"    → ✅ Graph renders (even if small)
3. Submit a very long topic      → ✅ Handled gracefully (truncated or error)
4. Submit gibberish "asdfqwer"   → ✅ API returns reasonable response or error
5. Double-click submit rapidly   → ✅ No duplicate requests / race conditions
```

### Day 4 End-of-Day Sync Tests (Pre-Deploy)

All previous tests, plus:

**Test 9: Production Build**
```
Frontend:
1. Run `npm run build` — ✅ No build errors
2. Run `npm start` — ✅ App works on production build
3. ✅ All features work same as dev mode

Backend:
1. Run with production config — ✅ No import errors
2. ✅ All endpoints respond correctly
3. ✅ Health check endpoint returns 200
```

**Test 10: Performance**
```
1. Submit a topic
2. ✅ Response arrives within 15 seconds (GPT-4 can be slow)
3. ✅ UI remains responsive during loading (not frozen)
4. ✅ No memory leaks on repeated topic submissions
```

### Day 5 Post-Deploy Tests

**Test 11: Production Smoke Test**
```
1. Open production frontend URL (Vercel)
2. ✅ Page loads, dark theme renders correctly
3. Submit "Machine Learning"
4. ✅ Graph appears (backend is responding from Railway)
5. Click a node
6. ✅ Explanation loads
7. ✅ Quiz works (if shipped)
8. ✅ Voice works (if shipped)
```

**Test 12: Cold Start**
```
1. Wait 5 minutes (let Railway container sleep)
2. Submit a topic
3. ✅ Response arrives (may be slower on first request — that's OK)
4. Submit a second topic immediately
5. ✅ Faster response (container is now warm)
```

---

## 7. Deployment Coordination

### Deployment Order

> **Always deploy backend FIRST, then frontend.**
> The frontend needs the backend URL as an environment variable at build time.

### Step-by-Step Deployment

#### Step 1: Backend Dev Deploys to Railway

```
1. Create Railway project → "New Project" → "Deploy from GitHub repo"
2. Set root directory to: /backend
3. Set build command: pip install -r requirements.txt
4. Set start command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
5. Add environment variables:
   ┌─────────────────────────┬──────────────────────────────────────────┐
   │ Variable                │ Value                                    │
   ├─────────────────────────┼──────────────────────────────────────────┤
   │ OPENAI_API_KEY          │ sk-xxxxxxxxxxxxxxxxxxxxx                 │
   │ ELEVENLABS_API_KEY      │ xxxxxxxxxxxxxxxxxxxxx                    │
   │ ALLOWED_ORIGINS         │ https://lumina-xxx.vercel.app            │
   │ ENVIRONMENT             │ production                               │
   └─────────────────────────┴──────────────────────────────────────────┘
6. Deploy and wait for green health check
7. Copy the Railway URL (e.g., https://lumina-backend-xxx.up.railway.app)
8. Test: curl https://lumina-backend-xxx.up.railway.app/api/health
9. ✅ Share the URL with frontend dev
```

#### Step 2: Frontend Dev Deploys to Vercel

```
1. Create Vercel project → "Import Git Repository"
2. Set root directory to: /frontend
3. Framework preset: Next.js
4. Add environment variables:
   ┌────────────────────────────────┬──────────────────────────────────────────────────┐
   │ Variable                       │ Value                                            │
   ├────────────────────────────────┼──────────────────────────────────────────────────┤
   │ NEXT_PUBLIC_API_URL            │ https://lumina-backend-xxx.up.railway.app         │
   └────────────────────────────────┴──────────────────────────────────────────────────┘
5. Deploy
6. Wait for Vercel to finish building
7. Open the Vercel URL and test
8. ✅ Share the final production URL
```

#### Step 3: Update Backend CORS

```
1. Backend dev updates ALLOWED_ORIGINS on Railway to include the exact Vercel URL
2. Redeploy backend (Railway auto-deploys on env var change)
3. Test again from the Vercel URL — CORS should work now
```

#### Step 4: Both Test Production Together

```
1. Open the Vercel URL on both machines
2. Run through Test 11 and Test 12 from the Integration Testing Checklist
3. Fix any production-only issues
4. ✅ Confirm: "Production is working"
```

### Rollback Plan

| Issue | Action |
|-------|--------|
| Backend deploy fails | Railway has instant rollback — click "Rollback" to previous deploy |
| Frontend deploy fails | Vercel has instant rollback — click "..." → "Rollback" on dashboard |
| Backend works but frontend doesn't connect | Check `NEXT_PUBLIC_API_URL` env var, check CORS `ALLOWED_ORIGINS` |
| Everything broken | Both revert to last known good commit on `main`, redeploy |

### Environment Variables Summary

| Variable | Where | Set By | Value |
|----------|-------|--------|-------|
| `OPENAI_API_KEY` | Railway | Backend dev | OpenAI API key |
| `ELEVENLABS_API_KEY` | Railway | Backend dev | ElevenLabs API key |
| `ALLOWED_ORIGINS` | Railway | Backend dev | Vercel production URL |
| `ENVIRONMENT` | Railway | Backend dev | `production` |
| `NEXT_PUBLIC_API_URL` | Vercel | Frontend dev | Railway production URL |

---

## 8. Video Recording Plan

### Overview

| Item | Detail |
|------|--------|
| **Length** | 2–3 minutes |
| **Format** | Screen recording with voiceover |
| **Resolution** | 1920×1080 (1080p) |
| **Tool** | OBS Studio (free) or built-in screen recorder |
| **Who records** | Frontend dev (they have the UI on screen) |
| **Who narrates** | Either dev — whoever is more comfortable speaking |

### Demo Script

```
[0:00 - 0:15]  INTRO
  Narration: "This is LUMINA — an AI-powered tool that transforms any 
  topic into an interactive visual knowledge graph."
  Screen: Show the landing page with the search bar.

[0:15 - 0:40]  TOPIC INPUT
  Narration: "Let's explore Machine Learning."
  Action: Type "Machine Learning" into the search bar.
  Narration: "LUMINA uses GPT-4 to extract key concepts and their 
  relationships."
  Screen: Show loading animation, then graph appearing.

[0:40 - 1:15]  KNOWLEDGE GRAPH
  Narration: "Here's the knowledge graph. Each node is a concept, and 
  the edges show how they relate."
  Action: Pan around the graph, hover over nodes.
  Narration: "You can see concepts like Supervised Learning, Neural 
  Networks, and Clustering — all connected."

[1:15 - 1:45]  CONCEPT EXPLANATION
  Action: Click on "Supervised Learning" node.
  Narration: "Click any concept to get an AI-generated explanation 
  tailored for learning."
  Screen: Show explanation panel with description and key points.

[1:45 - 2:15]  QUIZ (if shipped)
  Action: Click "Take Quiz" button.
  Narration: "Test your understanding with auto-generated quizzes."
  Action: Answer 1-2 questions, show correct/incorrect feedback.

[2:15 - 2:30]  VOICE (if shipped)
  Action: Click play button on explanation.
  Narration: "You can also listen to explanations with AI-generated 
  voice narration."

[2:30 - 2:45]  SECOND TOPIC (optional)
  Action: Go back, type "Photosynthesis", show a different graph.
  Narration: "It works for any topic — from science to history."

[2:45 - 3:00]  CLOSING
  Narration: "LUMINA — making learning visual, interactive, and 
  powered by AI."
  Screen: Show the graph with a nice ambient glow animation.
```

### Recording Checklist

**Before recording:**
- [ ] Close all unnecessary browser tabs and apps
- [ ] Turn off desktop notifications (Focus mode)
- [ ] Set browser zoom to 100%
- [ ] Use a clean browser profile (no bookmarks bar, no extensions visible)
- [ ] Test the full demo flow once before recording
- [ ] Make sure the backend is warm (submit a topic first so there's no cold start delay)
- [ ] Check microphone quality — do a 10-second test recording

**During recording:**
- [ ] Speak clearly and at a moderate pace
- [ ] Pause briefly after each action to let the UI update
- [ ] Move the mouse smoothly (don't jerk it around)
- [ ] If something goes wrong, stop and re-record (don't try to recover)

**After recording:**
- [ ] Watch the full video together
- [ ] Check: audio is clear, screen is crisp, flow makes sense
- [ ] Trim any dead air or mistakes
- [ ] Export as MP4, 1080p

### Backup Plan

| Problem | Backup |
|---------|--------|
| Production is down during recording | Record using localhost (both servers running locally) |
| Voice narration is broken | Skip voice section, demo just graph + explanation + quiz |
| Quiz is broken | Skip quiz section, focus on graph + explanation |
| Audio quality is bad | Record screen only, add narration later using a text-to-speech tool or re-record voiceover separately |
| Recording software crashes | Use browser-based recorder: [vento.so](https://vento.so) or [screenapp.io](https://screenapp.io) |

---

## Quick Reference: Who Does What

| Responsibility | Frontend Dev | Backend Dev |
|----------------|:----:|:----:|
| Next.js project setup | ✅ | |
| FastAPI project setup | | ✅ |
| Mock data file | ✅ | |
| API contract authoring | 🤝 | 🤝 |
| React Flow graph | ✅ | |
| GPT-4 prompt engineering | | ✅ |
| Framer Motion animations | ✅ | |
| ElevenLabs integration | | ✅ |
| CORS configuration | | ✅ |
| Vercel deployment | ✅ | |
| Railway deployment | | ✅ |
| Screen recording | ✅ | |
| Narration | 🤝 | 🤝 |
| Integration testing | 🤝 | 🤝 |

---

*This workflow is a living document. Update it if processes change during the sprint.*
