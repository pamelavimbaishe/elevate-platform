# Data Model (overview)

All business tables include `id (UUID)`, `created_at`, `updated_at`. Most include `organization_id` for tenant scoping.

## organizations
- **Organization**: name, slug, logo, settings (JSON), is_active.
- **Department**: organization, name, parent (self, optional), head (employee profile, optional).
- **JobRole**: organization, name, department (optional), level, description.

## accounts
- **User**: email (unique, login), full name, is_active, is_staff, password.
- **Membership**: user, organization, role (`OWNER|ADMIN|HR|MANAGER|EMPLOYEE`), employee_profile (nullable), is_active. Unique(user, organization).

## talent (Digital Employee Passport)
- **EmployeeProfile**: organization, user (optional), employee_number, first/last name, email, department, job_role, manager (self FK), location, hire_date, employment_status, bio, career_aspirations.
- **Skill**: organization, name, category (normalized catalog).
- **EmployeeSkill**: employee_profile, skill, proficiency (1-5), years_experience, is_primary.
- **Education**: employee_profile, institution, qualification, field, year_completed.
- **Certification**: employee_profile, name, issuer, issue_date, expiry_date, credential_id, status.
- **ProjectContribution**: employee_profile, title, description, department, start/end dates, outcomes, visibility.

## onboarding
- **OnboardingPathway**: organization, name, department, job_role, location (optional), is_default, active.
- **OnboardingTask**: pathway, title, description, task_type (`POLICY|SOP|SYSTEM_ACCESS|COMPLIANCE|CULTURE|COMPETENCY|OTHER`), is_mandatory, due_days_from_start, order, owner_role.
- **OnboardingAssignment**: organization, employee_profile, pathway, start_date, due_date, status (`NOT_STARTED|IN_PROGRESS|COMPLETED|OVERDUE`), assigned_by.
- **OnboardingTaskCompletion**: assignment, task, status, completed_at, completed_by, notes, evidence_file.

## development
- **DevelopmentPlan**: organization, employee_profile, title, period_start/end, status (`DRAFT|ACTIVE|COMPLETED`).
- **Goal**: plan, title, description, goal_type (`ANNUAL|FIVE_YEAR|COMPETENCY|LEADERSHIP`), target_date, status, progress_percent.
- **TrainingActivity**: organization, employee_profile, plan (optional), goal (optional), activity_type (`COURSE|CERTIFICATION|CONFERENCE|DEGREE|WORKSHOP|MENTORSHIP|OTHER`), provider, cost, currency, start/end dates, status, outcome_notes.
- **TrainingInvestment**: (can be represented by TrainingActivity cost fields + outcome) links spend to employee, plan, and measurable outcome/rating for ROI.
- **Mentorship**: organization, mentor, mentee, focus_area, start/end, status, notes.

## recognition
- **Milestone**: organization, employee_profile, milestone_type (`ANNIVERSARY|CERTIFICATION|PROJECT|PERFORMANCE|SERVICE`), title, occurred_on, recognized (bool).
- **Recognition**: organization, recipient, given_by, recognition_type (`KUDOS|AWARD|MILESTONE|ACHIEVEMENT`), title, message, is_public.

## analytics (derived)
Analytics are computed from the above tables:
- onboarding completion rate / time-to-productivity
- skills distribution and gaps (by category/department)
- training spend vs. outcomes (ROI)
- certification coverage/expiry risk
- succession/readiness indicators
- headcount, tenure, retention signals

## Key relationships
- Organization 1---* Department, JobRole, Membership, EmployeeProfile, Pathway, ...
- User 1---* Membership *---1 Organization
- EmployeeProfile 1---* EmployeeSkill/Certification/ProjectContribution/DevelopmentPlan/Recognition
- OnboardingPathway 1---* OnboardingTask; Assignment 1---* TaskCompletion
- DevelopmentPlan 1---* Goal; TrainingActivity links employee + optional plan/goal (for ROI)
