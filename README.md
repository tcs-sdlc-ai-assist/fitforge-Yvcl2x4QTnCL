# FitForge

FitForge is a full-stack fitness tracking and workout management platform built with a modern tech stack.

## Tech Stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Frontend   | React 18 · TypeScript · Vite     |
| Backend    | Python · FastAPI                  |
| Database   | MongoDB 7                         |
| Auth       | JWT (HS256)                       |
| DevOps     | Docker · Docker Compose           |

## Project Structure

```
fitforge/
├── frontend/          # React 18 + TypeScript SPA (Vite)
├── backend/           # Python FastAPI service
├── docker-compose.yml # Orchestrates all services
├── .env.example       # Root environment variable template
└── README.md
```

## Getting Started

### Prerequisites

- **Docker & Docker Compose** (recommended) — or —
- **Node.js 18+** and **Python 3.11+** for manual setup

### Quick Start with Docker

```bash
# Clone the repository
git clone <repo-url> fitforge
cd fitforge

# Copy the environment template and fill in values
cp .env.example .env

# Start all services (frontend, backend, MongoDB)
docker-compose up
```

The application will be available at:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/docs
- **MongoDB:** localhost:27017

### Manual Setup (Development)

**Terminal 1 — Backend:**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm install
npm run dev
```

> **Note:** For manual setup, ensure MongoDB is running locally on port 27017 or update `MONGODB_URI` in your `.env` file.

## Environment Variables

See [`.env.example`](.env.example) for the full list of required environment variables. Each tier also has its own `.env.example`:

- `frontend/.env.example` — Frontend-specific variables (e.g. `VITE_API_URL`)
- `backend/.env.example` — Backend-specific variables (e.g. `MONGODB_URI`, `JWT_SECRET`)

## API

All backend routes are prefixed with `/api/v1/`. A health check is available at `GET /api/health`.

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification of this software is strictly prohibited.
