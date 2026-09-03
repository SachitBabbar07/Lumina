# 🌟 LUMINA — AI Visual Concept Mapper

> **Type any topic. Watch AI build your knowledge map.**

LUMINA is an AI-powered educational tool that transforms any topic into an interactive, animated visual knowledge graph. Students can explore concepts at their own level — from "Explain Like I'm 5" to advanced — take AI-generated quizzes, and listen to voice narration.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Concept Extraction** | GPT-4 analyzes any topic and extracts 8-15 key concepts with their relationships |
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
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, React Flow, Framer Motion |
| **Backend** | Python FastAPI, OpenAI GPT-4 |
| **Voice** | ElevenLabs API |
| **Deployment** | Vercel (frontend) + Railway (backend) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- OpenAI API key ([get one here](https://platform.openai.com/api-keys))
- ElevenLabs API key (optional, for voice narration)

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
cp .env.example .env
# Add your API keys to .env
uvicorn app.main:app --reload
```

API docs at [http://localhost:8000/docs](http://localhost:8000/docs)

### Environment Variables

| Variable | Required | Where | Description |
|----------|:--------:|-------|-------------|
| `NEXT_PUBLIC_API_URL` | ✅ | Frontend `.env.local` | Backend API URL |
| `OPENAI_API_KEY` | ✅ | Backend `.env` | OpenAI API key for GPT-4 |
| `ELEVENLABS_API_KEY` | ❌ | Backend `.env` | ElevenLabs key for voice |
| `FRONTEND_URL` | ✅ | Backend `.env` | Frontend URL for CORS |

---

## 📁 Project Structure

```
lumina/
├── frontend/                # Next.js 14 Application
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
│   │   └── prompts/         # GPT-4 prompt templates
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
3. GPT-4 extracts 8-15 key concepts and their relationships
          ↓
4. Dagre algorithm calculates optimal graph layout
          ↓
5. React Flow renders interactive, animated knowledge graph
          ↓
6. User clicks nodes → GPT-4 generates adaptive explanations
          ↓
7. User takes AI-generated quizzes to test understanding
```

---

## 🏗️ Architecture

```
┌─────────────┐     HTTP/JSON      ┌─────────────┐     API Calls     ┌──────────────┐
│             │  ──────────────►   │             │  ──────────────►  │              │
│   Next.js   │                    │   FastAPI   │                   │   OpenAI     │
│  (Vercel)   │  ◄──────────────   │  (Railway)  │  ◄──────────────  │   GPT-4      │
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
