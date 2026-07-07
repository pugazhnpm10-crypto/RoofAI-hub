# RoofAI Hub — Frontend v2 (Phase 1)

Production-quality Next.js 15 frontend for the RoofAI Hub platform.

---

## Stack

- **Next.js 15** (App Router, TypeScript strict)
- **Tailwind CSS** (custom dark design tokens)
- **React Query** (`@tanstack/react-query`) — server state
- **Zustand** — auth/global state
- **Axios** — HTTP client with JWT interceptor
- **React Hook Form + Zod** — form validation
- **Recharts** — analytics charts
- **Lucide Icons**
- **React Hot Toast** — notifications

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set your API URL
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# 3. Run in development
npm run dev

# 4. Build for production
npm run build && npm start
```

---

## Folder Structure

```
app/
  auth/login/          — Login page (JWT, form validation)
  auth/register/       — Registration page
  dashboard/           — Main dashboard (KPIs, charts, recent jobs)
  jobs/                — Jobs table (paginated, filterable, sortable)
  upload/              — Drag & drop uploader with progress
  analytics/           — Charts + top uploaders
  users/               — User management table
  settings/            — (Phase 3)
  reports/             — (Phase 3)
  training/            — (Phase 3)
  ai/                  — (Phase 4)

components/
  layout/Sidebar.tsx   — Collapsible sidebar with nav + user avatar
  layout/Topbar.tsx    — Search bar, quick actions, breadcrumbs
  charts/KPICard.tsx   — Animated counter KPI cards
  charts/ActivityChart.tsx — Recharts area chart
  ui/Badge.tsx         — Status/role color badges
  ui/Button.tsx        — Primary/secondary/ghost/danger variants
  ui/Card.tsx          — Surface card container
  ui/Input.tsx         — Labeled input with icon + error
  ui/Skeleton.tsx      — Shimmer loading skeletons

hooks/
  useAuth.ts           — Auth state + login/logout helpers
  useAuthStore.ts      — Zustand store for user + token

services/
  auth.ts              — login(), register(), me()
  jobs.ts              — list(), get(), create(), update(), delete()
  analytics.ts         — summary(), dailyUploads(), topUploaders()

lib/
  api.ts               — Axios instance + JWT interceptor + 401 redirect
  utils.ts             — cn(), formatBytes(), formatDate(), STATUS_COLORS
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | FastAPI backend URL | `http://localhost:8000` |

---

## Authentication Flow

1. User submits login form → `POST /auth/login` (form-encoded, OAuth2 standard)
2. JWT stored in `localStorage` as `access_token`
3. Axios interceptor attaches `Authorization: Bearer <token>` on every request
4. On 401 response → token cleared, redirect to `/auth/login`
5. On page load → `GET /auth/me` to restore session

---

## API Endpoints Expected

The frontend consumes these FastAPI endpoints:

```
POST   /auth/login          (application/x-www-form-urlencoded)
POST   /auth/register
GET    /auth/me

GET    /jobs                (page, per_page, search, status, priority)
GET    /jobs/:id
POST   /jobs
PATCH  /jobs/:id
DELETE /jobs/:id

GET    /analytics/summary
GET    /analytics/uploads/daily?days=N
GET    /analytics/uploaders/top?limit=N

POST   /upload              (multipart/form-data)
```

---

## Design System

All colors use CSS custom properties defined in `globals.css`.

| Token | Value | Use |
|---|---|---|
| `--bg-base` | `#0a0a0f` | Page background |
| `--bg-surface` | `#111118` | Cards, sidebar |
| `--bg-elevated` | `#16161f` | Inputs, hover surfaces |
| `--border` | `#1e1e2e` | Borders |
| `--accent` | `#6366f1` | Primary CTA, active states |
| `--text-primary` | `#e8e8f0` | Main text |
| `--text-secondary` | `#8888a0` | Labels, subtitles |
| `--text-muted` | `#555568` | Placeholders, hints |

---

## Phase Roadmap

| Phase | Status | Scope |
|---|---|---|
| Phase 1 | ✅ Complete | Auth, Dashboard, Jobs, Upload, Analytics, Users |
| Phase 2 | 🔜 Next | Job Details, Upload v2, Comments, File Gallery |
| Phase 3 | 🔜 Planned | Reports PDF, Training Knowledge Base, Settings |
| Phase 4 | 🔜 Planned | AI Modules, Maps, Measurements, Satellite |

---

## Notes

- All pages use **real API endpoints** with graceful fallback to static placeholder data when the backend is unreachable.
- No `Math.random()` or `new Date()` calls inside render — hydration-safe throughout.
- The sidebar is collapsible and role-aware (admin-only pages hide for other roles).
- `useAuth` bootstraps on mount by reading `localStorage` then validating against `/auth/me`.
