# RoofAI Hub

A production-ready, full-stack roofing dataset management platform.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, TailwindCSS, Framer Motion |
| Backend | FastAPI (Python 3.11+) |
| Database | PostgreSQL 15+ |
| Auth | JWT (access + refresh tokens), bcrypt |
| Storage | Local → AWS S3 / Azure / GCS (pluggable) |

## Project Structure

```
roofai-hub/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── api/v1/   # Route handlers
│   │   ├── core/     # Config, security, dependencies
│   │   ├── db/       # Database session, base
│   │   ├── models/   # SQLAlchemy ORM models
│   │   ├── schemas/  # Pydantic request/response schemas
│   │   ├── services/ # Business logic layer
│   │   └── utils/    # File detection, validation helpers
│   ├── alembic/      # DB migrations
│   ├── requirements.txt
│   └── main.py
├── frontend/         # Next.js application
│   └── src/
│       ├── app/      # App Router pages
│       ├── components/
│       ├── hooks/
│       ├── lib/      # API client, utilities
│       ├── store/    # Zustand state
│       └── types/
└── docs/             # Architecture docs
```

## Quick Start

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill in your values
alembic upgrade head         # run migrations
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev                  # http://localhost:3000
```

### Database
```bash
# Create the database
createdb roofai_hub
# Migrations run automatically via alembic upgrade head
```

## Environment Variables

### Backend `.env`
```
DATABASE_URL=postgresql://user:pass@localhost/roofai_hub
SECRET_KEY=your-256-bit-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
STORAGE_BACKEND=local          # local | s3 | azure | gcs
LOCAL_STORAGE_PATH=./uploads
# S3 (optional)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_BUCKET_NAME=
AWS_REGION=
```

### Frontend `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_NAME=RoofAI Hub
```
