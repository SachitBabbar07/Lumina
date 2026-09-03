# LUMINA — Product Requirements Document (PRD)

---

## 1. Product Overview

| Field | Value |
|-------|-------|
| **Product** | LUMINA |
| **One-Line** | "Type any topic. Watch AI build your knowledge map." |
| **Problem** | Students read linearly but knowledge is networked. They memorize facts but never see how concepts connect. |
| **Solution** | AI extracts concepts from any topic and visualizes them as an interactive, explorable, animated knowledge graph with adaptive explanations. |
| **Target Users** | Students (high school + college), self-learners, teachers |
| **Platform** | Web application (desktop-first) |

---

## 2. User Stories

### US1: Enter a Topic
> As a **student**, I want to **type any topic into a search bar**, so that **I can quickly start exploring a subject I need to learn**.

### US2: See the Concept Graph
> As a **student**, I want to **see an animated visual map of key concepts and their connections**, so that **I can understand the structure of a topic at a glance**.

### US3: Explore a Concept
> As a **student**, I want to **click on any concept node and read an AI-generated explanation**, so that **I can understand each concept without switching to another tool**.

### US4: Change Difficulty Level
> As a **student**, I want to **toggle between ELI5, Beginner, Intermediate, and Advanced explanations**, so that **I can learn at exactly my level of understanding**.

### US5: Take a Quiz
> As a **student**, I want to **take a quiz that tests my understanding of how concepts relate**, so that **I can verify I actually learned the material, not just read it**.

### US6: Listen to an Explanation
> As a **student**, I want to **hear an AI voice read the explanation aloud**, so that **I can learn through listening while reviewing the graph visually**.

### US7: Start a New Topic
> As a **student**, I want to **clear the current graph and explore a different topic**, so that **I can study multiple subjects in one session**.

---

## 3. Feature Requirements & Acceptance Criteria

### F1: Topic Input — P0

**Description:** A search bar where users type a topic and submit it.

**Acceptance Criteria:**
- [ ] Search bar is visible and centered on the landing page
- [ ] User can type text and submit with Enter key
- [ ] Placeholder cycles through example topics (Photosynthesis, World War II, Machine Learning)
- [ ] Submitting a non-empty topic triggers the extraction process
- [ ] Submitting empty input does nothing (no API call)
- [ ] After submission, UI transitions to loading state

**Edge Cases:**
- Very long topic (>200 chars): truncate or show error
- Special characters in topic: should still work
- Rapid double-submit: debounce, only one API call

---

### F2: Concept Extraction — P0

**Description:** GPT-4 analyzes the submitted topic and returns 8-15 concepts with relationships.

**Acceptance Criteria:**
- [ ] Returns between 8 and 15 concept nodes
- [ ] Each node has: id, label, description (≤15 words), category
- [ ] Each edge has: id, source (valid node id), target (valid node id), relationship (2-4 words)
- [ ] The main topic is always the first node (category: "core")
- [ ] Every node connects to at least one other node
- [ ] Response is valid JSON matching the ConceptMap schema
- [ ] API responds within 30 seconds
- [ ] On failure, user sees an error toast with retry option

**Edge Cases:**
- Nonsense topic (e.g., "asdfghjkl"): GPT-4 should still attempt, may produce low-quality result
- Ambiguous topic (e.g., "Python"): should default to most common interpretation
- Very broad topic (e.g., "Science"): should pick the most important sub-concepts

---

### F3: Interactive Knowledge Graph — P0

**Description:** Visual node graph showing concepts as colored cards connected by labeled lines.

**Acceptance Criteria:**
- [ ] Graph renders using React Flow with custom ConceptNode components
- [ ] Nodes are positioned using dagre auto-layout (no overlapping)
- [ ] Nodes are color-coded by category (6 distinct colors)
- [ ] Edges display relationship labels
- [ ] User can pan (drag canvas), zoom (scroll), and drag individual nodes
- [ ] Minimap visible in bottom-left corner
- [ ] Zoom controls visible in bottom-right corner
- [ ] Graph fits to view on initial render

