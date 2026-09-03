# LUMINA — Frontend Specification

> **This document is the instruction manual for the frontend AI coding agent.** Every component, hook, state, and file is specified here. An AI agent should be able to build the entire frontend from this document alone.

---

## 1. Project Setup

### Create Project
```bash
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --use-npm
cd frontend
```

### Install Dependencies
```bash
npm install @xyflow/react dagre @types/dagre framer-motion lucide-react
npx shadcn@latest init    # Style: New York, Zinc, CSS vars: yes
npx shadcn@latest add button input tabs dialog sheet badge tooltip
npm install sonner
```

### Directory Structure
```
frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # shadcn/ui (auto-generated)
│   │   ├── Header.tsx
│   │   ├── HeroSection.tsx
│   │   ├── TopicInput.tsx
│   │   ├── ConceptGraph.tsx
│   │   ├── ConceptNode.tsx
│   │   ├── NodeDetailPanel.tsx
│   │   ├── DifficultyToggle.tsx
│   │   ├── QuizMode.tsx
│   │   ├── QuizQuestion.tsx
│   │   ├── VoiceButton.tsx
│   │   └── LoadingState.tsx
│   ├── hooks/
│   │   ├── useConceptMap.ts
│   │   └── useAnimatedGraph.ts
│   ├── lib/
│   │   ├── api.ts
│   │   ├── graph-layout.ts
│   │   ├── mock-data.ts
│   │   └── utils.ts
│   └── types/
│       └── index.ts
├── package.json
├── tailwind.config.ts
└── next.config.js
```

---

## 2. TypeScript Types (`src/types/index.ts`)

```typescript
// ===== Node Categories =====
export type CategoryType = "core" | "process" | "component" | "event" | "person" | "definition";

export const CATEGORY_COLORS: Record<CategoryType, { border: string; bg: string; text: string; label: string }> = {
  core:       { border: "#818CF8", bg: "rgba(129,140,248,0.1)", text: "#818CF8", label: "Core Concept" },
  process:    { border: "#34D399", bg: "rgba(52,211,153,0.1)",  text: "#34D399", label: "Process" },
  component:  { border: "#60A5FA", bg: "rgba(96,165,250,0.1)",  text: "#60A5FA", label: "Component" },
  event:      { border: "#FB923C", bg: "rgba(251,146,60,0.1)",  text: "#FB923C", label: "Event" },
  person:     { border: "#F472B6", bg: "rgba(244,114,182,0.1)", text: "#F472B6", label: "Person" },
  definition: { border: "#A78BFA", bg: "rgba(167,139,250,0.1)", text: "#A78BFA", label: "Definition" },
};

// ===== API Data Models =====
export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  category: CategoryType;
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

export interface ExplanationRequest {
  concept: string;
  topic_context: string;
  level: DifficultyLevel;
}

export interface ExplanationResponse {
  explanation: string;
  analogy: string | null;
  example: string | null;
  key_terms: string[];
}

export interface QuizRequest {
  topic: string;
  concepts: string[];
  num_questions: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

// ===== App State =====
export type AppState = "hero" | "loading" | "graph" | "quiz";
export type DifficultyLevel = "eli5" | "beginner" | "intermediate" | "advanced";

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  eli5: "ELI5",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
```

---

## 3. API Client (`src/lib/api.ts`)

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function extractConcepts(topic: string): Promise<ConceptMap> {
  const res = await fetch(`${API_URL}/api/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
  if (!res.ok) throw new Error(`Extraction failed: ${res.status}`);
  return res.json();
}

export async function explainConcept(req: ExplanationRequest): Promise<ExplanationResponse> {
  const res = await fetch(`${API_URL}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Explanation failed: ${res.status}`);
  return res.json();
}

export async function generateQuiz(req: QuizRequest): Promise<QuizResponse> {
  const res = await fetch(`${API_URL}/api/quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Quiz generation failed: ${res.status}`);
  return res.json();
}

export async function narrateText(text: string): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/narrate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Narration failed: ${res.status}`);
  return res.blob();
}
```

---

## 4. Graph Layout (`src/lib/graph-layout.ts`)

```typescript
import dagre from "dagre";
import { ConceptMap } from "@/types";
import { Node, Edge } from "@xyflow/react";

const NODE_WIDTH = 200;
const NODE_HEIGHT = 80;

