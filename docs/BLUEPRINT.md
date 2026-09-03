# 🌟 LUMINA — MASTER BLUEPRINT

> **Single Source of Truth.** Every other document in this project is derived from this blueprint.

**Last Updated:** August 25, 2026
**Deadline:** August 29, 2026 (11:59 PM)
**Days Remaining:** 4

---

## 1. PROJECT IDENTITY

| Field | Value |
|-------|-------|
| **Name** | LUMINA |
| **Tagline** | "Type any topic. Watch AI build your knowledge map." |
| **Type** | AI-powered educational web application |
| **Purpose** | Transform any topic into an interactive, animated visual knowledge graph with adaptive explanations |
| **Hackathon** | September AI Challenge (Education + AI/ML) |
| **Target Users** | Students (high school, college), self-learners, teachers |

---

## 2. TEAM & RESPONSIBILITIES

| Person | Role | Scope | Tools |
|--------|------|-------|-------|
| **You** | Frontend Developer | Next.js app, UI/UX, React Flow graph, animations, deployment (Vercel) | Cursor / v0 / AI coding agents |
| **Friend** | Backend Developer | FastAPI server, GPT-4 integration, API endpoints, deployment (Railway/Render) | OX Alpha |

### Handoff Contract
- **Interface:** REST API (JSON over HTTPS)
- **Contract Document:** `docs/API_CONTRACT.md`
- **Backend Base URL (dev):** `http://localhost:8000`
- **Backend Base URL (prod):** TBD after deployment
- **Frontend env variable:** `NEXT_PUBLIC_API_URL`

---

## 3. TECH STACK

### Frontend

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 14.x |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| Components | shadcn/ui | Latest |
| Graph | @xyflow/react (React Flow) | 12.x |
| Layout | dagre | 0.8.x |
| Animation | framer-motion (motion/react) | 11.x |
| Icons | lucide-react | Latest |
| Font | Geist (via next/font) | Latest |
| Deployment | Vercel | — |

### Backend

| Layer | Technology |
|-------|-----------|
| Framework | FastAPI (Python) |
| AI | OpenAI GPT-4 (JSON mode) |
| Voice | ElevenLabs API (optional) |
| Validation | Pydantic v2 |
| Deployment | Railway or Render |

---

## 4. FEATURE SPECIFICATIONS

### Priority Levels

| Priority | Meaning | Rule |
|----------|---------|------|
| **P0** | Cannot submit without this | Build first |
| **P1** | Makes us competitive | Build after P0 |
| **P2** | Cherry on top | Only if time |
| **P3** | Do NOT build | Waste of time |

### P0 — MUST HAVE

| ID | Feature | Frontend | Backend | Description |
|:--:|---------|:--------:|:-------:|-------------|
| F1 | Topic Input | ✅ | — | Search bar where user types a topic |
| F2 | Concept Extraction | Loading UI | ✅ | GPT-4 extracts 8-15 concepts + relationships |
| F3 | Interactive Graph | ✅ | — | React Flow canvas with custom nodes, dagre layout |
| F4 | Animated Graph ⭐ | ✅ | — | Staggered node entry, edge draw animation |
| F5 | Node Detail Panel | ✅ | ✅ | Click node → slide-in panel with AI explanation |
| F6 | Difficulty Toggle | ✅ | ✅ | ELI5 / Beginner / Intermediate / Advanced |
| F7 | Loading State | ✅ | — | Animated progress messages during extraction |
| F8 | Dark UI Theme | ✅ | — | Full design system implementation |

### P1 — SHOULD HAVE

| ID | Feature | Frontend | Backend |
|:--:|---------|:--------:|:-------:|
| F9 | Quiz Mode | ✅ | ✅ |
| F10 | Voice Narration | ✅ | ✅ |
| F11 | Hero → Graph Transition | ✅ | — |

### P2 — NICE TO HAVE

| ID | Feature |
|:--:|---------|
| F12 | Text Paste Mode |
| F13 | Explanation Caching |
| F14 | Pre-cached Demo Topics |

### P3 — DO NOT BUILD
❌ Auth ❌ Database ❌ Mobile ❌ Social sharing ❌ Light mode ❌ Custom ML ❌ Export ❌ Payments

---

## 5. DATA MODELS

```typescript
interface ConceptNode {
  id: string;
  label: string;
  description: string;
  category: "core" | "process" | "component" | "event" | "person" | "definition";
}

interface ConceptEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
}

interface ConceptMap {
  topic: string;
  summary: string;
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}

interface ExplanationRequest {
  concept: string;
  topic_context: string;
  level: "eli5" | "beginner" | "intermediate" | "advanced";
}

interface ExplanationResponse {
  explanation: string;
  analogy: string | null;
  example: string | null;
  key_terms: string[];
}

interface QuizRequest {
  topic: string;
  concepts: string[];
  num_questions: number;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

interface QuizResponse {
  questions: QuizQuestion[];
}
```

---

## 6. API CONTRACT (Summary)