**Edge Cases:**
- Many nodes (15): layout should still be readable
- Few nodes (8): layout shouldn't look too sparse
- Long labels: text should truncate with ellipsis

---

### F4: Animated Graph Construction — P0 ⭐

**Description:** Nodes appear one by one with staggered animation. THE signature feature.

**Acceptance Criteria:**
- [ ] Nodes do NOT all appear at once
- [ ] Each node fades in with a scale-up animation (opacity 0→1, scale 0.8→1)
- [ ] Nodes appear with 150ms delay between each
- [ ] Edges appear only AFTER both their source and target nodes are visible
- [ ] The full animation completes in ~3-4 seconds for 10-12 nodes
- [ ] Animation plays every time a new topic is submitted

**Edge Cases:**
- User navigates away during animation: animation should stop cleanly
- User submits new topic during animation: reset and start new animation

---

### F5: Node Detail Panel — P0

**Description:** Click a node → side panel slides in from right with AI-generated explanation.

**Acceptance Criteria:**
- [ ] Clicking any node opens the detail panel
- [ ] Panel slides in from the right with smooth animation
- [ ] Panel shows: concept name, category badge, explanation, analogy (if available), example (if available), key terms
- [ ] Close button (X) dismisses the panel
- [ ] Clicking a different node updates the panel content
- [ ] Clicking the same node again closes the panel
- [ ] Loading skeleton shown while explanation is fetching

**Edge Cases:**
- API error during explanation fetch: show error state in panel with retry button
- Very long explanation: panel should scroll

---

### F6: Difficulty Toggle — P0

**Description:** Switch between 4 explanation levels. Content changes accordingly.

**Acceptance Criteria:**
- [ ] Toggle shows 4 options: ELI5, Beginner, Intermediate, Advanced
- [ ] Default level is "Beginner"
- [ ] Switching level fetches a new explanation for the currently selected concept
- [ ] Active level is visually distinct (indigo highlight)
- [ ] Previously fetched explanations are cached (switching back is instant)
- [ ] Loading state while new explanation fetches

**Edge Cases:**
- Rapid switching between levels: debounce or cancel previous request

---

### F7: Loading State — P0

**Description:** Beautiful loading animation shown during concept extraction (5-15 seconds).

**Acceptance Criteria:**
- [ ] Loading state appears immediately after topic submission
- [ ] Displays cycling progress messages with fade animation
- [ ] Messages: "Analyzing topic..." → "Extracting concepts..." → "Mapping relationships..." → "Building your knowledge map..."
- [ ] Each message displays for ~800ms
- [ ] Visual: pulsing ring or subtle animation in indigo
- [ ] Disappears when concept map data arrives

---

### F8: Dark UI Theme — P0

**Description:** The entire app follows the LUMINA dark design system.

