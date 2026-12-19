# API Overview

Base URL: `/api/v1/`
Auth: `Authorization: Bearer <access_token>` (JWT). Obtain via `/api/v1/auth/token/`.

## Conventions
- JSON request/response.
- Pagination: `?page=1&page_size=20` (paginated list responses include `count`, `next`, `previous`, `results`).
- Filtering/ordering via query params (e.g. `?department=...&status=...&ordering=-created_at`).
- Errors: `{"detail": "..."} ` or field errors `{"field": ["message"]}`.
- Organization scoping: non-admin users only access data for organizations they belong to; the active org is determined by membership (and can be selected via `X-Organization-ID` header when a user belongs to multiple).

## Auth
- `POST /api/v1/auth/token/`  -  obtain access/refresh (email + password)
- `POST /api/v1/auth/token/refresh/`  -  refresh access token
- `GET  /api/v1/auth/me/`  -  current user + memberships

## Organizations & structure
- `GET/POST /api/v1/organizations/`
- `GET/POST /api/v1/departments/`
- `GET/POST /api/v1/job-roles/`
- `GET/POST /api/v1/memberships/`

## Talent / Passport
- `GET/POST /api/v1/employees/`  -  employee profiles (passport)
- `GET /api/v1/employees/me/`  -  current user's profile
- `GET/POST /api/v1/employees/{id}/skills/`
- `GET/POST /api/v1/employees/{id}/certifications/`
- `GET/POST /api/v1/employees/{id}/education/`
- `GET/POST /api/v1/employees/{id}/projects/`
- `GET /api/v1/skills/`  -  skills catalog
- `GET /api/v1/skills/search/?q=python`  -  find people by skill (workforce visibility)

## Onboarding
- `GET/POST /api/v1/onboarding/pathways/`
- `GET/POST /api/v1/onboarding/tasks/`
- `GET/POST /api/v1/onboarding/assignments/`
- `POST /api/v1/onboarding/assignments/{id}/complete-task/`
- `GET /api/v1/onboarding/assignments/{id}/progress/`
- `GET /api/v1/onboarding/my/`  -  current user's onboarding

## Development
- `GET/POST /api/v1/development/plans/`
- `GET/POST /api/v1/development/goals/`
- `GET/POST /api/v1/development/training/`  -  training activities/investments
- `GET/POST /api/v1/development/mentorships/`

## Recognition
- `GET/POST /api/v1/recognition/recognitions/`
- `GET/POST /api/v1/recognition/milestones/`
- `GET /api/v1/recognition/feed/`  -  public recognition feed

## Analytics (workforce intelligence)
- `GET /api/v1/analytics/overview/`  -  headcount, onboarding, engagement summary
- `GET /api/v1/analytics/onboarding/`  -  completion rates, time-to-productivity
- `GET /api/v1/analytics/skills/`  -  skills distribution, gaps
- `GET /api/v1/analytics/training-roi/`  -  spend vs outcomes
- `GET /api/v1/analytics/succession/`  -  readiness / risk indicators

## Permissions (summary)
- `OWNER/ADMIN/HR`: full org access.
- `MANAGER`: read team + own data; manage team onboarding/goals.
- `EMPLOYEE`: read/write own passport & development (within policy); read public recognition.

> Exact fields are defined by the serializers in each app; the OpenAPI schema (`/api/schema/`) is the authoritative contract.