| Endpoint | Method | Request | Response | Priority |
|----------|--------|---------|----------|----------|
| `/api/health` | GET | — | `{ status: "ok" }` | P0 |
| `/api/extract` | POST | `{ topic }` | `ConceptMap` | P0 |
| `/api/explain` | POST | `ExplanationRequest` | `ExplanationResponse` | P0 |
| `/api/quiz` | POST | `QuizRequest` | `QuizResponse` | P1 |
| `/api/narrate` | POST | `{ text }` | Audio stream (MP3) | P2 |

Full specs: `docs/API_CONTRACT.md`

---

## 7. FRONTEND ARCHITECTURE

### State Machine
```
              submit topic
  [HERO] ──────────────────► [LOADING]
    ▲                            │
    │ "New Map"                  │ data received
    │                            ▼
    └──────────────────────── [GRAPH] ◄──── close quiz
                                 │
                                 │ "Quiz Me"
                                 ▼
                              [QUIZ]
```

### Component Tree
```
page.tsx
├── <Header />                — GRAPH + QUIZ states
├── <HeroSection />           — HERO state
│   └── <TopicInput />
├── <LoadingState />          — LOADING state
├── <ConceptGraph />          — GRAPH + QUIZ states
│   └── <ConceptNode />       — custom React Flow node
├── <NodeDetailPanel />       — when node selected
│   ├── <DifficultyToggle />
│   └── <VoiceButton />
└── <QuizMode />              — QUIZ state
    └── <QuizQuestion />
```

---

## 8. DESIGN SYSTEM (Summary)

| Property | Value |
|----------|-------|
| **Style** | Dark ambient minimalism + aurora accent + restrained glass |
| **Background** | `#0A0E1A` |
| **Surface** | `#111827` (gray-900) |
| **Text** | `#F9FAFB` (primary), `#9CA3AF` (secondary) |
| **Accent** | `#818CF8` (indigo-400) |
| **Font** | Geist |
| **Node Colors** | core=indigo, process=emerald, component=blue, event=orange, person=pink, definition=violet |

Full specs: `docs/DESIGN_SYSTEM.md`

---

## 9. TIMELINE

| Day | Date | Focus | Milestone |
|:---:|------|-------|-----------|
| 1 | Aug 25 | Foundation | API works + Frontend scaffolded |
| 2 | Aug 26 | Core | End-to-end: topic → graph |
| 3 | Aug 27 | Features | Node click → explanations + difficulty |
| 4 | Aug 28 | Polish | Animations + quiz + UI polish |
| 5 | Aug 29 | Ship | Deploy + video + submit |

---

## 10. SUCCESS CRITERIA

### Must Pass
- [ ] Type topic → see graph (8-15 nodes)
- [ ] Nodes color-coded by category
- [ ] Click node → see explanation
- [ ] Difficulty toggle works (4 levels)
- [ ] No crashes for 3 different topics
- [ ] Demo video ≤ 2 minutes
- [ ] GitHub repo with README
- [ ] Deployed live URL

### Should Pass
- [ ] Animated graph construction
- [ ] Quiz mode works
- [ ] Voice narration works
- [ ] UI looks polished and professional

---

## 11. RISKS & MITIGATIONS

| Risk | Mitigation |
|------|------------|
| GPT-4 returns invalid JSON | JSON mode + validation + retry |
| API too slow for demo | Pre-cache 3 topics as static JSON |
| Graph layout looks messy | Test dagre config with 5+ topics |
| Backend not ready in time | Create mock API returning hardcoded JSON |
| Video over 2 minutes | Script to 1:50, practice 3+ times |

---

## DOCUMENT INDEX (11 Documents)

| # | Document | Location | Purpose | Audience |
|:-:|----------|----------|---------|----------|
| 0 | **BLUEPRINT** | `docs/BLUEPRINT.md` | This file — single source of truth | Everyone |
| 1 | **README** | `README.md` | Project overview for GitHub + judges | Judges |
| 2 | **PRD** | `docs/PRD.md` | Product requirements, user stories, acceptance criteria | Both devs |
| 3 | **API_CONTRACT** | `docs/API_CONTRACT.md` | Exact endpoint specs, request/response schemas, error codes | Both devs |
| 4 | **SYSTEM_DESIGN** | `docs/SYSTEM_DESIGN.md` | Architecture diagrams, data flow, deployment topology | Both devs |
| 5 | **FRONTEND_SPEC** | `docs/FRONTEND_SPEC.md` | Components, hooks, state management, pages, file structure | Frontend |
| 6 | **BACKEND_SPEC** | `docs/BACKEND_SPEC.md` | Services, GPT-4 prompts, error handling, validation | Backend |
| 7 | **DESIGN_SYSTEM** | `docs/DESIGN_SYSTEM.md` | Colors, typography, components, animations, AI design prompt | Frontend |
| 8 | **DEMO_SCRIPT** | `docs/DEMO_SCRIPT.md` | Video script, recording plan, talking points | Both devs |
| 9 | **DEV_ROADMAP** | `docs/DEV_ROADMAP.md` | Hour-by-hour roadmap, milestones, checkpoints | Both devs |
| 10 | **TEAM_WORKFLOW** | `docs/TEAM_WORKFLOW.md` | 2-person collaboration, git strategy, sync points | Both devs |
| 11 | **AGENTS_GUIDE** | `docs/AGENTS_GUIDE.md` | AI coding agent instructions, prompts, rules, dos/don'ts | Both devs |
