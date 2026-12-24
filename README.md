# 🌟 LUMINA — AI Visual Concept Mapper

> **Explore complex topics through visual knowledge maps.**

LUMINA is an educational concept-mapping prototype designed to turn topics into interactive knowledge graphs, with tiered explanations, quizzes, and narration.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Concept Extraction** | The backend requests concept maps from Groq when configured; the studio currently uses sample data |
| 🗺️ **Interactive Knowledge Graph** | Visual, color-coded, explorable concept map with pan, zoom, and drag |
| ⭐ **Animated Graph Construction** | Watch concepts appear one by one and connections draw in real-time |
| 📊 **Adaptive Explanations** | 4 difficulty levels in the studio using sample explanations |
| 📝 **Quiz Mode** | Sample multiple-choice questions; live generation is planned |
| 🔊 **Voice Narration** | Browser speech synthesis reads explanations aloud where supported |

---

## 🎬 Demo

The current studio uses bundled sample data (Photosynthesis). Try this topic to explore the graph, difficulty selector, and quiz. The studio is not connected to live generation yet.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, React Flow, Framer Motion |
| **Backend** | Python FastAPI, Groq |
| **Voice** | Browser Speech Synthesis; ElevenLabs integration planned |
| **Target deployment** | Vercel (frontend) + Railway (backend) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9 or later ([Next.js 16 requirements](https://nextjs.org/docs/app/guides/upgrading/version-16))
- Python 3.10 or later
- No API key is required to try the frontend demo or the backend fallback. The frontend can run independently in demo mode.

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

In a terminal (separate from the backend if it is running), from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and select **Photosynthesis** to explore the sample graph. The studio currently sets `USE_MOCK = true` in `frontend/src/app/app/page.tsx`, so even with a running backend or another entered topic, it displays bundled content. No frontend env file is needed for this demo.

### Quick backend check without an API key

1. Open [the health endpoint](http://localhost:8000/health) and check that `status` is `ok`.
2. In [the API docs](http://localhost:8000/docs), try `POST /api/extract` with `{"topic":"Quantum Computing"}`. Expect a deterministic development map with nodes and edges, not a live model response.

### Backend implementation status

- Implemented health and extraction endpoints: `GET /health`, `GET /api/health`, and `POST /api/extract`.
- Concept extraction calls Groq when `GROQ_API_KEY` is configured and returns a deterministic fallback if the key is absent or extraction fails after retries.
- `/api/explain`, `/api/quiz`, and `/api/narrate` are specified in the API contract and frontend client, but are not registered in the current FastAPI app.

### Optional configuration

| Variable | Where | When to set it |
|----------|-------|----------------|
| `GROQ_API_KEY` | Backend `.env` | For live concept generation through the backend extraction endpoint. Does not disable studio mock mode. |
| `NEXT_PUBLIC_API_URL` | Frontend `.env.local` | When testing frontend integration with an API at a different base URL. |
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

## 🔧 Intended End-to-End Flow

This is the target frontend/backend integration; the current studio uses bundled mock data.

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

## 🏗️ Target Architecture

The diagram describes the planned integration, including the future ElevenLabs backend endpoint.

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
| [API Contract](./docs/API_CONTRACT.md) | Planned API specifications; see implementation status above |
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
