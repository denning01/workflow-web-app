# DENNING GICHABA NDEGE
# gichabadenning254@gmail.com

# Application Workflow Tracker



A full-stack web application for tracking applications through a structured lifecycle workflow — from draft creation through review to final approval or rejection.

---

## Running this app

## Docker Setup (Recommended)

The easiest way to run the entire application (backend, frontend, and database) is using Docker Compose. This will automatically set up all services with the correct configuration.

## 1. Prerequisites

Make sure you have:

Docker installed
Docker Compose installed


## 2. Environment Setup

From the project root:

cp .env.example .env

Update values if needed:

POSTGRES_PASSWORD=postgres
SECRET_KEY=your-very-secret-key-change-in-production


## 3. Build and Start the Application


docker compose up --build

This will:

Build the backend (Django + Gunicorn)
Build the frontend (React + Nginx)
Start PostgreSQL database
Run migrations automatically
Seed sample data automatically


## 4. Access the Application

Once running, open:

Service	URL
Frontend	http://localhost:3000
Backend API	http://localhost:8000/api/
API Documentation (Swagger)	http://localhost:8000/api/docs
Django Admin	http://localhost:8000/admin/

## 5. Stop the Application
docker compose down


## 6. Reset Everything (Optional)

To remove containers + database data:

docker compose down -v










## Overview

Application Workflow Tracker lets applicants submit applications through a defined lifecycle, and reviewers manage those applications through a structured review process. The app enforces all workflow transition rules at both the backend (service layer) and frontend (contextual UI) levels.

### Key Features

- **Workflow enforcement** — invalid transitions are rejected by the API with clear error messages
- **Audit trail** — every state change is logged with timestamps and actor information
- **Real-time filtering** — search and filter applications by status, name, company, or tracking number
- **Reviewer decisions** — approve, reject, or request more information, with required comments for non-approvals
- **Responsive UI** — works on desktop and mobile
- **Dark mode** — persisted to localStorage

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend framework | Django 4.2 + Django Ninja 1.1 |
| Database | PostgreSQL 15 |
| Backend validation | Pydantic v2 |
| Frontend framework | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| State management | React Query 5 (server) + Zustand 4 (UI) |
| Forms | React Hook Form 7 |
| HTTP client | Axios |
| Routing | React Router 6 |
| Notifications | react-hot-toast |
| Containerisation | Docker + Docker Compose |
| CI | GitHub Actions |

---

## Workflow Lifecycle

```
                    ┌─────────────────────┐
                    │        DRAFT        │ ◄── Create / Edit
                    └──────────┬──────────┘
                               │ Submit
                    ┌──────────▼──────────┐
                    │      SUBMITTED      │
                    └──────────┬──────────┘
                               │ Start Review
                    ┌──────────▼──────────┐
                    │     UNDER REVIEW    │
                    └──┬──────┬───────┬───┘
                       │      │       │
                  Approve  Reject   Need Info
                       │      │       │
              ┌────────▼─┐ ┌──▼────┐ ┌▼──────────────────┐
              │ APPROVED │ │REJECT-│ │ NEED MORE          │
              └──────────┘ │  ED   │ │ INFORMATION        │
                           └───────┘ └──────────┬─────────┘
                                                │ Edit + Resubmit
                                     ┌──────────▼──────────┐
                                     │      SUBMITTED      │
                                     └─────────────────────┘
```

### Transition Rules

| From | Action | To | Comment Required |
|---|---|---|---|
| Draft | Submit | Submitted | No |
| Submitted | Start Review | Under Review | No |
| Under Review | Approve | Approved | Optional |
| Under Review | Reject | Rejected | **Yes** |
| Under Review | Need Info | Need More Information | **Yes** |
| Need More Information | Edit | Need More Information | — |
| Need More Information | Resubmit | Submitted | No |

---

## Project Structure

