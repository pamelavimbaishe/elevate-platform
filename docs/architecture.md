# Architecture

## Goals
- **Multi-organization from day one:** a single deployment can serve multiple organizations with strict data isolation.
- **Modular monolith:** clear domain boundaries inside one deployable backend, easy to evolve and later split if needed.
- **API-first:** the backend exposes a clean REST API consumed by the React frontend and future integrations.
- **Production-minded:** secure defaults, auditable data, environment-based config, and observable behavior.

## High-level design
```text
[React SPA] --HTTPS/JSON--> [Django + DRF API] --SQL--> [PostgreSQL]
                                      |
                                      +--> [Object storage for files] (S3/Azure/local in dev)
                                      +--> [Email/SSO providers] (pluggable)
```

## Backend (modular monolith)
Each app owns a domain:
- `core`: base model (UUID, timestamps, soft-delete mixin), shared permissions, pagination, audit helpers.
- `organizations`: `Organization`, `Department`, `JobRole`. Tenant boundary.
- `accounts`: custom `User`, `Membership` (user + org + role), auth endpoints.
- `onboarding`: templates (`OnboardingPathway`, `OnboardingTask`) and execution (`OnboardingAssignment`, `TaskCompletion`).
- `talent`: `EmployeeProfile`, `Skill`, `EmployeeSkill`, `Education`, `Certification`, `Experience`, `ProjectContribution`.
- `development`: `DevelopmentPlan`, `Goal`, `TrainingActivity`, `Mentorship`, `TrainingInvestment` (cost + outcome linkage for ROI).
- `recognition`: `Recognition`, `Milestone`, `Badge/Award` records.
- `analytics`: read-optimized aggregation endpoints (no separate data store initially; DB views/materialized views later).

### Multi-tenancy & data isolation
- Every business record carries an `organization` foreign key (directly or via a parent).
- API querysets are always scoped to the authenticated user's active organization membership.
- Permissions enforce both **role** (admin/hr/manager/employee) and **scope** (own record, direct reports, or org-wide depending on role).
- This "shared-schema, tenant-scoped" approach is simple, performant, and the standard choice for B2B SaaS at this scale. (Schema-per-tenant can be adopted later if a regulated customer requires it.)

### Authentication & authorization
- JWT access/refresh tokens (djangorestframework-simplejwt).
- Custom `User` model (email as login) from day one.
- Roles per organization via `Membership`: `OWNER`, `ADMIN`, `HR`, `MANAGER`, `EMPLOYEE`.
- Object-level rules: employees see/edit their own passport (within policy); managers see their team; HR/admin see org-wide; executives get analytics access.

### Data conventions
- UUID primary keys for public-facing resources.
- `created_at` / `updated_at` on all models; `created_by` / `updated_at` where audit matters.
- Soft-delete (`is_active`/`deleted_at`) for core records to preserve history.
- Enums via Django `TextChoices` for status/role fields.

### API conventions
- Versioned: `/api/v1/`.
- Resource-oriented endpoints, consistent pagination (`limit`/`offset` or page number), filtering, ordering.
- OpenAPI schema generation (drf-spectacular).
- Standard error shape with field-level validation details.

## Frontend
- **Vite + React + TypeScript** for fast builds and type safety.
- **Feature-based structure**: each domain (onboarding, passport, development, recognition, analytics) owns its pages, components, hooks, and API calls.
- **TanStack Query** for server state (caching, loading/error states, invalidation).
- **React Router** for routing.
- **React Hook Form + Zod** for forms and validation (mirrors API contracts).
- Lightweight UI built with accessible, composable components; design tokens in CSS variables for easy theming/white-labeling per organization.

## Security & compliance (baseline)
- HTTPS everywhere, secure cookies/headers in production.
- Strict CORS allowlist.
- Password hashing (Django default PBKDF2/Argon2 configurable), rate-limited auth endpoints.
- Principle of least privilege; no cross-organization data access.
- Audit trail for sensitive changes (who/when/what)  -  modeled for extension.
- PII minimization: collect only what is needed; field-level access can be tightened per role.

## Scalability path
- **Now:** single Postgres, stateless app servers, horizontal scale behind a load balancer.
- **Next:** background jobs (Celery/RQ) for emails, milestone detection, report generation; Redis cache.
- **Later:** read replicas for analytics, materialized views, full-text search (Postgres FTS / OpenSearch), SSO/SAML per org, event/audit log store.

## Key design decisions
1. **Custom User model now**  -  avoids a painful migration later.
2. **Organization as tenant boundary**  -  supports multiple organizations/clients cleanly.
3. **Modular monolith over microservices**  -  right complexity for the problem; strong domain boundaries without distributed-systems overhead.
4. **ROI as first-class data**  -  training investments linked to development plans/goals so "return on development" is measurable, not anecdotal.
5. **Passport as a living aggregate**  -  skills/certs/projects are normalized records feeding both the profile and the org-wide skills inventory.