**Acceptance Criteria:**
- [ ] Background is dark (#0A0E1A), not white or light gray
- [ ] All text passes WCAG AA contrast ratios on dark backgrounds
- [ ] Accent color is indigo-400 (#818CF8) used consistently
- [ ] Font is Geist, loaded via next/font
- [ ] Cards use tonal elevation (gray-900 on #0A0E1A background)
- [ ] No pure white (#FFFFFF) backgrounds anywhere
- [ ] Glass effect (backdrop-blur) ONLY on navbar and detail panel

---

### F9: Quiz Mode — P1

**Description:** AI generates multiple-choice questions testing concept relationships.

**Acceptance Criteria:**
- [ ] "Quiz Me" button visible in header during graph state
- [ ] Clicking opens a modal overlay
- [ ] Shows 3-5 multiple-choice questions, one at a time
- [ ] Each question has exactly 4 options
- [ ] Clicking an option reveals correct/incorrect state
- [ ] Correct: green border + checkmark
- [ ] Incorrect: red border + X mark
- [ ] Explanation shown after answering each question
- [ ] Score tracked and shown at the end
- [ ] Close button returns to graph view

---

### F10: Voice Narration — P1

**Description:** "Listen" button plays AI voice reading the current explanation.

**Acceptance Criteria:**
- [ ] "Listen" button visible in detail panel
- [ ] Clicking starts audio playback of the explanation text
- [ ] Button toggles to "Pause" during playback
- [ ] Audio plays naturally (ElevenLabs quality)
- [ ] If ElevenLabs is unavailable, button is hidden (not broken)

---

### F11: Hero → Graph Transition — P1

**Description:** Smooth animated transition from landing page to graph view.

**Acceptance Criteria:**
- [ ] Hero section fades out and slides up
- [ ] Header fades in at the top
- [ ] Transition feels like one continuous motion
- [ ] Search bar from hero "moves" to the header position (visual continuity)

---

### F12: Text Paste Mode — P2

**Description:** Paste a textbook paragraph instead of typing a topic.

**Acceptance Criteria:**
- [ ] Toggle between "Topic" and "Paste Text" input modes
- [ ] Text paste accepts up to 2000 characters
- [ ] Extraction works on raw text content

---

### F13: Explanation Caching — P2

**Description:** Cache explanations to avoid redundant API calls.

**Acceptance Criteria:**
- [ ] Switching back to a previously loaded difficulty level is instant (no API call)
- [ ] Cache persists during the session (until new topic is loaded)
- [ ] Cache is cleared when a new topic is submitted

---

### F14: Pre-cached Demo Topics — P2

**Description:** 3 pre-generated concept maps for reliable demos.

**Acceptance Criteria:**
- [ ] If topic matches a cached topic, response is instant (no API call)
- [ ] Cached topics: "Photosynthesis", "World War II", "Machine Learning"
- [ ] Cached responses are stored as JSON in the frontend

---

## 4. Non-Functional Requirements

| Category | Requirement |
|----------|------------|
| **Performance** | Graph renders within 2 seconds after data received |
| **API Latency** | Extraction: <15 seconds. Explanation: <8 seconds |
| **Browser Support** | Chrome, Firefox, Safari (latest versions) |
| **Responsive** | Desktop-first. Functional on tablet. Mobile: simplified |
| **Accessibility** | WCAG AA contrast ratios. Keyboard-navigable graph nodes |
| **Bundle Size** | Under 500KB initial JS bundle |
| **Uptime** | Not required (hackathon project, demo-only) |

---

## 5. Out of Scope

The following are explicitly NOT being built:
- ❌ User authentication / accounts
- ❌ Database / persistent storage
- ❌ Mobile native app
- ❌ Social sharing / collaboration
- ❌ Light/dark mode toggle (dark only)
- ❌ Custom ML model training
- ❌ Export / download / print maps
- ❌ Payment / subscription
- ❌ Multi-language support
- ❌ Admin dashboard
- ❌ Analytics / tracking

---

## 6. Success Metrics

### Submission Requirements
- [ ] Source code on GitHub with README
- [ ] Deployed and accessible via live URL
- [ ] 2-minute demo video submitted before deadline

### Quality Bar
- [ ] 3 different topics work without errors
- [ ] All P0 features functioning
- [ ] UI looks polished and professional (not a prototype)
- [ ] Demo video demonstrates all core features
- [ ] No crashes during demo

### Judging Criteria Alignment (25 points each)
| Criterion | How LUMINA Scores |
|-----------|------------------|
| **Educational Impact** | Concept mapping is research-backed. Adaptive difficulty adds genuine pedagogical value |
| **Creative Use of AI/ML** | Multi-step pipeline: extraction → structuring → explanation → voice. AI is the engine |
| **Technical Execution** | React Flow + Tailwind + animations = polished. Clean code, good architecture |
| **Pitch & Demo** | Animated graph construction is the strongest visual moment in a 2-min video |