```
workflow-tracker/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI
├── backend/
│   ├── applications/
│   │   ├── migrations/
│   │   │   └── 0001_initial.py
│   │   ├── __init__.py
│   │   ├── admin.py               # Django admin registration
│   │   ├── api.py                 # Django Ninja REST endpoints
│   │   ├── apps.py
│   │   ├── models.py              # Application + AuditLog models
│   │   ├── schemas.py             # Pydantic request/response schemas
│   │   ├── services.py            # Workflow business logic
│   │   └── tests.py               # Unit tests (30+ test cases)
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings.py            # Django settings
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── Dockerfile
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed_data.py               # Sample data script (15 apps)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts          # Axios instance + interceptors
│   │   │   └── applications.ts    # All API functions
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── ConfirmDialog.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── Pagination.tsx
│   │   │   │   ├── SearchBar.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   └── StatusBadge.tsx
│   │   │   ├── ApplicationTable.tsx
│   │   │   ├── AuditTimeline.tsx
│   │   │   └── WorkflowActionButtons.tsx
│   │   ├── hooks/
│   │   │   ├── useApplications.ts  # React Query hooks
│   │   │   ├── useDebounce.ts
│   │   │   └── useUIStore.ts       # Zustand UI store
│   │   ├── layouts/
│   │   │   └── Layout.tsx          # App shell + nav
│   │   ├── pages/
│   │   │   ├── ApplicationDetailPage.tsx
│   │   │   ├── ApplicationFormPage.tsx
│   │   │   ├── ApplicationListPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   ├── types/
│   │   │   └── index.ts            # All TypeScript interfaces
│   │   ├── utils/
│   │   │   └── index.ts            # Date formatters, status colors
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Docker + Docker Compose (optional)

---

## Environment Variables

### Backend (`backend/.env`)

```env
DEBUG=True
SECRET_KEY=your-secret-key-here-change-in-production
DATABASE_URL=postgresql://postgres:password@localhost:5432/workflow_tracker
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000
```

### Docker Compose (`.env` in project root)

```env
POSTGRES_PASSWORD=postgres
SECRET_KEY=your-very-secret-key-change-in-production
```

---

## PostgreSQL Setup

```sql
-- Connect as superuser
psql -U postgres

-- Create database and user
CREATE DATABASE workflow_tracker;

-- Grant privileges (if using a non-superuser)
GRANT ALL PRIVILEGES ON DATABASE workflow_tracker TO postgres;

\q
```

---

## Backend Setup

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set up environment
cp .env.example .env
# Edit .env with your database URL and secret key

# 5. Run migrations (or use the provided initial migration)
python manage.py migrate

# 6. Create Django superuser (optional, for admin panel)
python manage.py createsuperuser

# 7. Seed sample data
python seed_data.py

# 8. Start development server
python manage.py runserver
# → http://localhost:8000
```

---

## Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env if your backend runs on a different port

# 4. Start development server
npm run dev
# → http://localhost:5173

# 5. Build for production
npm run build
```

---

## Docker Setup

The fastest way to run the entire stack:

```bash
# 1. Copy and configure environment
cp .env.example .env
# Edit .env — set POSTGRES_PASSWORD and SECRET_KEY

# 2. Build and start all services
docker compose up --build

# Services will start at:
# Frontend: http://localhost
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/api/docs
# PostgreSQL: localhost:5432

# 3. Stop services
docker compose down

