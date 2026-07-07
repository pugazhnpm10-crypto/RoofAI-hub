# RoofAI Hub — Architecture Guide

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Client Browser                        │
│              Next.js 14 (App Router)                    │
│    React Query · Zustand · Framer Motion · Tailwind     │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS / REST
┌───────────────────────▼─────────────────────────────────┐
│                FastAPI Backend                           │
│          JWT Auth · Async SQLAlchemy · Pydantic         │
│  /api/v1/auth  /api/v1/jobs  /api/v1/users  /analytics │
└──────┬──────────────────────────────────┬───────────────┘
       │                                  │
┌──────▼──────┐                  ┌────────▼───────┐
│ PostgreSQL  │                  │  File Storage  │
│   (ORM)     │                  │ Local/S3/Azure │
└─────────────┘                  └────────────────┘
```

## Database Schema

### users
| Column | Type | Notes |
|---|---|---|
| id | int PK | |
| email | varchar(255) | unique, indexed |
| username | varchar(100) | unique |
| full_name | varchar(255) | |
| hashed_password | varchar(255) | bcrypt |
| role | enum | admin, user |
| is_active | bool | |
| storage_used_bytes | int | denormalized total |
| created_at | timestamptz | |

### jobs
| Column | Type | Notes |
|---|---|---|
| id | int PK | |
| job_id | varchar(20) | RF-XXXX, unique |
| property_address | varchar(500) | indexed |
| job_type | enum | 2d, 3d |
| difficulty | enum | standard, complex, difficult |
| qa_status | enum | pending, approved, rejected |
| image_count | int | denormalized |
| video_count | int | denormalized |
| folder_size_bytes | bigint | |
| has_overhead...has_qa | bool x14 | fast availability checks |
| uploader_id | int FK → users | |

### job_files
| Column | Type | Notes |
|---|---|---|
| id | int PK | |
| job_id | int FK → jobs | |
| original_filename | varchar(500) | |
| stored_path | varchar(1000) | relative to storage root |
| thumbnail_path | varchar(1000) | |
| category | enum | 17 categories |
| mime_type | varchar(100) | |
| size_bytes | bigint | |
| width / height | int | image dimensions |
| duration_seconds | int | video |

### comments
Parent-child (threaded). `parent_id` nullable FK → comments.

### activity_logs
Append-only. Actions: created, updated, images_added, videos_added, folder_uploaded, comment_added, qa_approved, qa_rejected, deleted, favorited.

### favorites
Many-to-many: users ↔ jobs.

## Smart File Detection

Files are classified by keyword matching against the filename stem, priority-ordered:

1. overhead → ["overhead", "top", "aerial", "bird", "satellite"]
2. north → ["north", "_n_", "facing_n"]
3. east / west / south — similar patterns
4. street_view, ground_altitude, before, after, roof_under, pitch, height, qa
5. Videos with "3d", "tour", "view360" → 3d_viewer category
6. Everything else → other

**Job type auto-detection**: if any N/E/W/S file is found → 3D Job, else 2D Job.

## File Storage Backends

Storage is swapped via `STORAGE_BACKEND` env var:

| Value | Class | Notes |
|---|---|---|
| `local` | LocalStorage | Dev + small deployments |
| `s3` | S3Storage | AWS production |
| `azure` | AzureStorage | Azure production |
| `gcs` | GCSStorage | GCP production |

All backends implement the `StorageBackend` ABC:
- `save(data, path, content_type) → str`
- `delete(path) → None`
- `get_url(path, expires_seconds) → str`
- `exists(path) → bool`

## Authentication Flow

1. **Register** → POST /api/v1/auth/register → returns User
2. **Login** → POST /api/v1/auth/login → returns {access_token, refresh_token}
3. Requests include `Authorization: Bearer <access_token>`
4. On 401 → frontend auto-refreshes via POST /api/v1/auth/refresh
5. On refresh failure → redirect to /auth/login

Access token: 30-minute lifetime (configurable)
Refresh token: 7-day lifetime (configurable)

## AI Integration Roadmap (future)

The schema is designed to support AI without migrations:
- `tags` column on jobs → AI-generated tags
- `notes` column → AI-generated summaries
- New `ai_analysis` table (job_id, model, result JSON, created_at)
- File embeddings → vector DB sidecar (Qdrant/Pinecone)
- Damage detection → category field already includes all needed types
