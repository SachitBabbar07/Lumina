# 🌟 LUMINA — AI Visual Concept Mapper

> **Type any topic. Watch AI build your knowledge map.**

LUMINA is an AI-powered educational tool that transforms any topic into an interactive, animated visual knowledge graph. Students can explore concepts at their own level — from "Explain Like I'm 5" to advanced — take AI-generated quizzes, and listen to voice narration.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Concept Extraction** | Groq extracts concepts and relationships when configured; local development can use a sample map |
| 🗺️ **Interactive Knowledge Graph** | Visual, color-coded, explorable concept map with pan, zoom, and drag |
| ⭐ **Animated Graph Construction** | Watch concepts appear one by one and connections draw in real-time |
| 📊 **Adaptive Explanations** | 4 difficulty levels: ELI5, Beginner, Intermediate, Advanced |
| 📝 **AI Quiz Generation** | Multiple-choice questions that test understanding of concept relationships |
| 🔊 **Voice Narration** | Natural AI voice reads explanations aloud |

---

## 🎬 Demo

> [📹 Watch the 2-minute demo video](#) *(link to be added)*

<!-- Add screenshots here -->
<!-- ![Lumina Graph View](./screenshots/graph.png) -->
<!-- ![Lumina Detail Panel](./screenshots/detail.png) -->

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, React Flow, Framer Motion |
| **Backend** | Python FastAPI, Groq |
| **Voice** | ElevenLabs API |
| **Deployment** | Vercel (frontend) + Railway (backend) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9 or later ([Next.js 16 requirements](https://nextjs.org/docs/app/guides/upgrading/version-16))
- Python 3.10 or later
- No API key is required to try the sample concept map locally.

### Start the backend

From the repository root:

```sh
cd backend
python -m venv .venv
```

Activate the environment with `source .venv/bin/activate` on macOS or Linux, or `.\.venv\Scripts\Activate.ps1` in Windows PowerShell. Then run:

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Leave `backend/.env` absent and `GROQ_API_KEY` unset for the sample map. The example env file includes a placeholder key, so skip copying it for this check.

### Start the frontend

In a second terminal, from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No frontend env file is needed when the API is running on port 8000.

### Quick check without an API key

1. Open [the health endpoint](http://localhost:8000/health) and check that `status` is `ok`.
2. In [the API docs](http://localhost:8000/docs), try `POST /api/extract` with `{"topic":"Quantum Computing"}`. Expect a sample concept map with nodes and edges, not a live model response.

### Optional configuration

| Variable | Where | When to set it |
|----------|-------|----------------|
| `GROQ_API_KEY` | Backend `.env` | For live concept generation with Groq. |
| `NEXT_PUBLIC_API_URL` | Frontend `.env.local` | When the API is not at `http://localhost:8000`. |
| `FRONTEND_URL` | Backend `.env` | To allow requests from a different frontend origin. |

---

## 📁 Project Structure

```
lumina/
├── frontend/                # Next.js 16 Application
│   ├── src/
│   │   ├── app/             # Pages and layout
│   │   ├── components/      # React components
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities, API client
│   │   └── types/           # TypeScript interfaces
│   └── package.json
│
├── backend/                 # FastAPI Application
│   ├── app/
│   │   ├── main.py          # App entry point
│   │   ├── routers/         # API endpoints
│   │   ├── services/        # Business logic
│   │   └── prompts/         # Prompt templates
│   └── requirements.txt
│
├── docs/                    # Project documentation
│   ├── BLUEPRINT.md         # Master project blueprint
│   ├── API_CONTRACT.md      # API specifications
│   ├── FRONTEND_SPEC.md     # Frontend component specs
│   ├── BACKEND_SPEC.md      # Backend service specs
│   └── ...                  # Additional docs
│
└── README.md                # This file
```

---

## 🔧 How It Works

```
1. User types a topic (e.g., "Photosynthesis")
          ↓
2. Frontend sends topic to backend API
          ↓
3. The backend requests a concept map from Groq or returns a local sample
          ↓
4. Dagre algorithm calculates optimal graph layout
          ↓
5. React Flow renders interactive, animated knowledge graph
          ↓
6. User clicks nodes to explore explanations
          ↓
7. User takes AI-generated quizzes to test understanding
```

---

## 🏗️ Architecture

```
┌─────────────┐     HTTP/JSON      ┌─────────────┐     API Calls     ┌──────────────┐
│             │  ──────────────►   │             │  ──────────────►  │              │
│   Next.js   │                    │   FastAPI   │                   │     Groq     │
│  (Vercel)   │  ◄──────────────   │  (Railway)  │  ◄──────────────  │   LLM API    │
│             │    ConceptMap      │             │    JSON Response  │              │
└─────────────┘                    └─────────────┘                   └──────────────┘
                                         │
                                         │ API Calls
                                         ▼
                                   ┌──────────────┐
                                   │  ElevenLabs  │
                                   │  (Voice TTS) │
                                   └──────────────┘
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Blueprint](./docs/BLUEPRINT.md) | Master project document |
| [API Contract](./docs/API_CONTRACT.md) | Full API specifications |
| [Frontend Spec](./docs/FRONTEND_SPEC.md) | Component specifications |
| [Backend Spec](./docs/BACKEND_SPEC.md) | Service specifications |
| [Design System](./docs/DESIGN_SYSTEM.md) | Visual design language |
| [PRD](./docs/PRD.md) | Product requirements |

---

## 👥 Team

| Name | Role |
|------|------|
| *[Your Name]* | Frontend Developer |
| *[Friend's Name]* | Backend Developer |

---

## 🏆 Built For

**[Hackathon Name]** — August 2026

*Building the future of education, one knowledge map at a time.*

---

## 📄 License

MIT License — feel free to learn from and build upon this project.