# 4. Stop and remove volumes (clean slate)
docker compose down -v
```

The `backend` service automatically runs migrations and seeds sample data on first start.

---

## Running in Development

With both servers running:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api/ |
| Swagger UI | http://localhost:8000/api/docs |
| Django Admin | http://localhost:8000/admin/ |

The Vite dev server proxies `/api/*` requests to the Django backend automatically (configured in `vite.config.ts`).

---

## API Documentation

Interactive Swagger UI is available at **http://localhost:8000/api/docs** when the backend is running. It includes:

- Full endpoint documentation with request/response schemas
- Try-it-out functionality for all endpoints
- Enum values for all status and type fields

---

## API Reference

### Applications

#### `POST /api/applications/`
Create a new application draft.

**Request:**
```json
{
  "applicant_name": "Jane Doe",
  "applicant_email": "jane@example.com",
  "company_name": "Acme Corp",
  "application_type": "renewal",
  "description": "Annual renewal of our business license for continued operations."
}
```

**Response:** `201 Created` — full application object

---

#### `GET /api/applications/`
List applications with optional filtering.

**Query Parameters:**

| Parameter | Type | Description |
|---|---|---|
| `status` | string | Filter by status (e.g. `draft`, `submitted`) |
| `search` | string | Search tracking number, name, or company |
| `ordering` | string | Sort field (default: `-created_at`) |
| `page` | integer | Page number (default: 1) |
| `page_size` | integer | Results per page (default: 10, max: 100) |

**Response:**
```json
{
  "items": [...],
  "total": 15,
  "page": 1,
  "page_size": 10,
  "total_pages": 2
}
```

---

#### `GET /api/applications/{id}`
Retrieve full application details including audit log.

---

#### `PATCH /api/applications/{id}`
Update a draft or need-more-information application.

```json
{
  "applicant_name": "Updated Name",
  "description": "Updated description."
}
```

---

### Workflow Actions

#### `POST /api/applications/{id}/submit`
Submit a draft application → `submitted`

#### `POST /api/applications/{id}/start-review`
Move submitted to under review → `under_review`

#### `POST /api/applications/{id}/decision`
Make a reviewer decision. Comment required for `rejected` and `need_more_information`.

```json
{
  "decision": "rejected",
  "reviewer_comment": "Application does not meet current requirements."
}
```

Valid decisions: `approved` | `rejected` | `need_more_information`

#### `POST /api/applications/{id}/resubmit`
Resubmit a need-more-information application → `submitted`

---

#### `GET /api/statuses/`
Returns all available statuses with labels.

#### `GET /api/health/`
Health check endpoint.

---

## Running Tests

```bash
cd backend
source venv/bin/activate

# Run all tests
python manage.py test applications --verbosity=2

# Run specific test class
python manage.py test applications.tests.WorkflowSubmitTests

# Run with coverage (install coverage first)
pip install coverage
coverage run manage.py test applications
coverage report
coverage html   # → htmlcov/index.html
```

The test suite covers:
- Application creation and tracking number generation
- All valid workflow transitions
- All invalid transition attempts (WorkflowError)
- Comment requirements for reject/need-info decisions
- Edit permissions per status
- Search and filter query logic

---

## Assumptions

1. **No authentication** — The app is designed as an internal tool. User authentication and role-based access control (applicant vs. reviewer) were not implemented to keep scope manageable. All users can perform all actions.

2. **Single reviewer** — There is no multi-reviewer workflow or approval chain. Any user can make reviewer decisions.

3. **Tracking number format** — Generated as `APP-{YEAR}-{6 digits}`. Collision probability is negligible for the scope of a take-home project but a sequence-based approach would be preferable in production.

4. **Soft deletes not implemented** — Applications can only be deleted via the Django admin. The API has no delete endpoint by design, to preserve audit history.

5. **No file attachments** — The description field is the only content. A production system would support document uploads.

6. **UTC timestamps** — All timestamps are stored and returned in UTC. Localisation is left to the client.

7. **Resubmit clears reviewer comment** — When a need-more-information application is resubmitted, the previous reviewer comment is cleared to avoid confusion.

---

## Future Improvements

### Short-term
- [ ] **Authentication & authorisation** — JWT-based auth with separate applicant and reviewer roles
- [ ] **File attachments** — Upload supporting documents with each application (S3/MinIO)
- [ ] **Email notifications** — Notify applicants on status changes via SendGrid/SES
- [ ] **Bulk actions** — Select multiple submitted applications to start review in bulk

### Medium-term
- [ ] **Multi-step form wizard** — Break the application form into guided steps
- [ ] **Form autosave** — Periodically save draft to backend as the user types
- [ ] **Advanced filtering** — Date range filters, application type filters, compound queries
- [ ] **Export** — Export application lists to CSV/Excel
- [ ] **Dashboard** — Analytics view with status breakdown charts

### Long-term
- [ ] **Configurable workflow** — Allow admins to define custom workflow stages and transition rules
- [ ] **API rate limiting** — Throttle endpoints per IP or user
- [ ] **WebSocket updates** — Real-time status updates via Django Channels
- [ ] **Kubernetes deployment** — Helm chart for production K8s deployment
- [ ] **Internationalisation** — i18n support for multilingual deployments
