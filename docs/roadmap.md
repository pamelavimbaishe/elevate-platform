# Roadmap & improvement proposals

## MVP (this build)
- Multi-org structure (organizations, departments, roles, memberships)
- Auth (JWT) + role-based access
- Employee passport (profile, skills, education, certifications, projects)
- Onboarding pathways, assignments, task completion, progress tracking
- Development plans, goals, training activities (with cost/outcome for ROI)
- Recognition & milestones
- Analytics endpoints for dashboard KPIs
- React dashboard with key views

## Phase 2 (recommended next)
- SSO/SAML/OIDC per organization (enterprise requirement)
- Background jobs (Celery + Redis) for milestone detection, reminders, email notifications
- File uploads to object storage (S3/Azure Blob) for evidence/certificates
- Manager team view and approval workflows
- Granular audit log (who changed what)
- Full-text people/skill search (Postgres FTS)

## Phase 3
- Competency framework & proficiency matrix per role
- Automated succession slates and readiness scoring
- Learning content integrations (LMS/LXP)
- Advanced analytics: cohort time-to-productivity, predictive attrition risk (with governance)
- Org chart visualization and internal mobility marketplace

## Improvement proposals (recommend approval)

These are high-value additions that would make Elevate stand out in the top tier:

1. **Manager nudges & smart reminders (approve?)**
   - Automated reminders for overdue onboarding tasks, upcoming certification expiries, and check-in prompts.
   - *Value:* drives adoption and closes the "standardization" gap without manual chasing.

2. **Skills graph + "find an expert" search (approve?)**
   - A searchable skills directory with filters (skill, proficiency, department, availability) so leaders can staff projects (e.g. "SQL + Power BI") instantly.
   - *Value:* directly solves the "invisible talent / word-of-mouth staffing" problem.

3. **Training ROI scorecard (approve?)**
   - Link each training investment to a goal/competency outcome and show cost, completion, and post-training impact per department/program.
   - *Value:* makes L&D spend defensible to executives; rare in basic HR tools.

4. **Structured onboarding evidence & sign-off (approve?)**
   - Require evidence (file/link) and manager sign-off for compliance-critical tasks; produce an auditable completion record.
   - *Value:* reduces compliance risk in regulated environments (healthcare/insurance).

5. **Knowledge handover / offboarding capture (approve?)**
   - A lightweight "knowledge transfer" checklist and document handover when employees move/exit, attached to the passport.
   - *Value:* directly targets institutional knowledge loss.

6. **White-label theming per organization (approve?)**
   - Logo, colors, and terminology per org via settings + CSS variables.
   - *Value:* makes the product truly multi-organization/SaaS-ready.

**Suggested priority:** 2 (expert search) + 3 (ROI scorecard) + 4 (compliance sign-off) for the strongest executive demo; 1 for adoption; 5 for knowledge retention.