export function getLayoutedElements(conceptMap: ConceptMap) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", nodesep: 80, ranksep: 100, marginx: 40, marginy: 40 });

  // Add nodes
  conceptMap.nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  // Add edges
  conceptMap.edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  // Convert to React Flow nodes
  const nodes: Node[] = conceptMap.nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      id: node.id,
      type: "concept",
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
      data: node,
    };
  });

  // Convert to React Flow edges
  const edges: Edge[] = conceptMap.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.relationship,
    type: "default",
    style: { stroke: "#4B5563" },
    labelStyle: { fill: "#9CA3AF", fontSize: 11 },
    labelBgStyle: { fill: "#0A0E1A", fillOpacity: 0.8 },
  }));

  return { nodes, edges };
}
```

---

## 5. Hooks

### `useConceptMap` (`src/hooks/useConceptMap.ts`)

**State:**
| State Variable | Type | Default | Purpose |
|---------------|------|---------|---------|
| `appState` | `AppState` | `"hero"` | Current app state |
| `topic` | `string` | `""` | Current topic |
| `conceptMap` | `ConceptMap \| null` | `null` | Extracted concept data |
| `selectedNode` | `ConceptNode \| null` | `null` | Currently clicked node |
| `difficulty` | `DifficultyLevel` | `"beginner"` | Current explanation level |
| `explanation` | `ExplanationResponse \| null` | `null` | Current explanation |
| `quiz` | `QuizResponse \| null` | `null` | Quiz data |
| `isExplaining` | `boolean` | `false` | Loading explanation |
| `error` | `string \| null` | `null` | Error message |

**Actions:**

| Action | What It Does |
|--------|-------------|
| `submitTopic(topic)` | Sets appState→"loading", calls `extractConcepts`, on success sets appState→"graph" and stores conceptMap |
| `selectNode(node)` | Sets selectedNode, calls `explainConcept` with current difficulty, stores explanation |
| `changeDifficulty(level)` | Sets difficulty, if selectedNode exists calls `explainConcept` with new level (check cache first) |
| `startQuiz()` | Sets appState→"quiz", calls `generateQuiz` with topic + all concept labels |
| `closeQuiz()` | Sets appState→"graph" |
| `resetToHero()` | Resets everything, sets appState→"hero" |
| `closePanel()` | Sets selectedNode→null, explanation→null |

**Explanation Cache:**
```typescript
const explanationCache = useRef<Record<string, Record<DifficultyLevel, ExplanationResponse>>>({});
// Cache key: concept label + difficulty level
// Check cache before calling API
```

### `useAnimatedGraph` (`src/hooks/useAnimatedGraph.ts`)

**Input:** `allNodes: Node[]`, `allEdges: Edge[]`
**Output:** `{ visibleNodes: Node[], visibleEdges: Edge[] }`

**Logic:**
```typescript
function useAnimatedGraph(allNodes: Node[], allEdges: Edge[]) {
  const [visibleNodes, setVisibleNodes] = useState<Node[]>([]);
  const visibleNodeIds = new Set(visibleNodes.map(n => n.id));

  useEffect(() => {
    if (allNodes.length === 0) { setVisibleNodes([]); return; }
    setVisibleNodes([]); // Reset on new data
    allNodes.forEach((node, index) => {
      setTimeout(() => {
        setVisibleNodes(prev => [...prev, node]);
      }, index * 150); // 150ms stagger
    });
  }, [allNodes]);

  // Only show edges where BOTH source and target are visible
  const visibleEdges = allEdges.filter(
    edge => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)
  );

  return { visibleNodes, visibleEdges };
}
```

---

## 6. Component Specifications

### `layout.tsx` — Root Layout

- Import Geist font via `next/font/google`
- Set `<html className="dark">` 
- Body: `bg-[#0A0E1A] text-gray-50 antialiased`
- Metadata: title "LUMINA", description "AI Visual Concept Mapper"

---

### `page.tsx` — Main Page

- Uses `useConceptMap` hook for all state
- Renders conditionally based on `appState`:
  - `"hero"` → `<HeroSection />`
  - `"loading"` → `<LoadingState />`
  - `"graph"` → `<Header />` + `<ConceptGraph />` + (if selectedNode) `<NodeDetailPanel />`
  - `"quiz"` → `<Header />` + `<ConceptGraph />` + `<QuizMode />`
- Uses `AnimatePresence` from Framer Motion for transitions between states

---

### `Header.tsx` — Navigation Bar

**Props:** `{ topic, onNewMap, onQuizMe }`

| Property | Value |
|----------|-------|
| Position | Fixed, top: 0, full width, z-50 |
| Height | 56px (h-14) |
| Background | `bg-gray-900/80 backdrop-blur-xl` |
| Border | `border-b border-gray-800` |
| Content Left | "LUMINA" logo text — Geist Semibold, 18px, indigo-400 |
| Content Center | Topic text (what's currently being explored) — gray-400, text-sm |
| Content Right | "Quiz Me" button (secondary), "New Map" button (ghost) |

---

### `HeroSection.tsx` — Landing Page

**Props:** `{ onSubmit(topic: string) }`

| Property | Value |
|----------|-------|
| Layout | Flex column, centered vertically and horizontally, min-h-screen |
| Background | Dark canvas + aurora gradient (defined in globals.css) |
| Title | "LUMINA" — Geist Bold, 48px (text-5xl), gray-50, letter-spacing -0.02em |
| Tagline | "Type any topic. Watch AI build your knowledge map." — text-lg, gray-400, mt-4 |
| Search | `<TopicInput size="large" />` below tagline, mt-8 |
| Animation | Fade in on mount: `initial={{ opacity: 0, y: 20 }}` → `animate={{ opacity: 1, y: 0 }}`, duration 0.6s |

---

### `TopicInput.tsx` — Search Bar

**Props:** `{ size: "large" | "compact", onSubmit(topic: string) }`

| Property | Large | Compact |
|----------|-------|---------|
| Height | 48px (h-12) | 36px (h-9) |
| Width | max-w-xl (576px) | max-w-sm (384px) |
| Radius | rounded-xl | rounded-lg |
| Background | bg-gray-900 | bg-gray-800 |
| Border | border-gray-700, focus: border-indigo-500 | Same |
| Icon | Search icon (lucide), left side, gray-500 | Same |
| Placeholder | Animated cycling: "Explore: Photosynthesis..." → "Explore: World War II..." → "Explore: Machine Learning..." | Static: "Search a topic..." |
| Submit | Enter key | Enter key |

**Animated placeholder:** Use `useState` + `useEffect` with `setInterval` to cycle through example topics every 3 seconds. Fade text transition.

---

### `ConceptGraph.tsx` — Graph Canvas

**Props:** `{ nodes, edges, onNodeClick(node) }`

| Property | Value |
|----------|-------|
| Library | `@xyflow/react` — `ReactFlow` component |
| Background | `#0A0E1A` |
| Node types | `{ concept: ConceptNode }` |
| Features | Pan, zoom, drag nodes, minimap, controls |
| MiniMap | Bottom-left, dark theme |
| Controls | Bottom-right, dark theme |
| Fit view | `fitView` on initial render |
| Uses | `useAnimatedGraph` hook for staggered node entry |

---

### `ConceptNode.tsx` — Custom Graph Node

**Props:** `{ data: ConceptNode }` (via React Flow node data)

| Property | Value |
|----------|-------|
| Width | 200px |
| Background | bg-gray-900 |
| Border | 1px solid, category color at 40% opacity |
| Left accent | 4px left border, full category color |
| Radius | rounded-xl |
| Label | Geist Semibold, 13px, white |
| Description | Geist Regular, 11px, gray-400, truncated to 1 line |
| Category icon | Small icon top-left (Brain for core, Workflow for process, Box for component, Calendar for event, User for person, BookOpen for definition) |
| Hover | border brightens to full category color, `scale(1.03)`, subtle glow shadow |
| Animation entry | Framer Motion: `initial={{ opacity: 0, scale: 0.8 }}` → `animate={{ opacity: 1, scale: 1 }}`, 400ms ease-out |

---

### `NodeDetailPanel.tsx` — Explanation Panel

**Props:** `{ node, explanation, difficulty, onChangeDifficulty, onClose, isLoading }`

| Property | Value |
|----------|-------|
| Position | Fixed right, 400px wide, full height below header (top: 56px) |
| Background | `bg-gray-900/90 backdrop-blur-xl` — glass effect |
| Border | `border-l border-gray-800` |
| Shadow | `0 0 40px rgba(99,102,241,0.08), 0 8px 32px rgba(0,0,0,0.4)` |
| Animation | Framer Motion: `x: 400 → 0`, spring (stiffness: 300, damping: 30) |
| Exit | `x: 0 → 400`, 200ms ease-in |
| Close button | X icon, top-right, ghost button |

**Content (top to bottom):**
1. **Concept name** — Geist Semibold, 20px, white
2. **Category badge** — rounded-full, category bg at 20%, category text color, text-xs
3. **DifficultyToggle** — below badge, mt-4
4. **Explanation** — Geist Regular, 16px, gray-200, 1.6 line height, mt-4
5. **Analogy box** (if present) — bordered box, bg-gray-800/50, rounded-lg, p-4, with 💡 icon, text-gray-300
6. **Example** (if present) — same style as analogy but with 📌 icon
7. **Key terms** — row of badges, bg-gray-800, text-gray-300, rounded-full, text-xs, mt-4
8. **VoiceButton** — bottom of panel
9. **Loading state** — skeleton lines while explanation loads

---

### `DifficultyToggle.tsx` — Segmented Control

**Props:** `{ current: DifficultyLevel, onChange(level) }`

| Property | Value |
|----------|-------|
| Layout | Flex row, bg-gray-800, rounded-lg, p-1 |
| Options | ELI5 · Beginner · Intermediate · Advanced |
| Inactive | text-gray-400, bg-transparent, px-3 py-1.5 |
| Active | text-indigo-400, bg-indigo-500/20, rounded-md |
| Transition | 200ms background slide (Framer Motion `layout`) |
| Font | text-sm, font-medium |

---

### `QuizMode.tsx` — Quiz Overlay

**Props:** `{ quiz, onClose }`

| Property | Value |
|----------|-------|
| Backdrop | fixed inset-0, bg-black/60, z-50 |
| Card | centered, bg-gray-900, rounded-2xl, max-w-xl, p-8 |
| Header | "Quiz Mode" title, close X button |
| Shows | One `<QuizQuestion />` at a time, Next button after answering |
| Score | Tracked internally, shown at end (e.g., "3/4 correct") |
| Animation | Backdrop fade in, card scale + fade in |

---

### `QuizQuestion.tsx` — Single Question

**Props:** `{ question: QuizQuestion, onAnswer(correct: boolean) }`

| Property | Value |
|----------|-------|
| Question text | Geist Semibold, 18px, white |
| Options | 4 cards, bg-gray-800, rounded-lg, p-4, cursor-pointer |
| Option hover | border-gray-600 |
| Selected | border-indigo-500 |
| Correct | border-emerald-500, bg-emerald-900/20, check icon |
| Incorrect | border-red-500, bg-red-900/20, X icon |
| Explanation | Appears below after answering, text-gray-300, mt-4 |
| Disabled after answer | All options become non-clickable |

---

### `VoiceButton.tsx` — Narration Button

**Props:** `{ text: string }`

| Property | Value |
|----------|-------|
| Button | Secondary style, Volume2 icon (lucide), "Listen" text |
| Playing state | Icon changes to Pause, text changes to "Pause" |
| Calls | `/api/narrate`, creates audio blob URL, plays with `Audio` API |
| Error | Toast notification if narration fails |

---

### `LoadingState.tsx` — Progress Animation

**Props:** `{ }`

| Property | Value |
|----------|-------|
| Layout | Centered on screen, flex column items-center |
| Animation | Pulsing ring in indigo (CSS @keyframes or Framer Motion) |
| Messages | Cycle through: "Analyzing topic..." → "Extracting concepts..." → "Mapping relationships..." → "Building your knowledge map..." |
| Message animation | Fade in/out, 800ms per message |
| Font | Geist Medium, 16px, gray-300 |

---

## 7. `globals.css` — Key Custom Styles

```css
/* Aurora gradient background for hero */
.aurora-bg {
  background: radial-gradient(
    ellipse at 20% 50%,
    rgba(99, 102, 241, 0.15) 0%,
    rgba(139, 92, 246, 0.08) 30%,
    rgba(6, 182, 212, 0.05) 60%,
    transparent 80%
  );
}

/* Dark scrollbar */
::-webkit-scrollbar { width: 8px; }
::-webkit-scrollbar-track { background: #0A0E1A; }
::-webkit-scrollbar-thumb { background: #374151; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #4B5563; }

/* React Flow dark theme overrides */
.react-flow__background { background-color: #0A0E1A !important; }
.react-flow__minimap { background-color: #111827 !important; border-radius: 8px; }
.react-flow__controls { background: #111827; border: 1px solid #1F2937; border-radius: 8px; }
.react-flow__controls button { background: #111827; color: #9CA3AF; border-bottom: 1px solid #1F2937; }
.react-flow__controls button:hover { background: #1F2937; }
```

---

## 8. Mock Data (`src/lib/mock-data.ts`)

```typescript
import { ConceptMap, ExplanationResponse, QuizResponse } from "@/types";

export const MOCK_CONCEPT_MAP: ConceptMap = {
  topic: "Photosynthesis",
  summary: "Photosynthesis is the process by which green plants convert light energy into chemical energy, producing glucose and oxygen from carbon dioxide and water.",
  nodes: [
    { id: "node-1", label: "Photosynthesis", description: "Process converting light energy to chemical energy", category: "core" },
    { id: "node-2", label: "Sunlight", description: "Primary energy source driving the process", category: "component" },
    { id: "node-3", label: "Chlorophyll", description: "Green pigment that absorbs light energy", category: "component" },
    { id: "node-4", label: "Carbon Dioxide", description: "Gas absorbed from the atmosphere", category: "component" },
    { id: "node-5", label: "Water", description: "Absorbed by roots from the soil", category: "component" },
    { id: "node-6", label: "Light Reactions", description: "First stage occurring in thylakoid membranes", category: "process" },
    { id: "node-7", label: "Calvin Cycle", description: "Second stage occurring in the stroma", category: "process" },
    { id: "node-8", label: "Glucose", description: "Sugar produced as the main energy output", category: "component" },
    { id: "node-9", label: "Oxygen", description: "Released as a byproduct into the atmosphere", category: "component" },
    { id: "node-10", label: "Chloroplast", description: "Organelle where photosynthesis takes place", category: "component" },
  ],
  edges: [
    { id: "e-1", source: "node-2", target: "node-3", relationship: "absorbed by" },
    { id: "e-2", source: "node-3", target: "node-6", relationship: "powers" },
    { id: "e-3", source: "node-5", target: "node-6", relationship: "split during" },
    { id: "e-4", source: "node-6", target: "node-9", relationship: "releases" },
    { id: "e-5", source: "node-6", target: "node-7", relationship: "provides ATP to" },
    { id: "e-6", source: "node-4", target: "node-7", relationship: "fixed during" },
    { id: "e-7", source: "node-7", target: "node-8", relationship: "produces" },
    { id: "e-8", source: "node-10", target: "node-1", relationship: "hosts" },
    { id: "e-9", source: "node-3", target: "node-10", relationship: "found in" },
    { id: "e-10", source: "node-1", target: "node-6", relationship: "begins with" },
    { id: "e-11", source: "node-1", target: "node-7", relationship: "continues with" },
    { id: "e-12", source: "node-8", target: "node-1", relationship: "is output of" },
  ],
};

export const MOCK_EXPLANATION: ExplanationResponse = {
  explanation: "Chlorophyll is like green paint inside leaves. It's what makes leaves green! Its special job is to catch sunlight, kind of like how a solar panel catches sun to make electricity.",
  analogy: "Think of chlorophyll like a tiny solar panel inside every leaf.",
  example: "Next time you see a green leaf, you're seeing millions of chlorophyll molecules catching sunlight!",
  key_terms: ["pigment", "light absorption", "leaf cells"],
};

export const MOCK_QUIZ: QuizResponse = {
  questions: [
    {
      id: "q1",
      question: "What is the primary role of chlorophyll in photosynthesis?",
      options: [
        "To absorb water from the soil",
        "To absorb light energy from the sun",
        "To release oxygen into the air",
        "To transport glucose to other parts",
      ],
      correct_index: 1,
      explanation: "Chlorophyll absorbs light energy, primarily from red and blue wavelengths, which drives the photosynthesis reactions.",
    },
    {
      id: "q2",
      question: "What are the TWO main stages of photosynthesis?",
      options: [
        "Krebs cycle and glycolysis",
        "Light reactions and Calvin cycle",
        "Transpiration and respiration",
        "Osmosis and diffusion",
      ],
      correct_index: 1,
      explanation: "Photosynthesis occurs in two stages: light reactions (in thylakoids) and the Calvin cycle (in stroma).",
    },
    {
      id: "q3",
      question: "Which gas is released as a byproduct of photosynthesis?",
      options: ["Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen"],
      correct_index: 2,
      explanation: "Oxygen is released when water molecules are split during the light reactions.",
    },
    {
      id: "q4",
      question: "Where does photosynthesis take place inside a plant cell?",
      options: ["Mitochondria", "Nucleus", "Chloroplast", "Cell membrane"],
      correct_index: 2,
      explanation: "Chloroplasts contain chlorophyll and are the organelles where both light reactions and the Calvin cycle occur.",
    },
  ],
};
```

---

## 9. Environment Variables

Create `.env.local` in frontend root:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For production (Vercel):
```
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```
