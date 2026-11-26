# K-Word

Single-user Korean typing vocabulary trainer.

Opens **directly to Dashboard** — no login, signup, JWT, or accounts.

## Stack

- Frontend: React · TypeScript · Vite · Tailwind · Framer Motion
- Backend: FastAPI · SQLAlchemy · Alembic
- Database: PostgreSQL (SQLite supported for local smoke tests)

## Quick start

### 1) Database

PostgreSQL via Docker:

```bash
docker compose up -d db
```

Or for local smoke testing without Docker, set in `backend/.env`:

```env
DATABASE_URL=sqlite:///./kword.db
```

### 2) Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate          # Windows
# source .venv/bin/activate       # macOS/Linux
pip install -r requirements.txt
copy .env.example .env            # then edit DATABASE_URL if needed

# create tables (dev) or run migrations:
alembic upgrade head

uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs: http://127.0.0.1:8000/docs

### 3) Frontend

```bash
npm install
npm run dev
```

App: http://localhost:5173 (proxies `/api` → backend)

## LocalStorage → PostgreSQL migration

If this browser already has vocabulary in localStorage, a banner offers a one-time import.

- Duplicates are skipped
- Import is marked complete only after a successful API response
- Original localStorage data is kept as backup

## Core API

- `GET/POST /api/folders`
- `PUT/DELETE /api/folders/{id}`
- `GET/POST /api/vocabulary`
- `GET/PUT/DELETE /api/vocabulary/{id}`
- `POST /api/vocabulary/import`
- `POST /api/learning/sessions`
- `POST /api/learning/attempts`
- `GET /api/learning/history`
- `GET /api/learning/review`
- `GET /api/progress`
- `GET /api/progress/statistics`

## Tests

```bash
cd backend
.\.venv\Scripts\activate
pytest -q
```

```bash
npm run build
```
