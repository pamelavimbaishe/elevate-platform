# Setup & Operations

## Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 15+ (recommended). SQLite works for quick local dev.

## Backend setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_demo  # optional: loads sample org data
python manage.py runserver
```

API: http://localhost:8000/api/v1/
Admin: http://localhost:8000/admin/
OpenAPI: http://localhost:8000/api/schema/swagger-ui/

## Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
App: http://localhost:5173

## Environment variables (backend)
See `backend/.env.example`. Key values:
- `SECRET_KEY`  -  required in production
- `DEBUG`  -  false in production
- `DATABASE_URL`  -  e.g. `postgres://user:pass@host:5432/elevate`
- `ALLOWED_HOSTS`  -  comma-separated hosts
- `CORS_ALLOWED_ORIGINS`  -  frontend origins

## Environment variables (frontend)
- `VITE_API_BASE_URL`  -  e.g. `http://localhost:8000/api/v1`

## Running tests
```bash
cd backend
pytest
```

## Production notes
- Run behind HTTPS with `DEBUG=False`.
- Use PostgreSQL, a real secret key, and secure cookie settings.
- Serve the frontend as static files (CDN) pointing at the API.
- Run migrations on deploy: `python manage.py migrate`.
- Collect static: `python manage.py collectstatic --noinput`.
- Recommended: Gunicorn/Uvicorn workers + Nginx; containerize with the provided Dockerfiles (see roadmap).

## Multi-organization usage
1. Create an Organization (admin or API).
2. Create Departments and Job Roles.
3. Invite/create Users and Memberships.
4. Create Onboarding Pathways for roles/departments.
5. Add employees and assign pathways.

Users with multiple memberships select the active organization via the `X-Organization-ID` header.
