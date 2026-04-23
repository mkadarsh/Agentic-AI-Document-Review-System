# 🤖 Agentic AI Document Review System

A production-ready full-stack AI-powered web application where users enter rough notes, bullet points, meeting transcripts, or raw ideas, and the system automatically converts them into polished professional business documents using a multi-agent AI workflow.

**Team:** Adarsh M K, Bhawna, ANISH KUMAR, Aniruddh Pandey

---

## ✨ Features

- **JWT Authentication** – Register, login, and protected routes
- **AI Agent Workflow** – Writer Agent + Critic Agent (LangGraph)
  - Writer generates professional document from raw notes
  - Critic evaluates quality (score 1–10)
  - Auto-revision loop up to 3 times until score ≥ 8
- **Document Types** – PRD, Business Proposal, SOP, Memo, Compliance Report, Marketing Plan, Project Plan
- **Document History** – View, search, and delete all past documents
- **Admin Panel** – Platform-wide usage statistics
- **Dark Mode** – Toggle between light and dark themes
- **Responsive Design** – Works on mobile and desktop

---

## 🏗️ Architecture

```
┌─────────────────┐     HTTP/REST     ┌──────────────────────────────┐
│  React Frontend │ ◄───────────────► │  FastAPI Backend              │
│  (TypeScript)   │                   │  ┌──────────────────────────┐ │
│  Tailwind CSS   │                   │  │  LangGraph Workflow       │ │
│  React Router   │                   │  │  ┌─────────┐             │ │
└─────────────────┘                   │  │  │ Writer  │             │ │
                                      │  │  │  Agent  │             │ │
                                      │  │  └────┬────┘             │ │
                                      │  │       │                  │ │
                                      │  │  ┌────▼────┐             │ │
                                      │  │  │ Critic  │ score<8?   │ │
                                      │  │  │  Agent  │────────────┘ │ │
                                      │  │  └─────────┘             │ │
                                      │  └──────────────────────────┘ │
                                      │  SQLite / SQLAlchemy           │
                                      └──────────────────────────────┘
                                               │
                                      ┌────────▼──────┐
                                      │  OpenAI GPT-4o │
                                      └───────────────┘
```

---

## 📁 Project Structure

```
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   └── document_agent.py    # LangGraph Writer + Critic workflow
│   │   ├── api/
│   │   │   ├── auth.py              # Register / Login endpoints
│   │   │   ├── document.py          # Generate / History / CRUD
│   │   │   └── admin.py             # Admin stats
│   │   ├── core/
│   │   │   ├── config.py            # Settings (pydantic-settings)
│   │   │   └── security.py          # JWT + password hashing
│   │   ├── models/
│   │   │   ├── database.py          # SQLAlchemy engine + session
│   │   │   ├── user.py              # User ORM model
│   │   │   └── document.py          # Document ORM model
│   │   ├── schemas/
│   │   │   ├── user.py              # Pydantic schemas for users
│   │   │   └── document.py          # Pydantic schemas for documents
│   │   └── main.py                  # FastAPI app + CORS + routes
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.tsx            # Sidebar layout (responsive)
    │   │   └── ProtectedRoute.tsx    # Auth guard
    │   ├── context/
    │   │   ├── AuthContext.tsx       # JWT auth context
    │   │   └── ThemeContext.tsx      # Dark mode context
    │   ├── lib/
    │   │   ├── api.ts               # Axios + typed API calls
    │   │   └── utils.ts             # cn() utility
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── RegisterPage.tsx
    │   │   ├── DashboardPage.tsx
    │   │   ├── GeneratePage.tsx
    │   │   ├── DocumentPage.tsx
    │   │   ├── HistoryPage.tsx
    │   │   └── AdminPage.tsx
    │   ├── types/index.ts
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

---

## 🚀 Setup & Installation

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **OpenAI API Key**

---

### Backend Setup

```bash
cd backend

# Copy and fill in environment variables
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY and a strong SECRET_KEY

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server (DB is created automatically)
uvicorn app.main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**
API docs: **http://localhost:8000/docs**

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend runs at: **http://localhost:5173**

> The Vite dev server proxies `/api` requests to `http://localhost:8000` automatically.

---

## 🔑 Environment Variables

Create `backend/.env` based on `backend/.env.example`:

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | *(required)* |
| `SECRET_KEY` | JWT signing secret | *(required)* |
| `DATABASE_URL` | SQLAlchemy DB URL | `sqlite:///./documents.db` |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL | `30` |
| `CORS_ORIGINS` | Allowed origins (comma-separated) | `http://localhost:5173` |

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login & get JWT |
| POST | `/api/document/generate` | ✅ | Generate document via AI |
| GET | `/api/document/history` | ✅ | List user's documents |
| GET | `/api/document/{id}` | ✅ | Get specific document |
| DELETE | `/api/document/{id}` | ✅ | Delete document |
| GET | `/api/admin/stats` | ✅ Admin | Platform statistics |
| GET | `/health` | ❌ | Health check |

---

## 🤖 AI Agent Workflow

```
User Input (title + type + notes)
         │
         ▼
   ┌───────────┐
   │  Writer   │  Converts notes into professional structured document
   │  Agent    │  (GPT-4o with expert business writer system prompt)
   └─────┬─────┘
         │
         ▼
   ┌───────────┐
   │  Critic   │  Evaluates: completeness, logic, grammar, formatting, tone
   │  Agent    │  Returns: { score: 1-10, approved: bool, feedback: [] }
   └─────┬─────┘
         │
    score >= 8? ────── YES ──► Return final document
         │
        NO
         │
    revision_count < 3? ── YES ──► Send feedback to Writer → loop
         │
        NO
         │
         ▼
    Return best document (with score)
```

---

## 🚢 Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

Or connect GitHub repo to Vercel and set:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Root Directory:** `frontend`

### Backend → Render / Railway

Set environment variables in the platform dashboard, then:

```
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Remember to update `CORS_ORIGINS` in production to your Vercel URL.

---

## 🛡️ Security

- Passwords hashed with **bcrypt** (passlib)
- **JWT tokens** with configurable expiry
- All private routes require valid Bearer token
- API keys stored in `.env` (never committed)
- Input validation via **Pydantic**
- **CORS** configured to allowed origins only

---

## 🧑‍💻 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript, Tailwind CSS v4, React Router v7 |
| Backend | Python FastAPI, Uvicorn |
| AI Agents | LangGraph + LangChain OpenAI (GPT-4o) |
| Database | SQLite + SQLAlchemy ORM |
| Auth | JWT (python-jose + passlib bcrypt) |
| HTTP Client | Axios |
