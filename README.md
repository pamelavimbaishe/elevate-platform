# Elevate  -  Human Capital Intelligence Platform

Elevate is a multi-organization Human Capital Intelligence Platform built to manage the full employee lifecycle: onboarding, digital employee passport, development, recognition, and workforce intelligence.

## Why this exists
Organizations often manage people data across fragmented systems. Elevate creates a single source of truth for employee capability, growth, and institutional knowledge, turning HR data into strategic workforce intelligence.

## Product pillars
1. **Structured onboarding**  -  role/department/location pathways with tracked completion.
2. **Digital employee passport**  -  a living profile of skills, achievements, credentials, and aspirations.
3. **Development & growth**  -  objectives, IDPs, mentorship, mobility, and training ROI linkage.
4. **Recognition & engagement**  -  milestones, achievements, and visible appreciation.
5. **Workforce intelligence**  -  skills inventory, succession risk, readiness, and leadership dashboards.

## Tech stack
- **Backend:** Python 3.12+, Django 5, Django REST Framework, PostgreSQL, SimpleJWT
- **Frontend:** React 18, TypeScript, Vite, TanStack Query, React Router
- **Auth:** JWT (access/refresh), role-based permissions, organization-scoped data access
- **API:** Versioned REST API (`/api/v1/`), OpenAPI schema

## Repository layout
```text
elevate-platform/
  backend/                 Django project (API)
    config/                Project config & settings
    apps/
      core/                Shared base models, permissions, utilities
      organizations/       Organization/department/role structure (multi-tenant)
      accounts/            Users, authentication, memberships, invitations
      onboarding/          Pathways, tasks, assignments, progress
      talent/              Employee passport, skills, credentials, projects
      development/         Goals, IDPs, training, mentorship, ROI tracking
      recognition/         Milestones, awards, kudos
      analytics/           Aggregations and workforce intelligence endpoints
  frontend/                React app
    src/
      app/                 App shell, router, providers
      components/          Reusable UI and layout
      features/            Feature modules (auth, onboarding, passport, etc.)
      lib/                 API client, helpers, types
      pages/               Route-level pages
  docs/                    Architecture and product documentation
```

## Quick start (local)
### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Backend runs at `http://localhost:8000`, frontend at `http://localhost:5173`.

## Core concepts
- **Organization**: the tenant boundary. All business data is scoped to an organization.
- **Membership**: links a user to an organization with a role (admin, hr, manager, employee).
- **Employee Profile (Passport)**: the canonical employee record within an organization.
- **Onboarding Pathway**: a template of tasks assigned automatically based on role/department/location.
- **Development Plan**: goals, activities, and training investments linked to outcomes.

## Documentation
- [`docs/architecture.md`](docs/architecture.md)  -  system design and decisions
- [`docs/data-model.md`](docs/data-model.md)  -  domain model overview
- [`docs/api.md`](docs/api.md)  -  API conventions and key endpoints
- [`docs/setup-and-operations.md`](docs/setup-and-operations.md)  -  local setup, env vars, deployment notes
- [`docs/roadmap.md`](docs/roadmap.md)  -  phased delivery and improvement proposals

## License
Proprietary / internal use (customize as needed).
