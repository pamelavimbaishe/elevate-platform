from datetime import date, timedelta
from decimal import Decimal
import os

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import Membership, User
from apps.development.models import CheckIn, DevelopmentPlan, FeedbackRequest, Goal, Objective, TrainingActivity
from apps.onboarding.models import OnboardingAssignment, OnboardingPathway, OnboardingTask, OnboardingTaskCompletion
from apps.organizations.models import Department, JobRole, Organization
from apps.recognition.models import Milestone, Recognition
from apps.talent.models import Certification, Education, EmployeeProfile, EmployeeSkill, ProjectContribution, Skill


class Command(BaseCommand):
    help = "Seed a demo organization with realistic multi-branch workforce data"

    def handle(self, *args, **options):
        org, _ = Organization.objects.get_or_create(
            slug="northstar-group",
            defaults={"name": "Northstar Group", "industry": "Healthcare & Insurance", "settings": {"brand_color": "#1f6a5a"}},
        )
        org.name = "Northstar Group"
        org.industry = "Healthcare & Insurance"
        org.is_active = True
        org.save()

        # Departments
        dept_specs = [
            ("Executive Office", "Leadership and strategy"),
            ("People & Culture", "HR, learning, and employee experience"),
            ("Information Technology", "Systems, data, and digital delivery"),
            ("Operations", "Service operations and branch support"),
            ("Finance", "Finance, billing, and reporting"),
            ("Customer Experience", "Member support and service quality"),
        ]
        depts = {}
        for name, desc in dept_specs:
            depts[name], _ = Department.objects.update_or_create(
                organization=org, name=name, defaults={"description": desc}
            )

        # Roles by level
        role_specs = [
            ("Chief Executive Officer", "Executive Office", JobRole.Level.EXECUTIVE),
            ("Head of People & Culture", "People & Culture", JobRole.Level.DIRECTOR),
            ("HR Business Partner", "People & Culture", JobRole.Level.MANAGER),
            ("Learning & Development Officer", "People & Culture", JobRole.Level.MID),
            ("IT Director", "Information Technology", JobRole.Level.DIRECTOR),
            ("Engineering Manager", "Information Technology", JobRole.Level.MANAGER),
            ("Senior Software Developer", "Information Technology", JobRole.Level.SENIOR),
            ("Data Analyst", "Information Technology", JobRole.Level.MID),
            ("IT Support Technician", "Information Technology", JobRole.Level.JUNIOR),
            ("Operations Manager", "Operations", JobRole.Level.MANAGER),
            ("Branch Operations Lead", "Operations", JobRole.Level.LEAD),
            ("Operations Officer", "Operations", JobRole.Level.MID),
            ("Finance Manager", "Finance", JobRole.Level.MANAGER),
            ("Accountant", "Finance", JobRole.Level.MID),
            ("Customer Experience Lead", "Customer Experience", JobRole.Level.LEAD),
            ("Customer Service Representative", "Customer Experience", JobRole.Level.JUNIOR),
        ]
        roles = {}
        for name, dept_name, level in role_specs:
            roles[name], _ = JobRole.objects.update_or_create(
                organization=org,
                name=name,
                department=depts[dept_name],
                defaults={"level": level},
            )

        today = timezone.localdate()

        # Users (demo logins + more)
        demo_password = (os.getenv("DEMO_ADMIN_PASSWORD") or "").strip()
        admin_email = (os.getenv("DEMO_ADMIN_EMAIL") or "admin@demo.com").strip().lower()
        if not demo_password:
            demo_password = "ChangeMe123!" if os.getenv("DEBUG", "False").lower() == "true" else ""
        if not demo_password:
            self.stdout.write(self.style.WARNING("SEED_DEMO is enabled but DEMO_ADMIN_PASSWORD is not set. Skipping demo user creation."))
            demo_password = None

        user_specs = [
            (admin_email, "Amina", "Ndlovu", True),
            ("manager@demo.com", "Tariro", "Moyo", False),
            ("employee@demo.com", "Kuda", "Dube", False),
            ("ceo@demo.com", "Farai", "Mutasa", False),
            ("it.director@demo.com", "Rudo", "Chikore", False),
            ("hr.head@demo.com", "Nyasha", "Gumbo", False),
            ("finance.manager@demo.com", "Tafadzwa", "Sibanda", False),
            ("ops.manager@demo.com", "Blessing", "Mpofu", False),
            ("senior.dev@demo.com", "Takudzwa", "Mare", False),
            ("support@demo.com", "Rufaro", "Ncube", False),
            ("cx.lead@demo.com", "Chipo", "Khumalo", False),
            ("analyst.hre@demo.com", "Tinashe", "Shumba", False),
        ]
        users = {}
        for email, first, last, is_staff in user_specs:
            email = email.lower().strip()
            user, created = User.objects.get_or_create(email=email, defaults={"first_name": first, "last_name": last, "is_staff": is_staff})
            user.first_name = first
            user.last_name = last
            user.is_staff = is_staff or user.is_staff
            user.is_active = True
            if created and demo_password:
                user.set_password(demo_password)
            elif created and not demo_password:
                user.set_unusable_password()
            user.save()
            users[email] = user

        # Employees across branches and levels
        # (email, emp_no, first, last, dept, role, location, hire_date, manager_email, status)
        admin_profile_email = admin_email
        emp_specs = [
            ("ceo@demo.com", "EMP-001", "Farai", "Mutasa", "Executive Office", "Chief Executive Officer", "Harare HQ", date(today.year - 8, 2, 10), None, EmployeeProfile.EmploymentStatus.ACTIVE),
            ("hr.head@demo.com", "EMP-002", "Nyasha", "Gumbo", "People & Culture", "Head of People & Culture", "Harare HQ", date(today.year - 6, 5, 3), "ceo@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            (admin_email, "EMP-003", "Amina", "Ndlovu", "People & Culture", "HR Business Partner", "Harare HQ", date(today.year - 4, 1, 15), "hr.head@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("it.director@demo.com", "EMP-004", "Rudo", "Chikore", "Information Technology", "IT Director", "Harare HQ", date(today.year - 7, 8, 20), "ceo@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("manager@demo.com", "EMP-005", "Tariro", "Moyo", "Information Technology", "Engineering Manager", "Harare HQ", date(today.year - 3, 3, 12), "it.director@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("senior.dev@demo.com", "EMP-006", "Takudzwa", "Mare", "Information Technology", "Senior Software Developer", "Harare HQ", date(today.year - 5, 6, 1), "manager@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("employee@demo.com", "EMP-007", "Kuda", "Dube", "Information Technology", "Data Analyst", "Harare HQ", today - timedelta(days=12), "manager@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("support@demo.com", "EMP-008", "Rufaro", "Ncube", "Information Technology", "IT Support Technician", "Bulawayo Branch", date(today.year - 1, 9, 5), "manager@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("ops.manager@demo.com", "EMP-009", "Blessing", "Mpofu", "Operations", "Operations Manager", "Bulawayo Branch", date(today.year - 5, 11, 2), "ceo@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("finance.manager@demo.com", "EMP-010", "Tafadzwa", "Sibanda", "Finance", "Finance Manager", "Harare HQ", date(today.year - 6, 4, 18), "ceo@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("cx.lead@demo.com", "EMP-011", "Chipo", "Khumalo", "Customer Experience", "Customer Experience Lead", "Mutare Branch", date(today.year - 2, 7, 9), "ops.manager@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
            ("analyst.hre@demo.com", "EMP-012", "Tinashe", "Shumba", "Finance", "Accountant", "Gweru Branch", date(today.year - 2, 2, 14), "finance.manager@demo.com", EmployeeProfile.EmploymentStatus.ACTIVE),
        ]

        profiles = {}
        for email, emp_no, first, last, dept, role, location, hire_date, manager_email, status in emp_specs:
            profile, _ = EmployeeProfile.objects.update_or_create(
                organization=org,
                email=email,
                defaults={
                    "user": users.get(email),
                    "employee_number": emp_no,
                    "first_name": first,
                    "last_name": last,
                    "department": depts[dept],
                    "job_role": roles[role],
                    "location": location,
                    "hire_date": hire_date,
                    "employment_status": status,
                    "bio": f"{role} based in {location}.",
                    "career_aspirations": "Grow impact and leadership capability.",
                },
            )
            profiles[email] = profile

        # set managers
        for email, _, _, _, _, _, _, _, manager_email, _ in emp_specs:
            if manager_email:
                profiles[email].manager = profiles[manager_email]
                profiles[email].save(update_fields=["manager"])

        # Memberships / roles
        membership_specs = [
            ("ceo@demo.com", Membership.Role.ADMIN),
            ("hr.head@demo.com", Membership.Role.HR),
            (admin_email, Membership.Role.ADMIN),
            ("it.director@demo.com", Membership.Role.ADMIN),
            ("manager@demo.com", Membership.Role.MANAGER),
            ("senior.dev@demo.com", Membership.Role.EMPLOYEE),
            ("employee@demo.com", Membership.Role.EMPLOYEE),
            ("support@demo.com", Membership.Role.EMPLOYEE),
            ("ops.manager@demo.com", Membership.Role.MANAGER),
            ("finance.manager@demo.com", Membership.Role.MANAGER),
            ("cx.lead@demo.com", Membership.Role.MANAGER),
            ("analyst.hre@demo.com", Membership.Role.EMPLOYEE),
        ]
        for email, role in membership_specs:
            Membership.objects.update_or_create(
                user=users[email],
                organization=org,
                defaults={"role": role, "employee_profile": profiles[email], "is_active": True},
            )

        # Skills catalog
        skill_specs = [
            ("Python", Skill.Category.TECHNICAL),
            ("SQL", Skill.Category.TECHNICAL),
            ("Power BI", Skill.Category.TECHNICAL),
            ("Django", Skill.Category.TECHNICAL),
            ("Cybersecurity Fundamentals", Skill.Category.TECHNICAL),
            ("Network Support", Skill.Category.TECHNICAL),
            ("Data Analysis", Skill.Category.TECHNICAL),
            ("Project Management", Skill.Category.LEADERSHIP),
            ("People Leadership", Skill.Category.LEADERSHIP),
            ("Coaching", Skill.Category.LEADERSHIP),
            ("Stakeholder Communication", Skill.Category.INTERPERSONAL),
            ("Customer Service", Skill.Category.OPERATIONS),
            ("Claims Processing", Skill.Category.OPERATIONS),
            ("Financial Reporting", Skill.Category.OPERATIONS),
            ("Policy Compliance", Skill.Category.COMPLIANCE),
            ("Recruitment", Skill.Category.OPERATIONS),
        ]
        skills = {}
        for name, cat in skill_specs:
            skills[name], _ = Skill.objects.update_or_create(organization=org, name=name, defaults={"category": cat})

        def add_skill(email, name, proficiency, years=None, primary=False):
            EmployeeSkill.objects.update_or_create(
                employee_profile=profiles[email], skill=skills[name],
                defaults={"proficiency": proficiency, "years_experience": years, "is_primary": primary},
            )

        add_skill("manager@demo.com", "Python", 4, Decimal("5.0"), True)
        add_skill("manager@demo.com", "Django", 4, Decimal("4.0"))
        add_skill("manager@demo.com", "People Leadership", 4, Decimal("3.0"))
        add_skill("manager@demo.com", "Project Management", 4, Decimal("4.0"))
        add_skill("senior.dev@demo.com", "Python", 5, Decimal("7.0"), True)
        add_skill("senior.dev@demo.com", "Django", 5, Decimal("6.0"))
        add_skill("senior.dev@demo.com", "SQL", 4, Decimal("6.0"))
        add_skill("employee@demo.com", "SQL", 3, Decimal("2.0"), True)
        add_skill("employee@demo.com", "Power BI", 3, Decimal("1.0"))
        add_skill("employee@demo.com", "Data Analysis", 3, Decimal("2.0"))
        add_skill("support@demo.com", "Network Support", 3, Decimal("2.0"), True)
        add_skill("support@demo.com", "Cybersecurity Fundamentals", 2, Decimal("1.0"))
        add_skill("support@demo.com", "Customer Service", 4, Decimal("3.0"))
        add_skill("admin@demo.com", "Recruitment", 4, Decimal("5.0"), True)
        add_skill("admin@demo.com", "Stakeholder Communication", 5, Decimal("6.0"))
        add_skill("admin@demo.com", "Policy Compliance", 4, Decimal("5.0"))
        add_skill("hr.head@demo.com", "People Leadership", 5, Decimal("8.0"), True)
        add_skill("hr.head@demo.com", "Coaching", 4, Decimal("7.0"))
        add_skill("finance.manager@demo.com", "Financial Reporting", 5, Decimal("8.0"), True)
        add_skill("finance.manager@demo.com", "Power BI", 3, Decimal("2.0"))
        add_skill("ops.manager@demo.com", "Project Management", 4, Decimal("6.0"), True)
        add_skill("ops.manager@demo.com", "Customer Service", 4, Decimal("7.0"))
        add_skill("cx.lead@demo.com", "Customer Service", 5, Decimal("5.0"), True)
        add_skill("cx.lead@demo.com", "Coaching", 3, Decimal("2.0"))
        add_skill("analyst.hre@demo.com", "Financial Reporting", 3, Decimal("2.0"), True)
        add_skill("analyst.hre@demo.com", "SQL", 3, Decimal("2.0"))

        # Education / certifications / projects
        Education.objects.update_or_create(employee_profile=profiles["employee@demo.com"], institution="University of Zimbabwe", qualification="BSc", defaults={"field_of_study": "Computer Science", "year_completed": 2023})
        Education.objects.update_or_create(employee_profile=profiles["senior.dev@demo.com"], institution="NUST", qualification="BSc", defaults={"field_of_study": "Software Engineering", "year_completed": 2018})
        Education.objects.update_or_create(employee_profile=profiles["admin@demo.com"], institution="Midlands State University", qualification="BCom", defaults={"field_of_study": "Human Resource Management", "year_completed": 2019})

        Certification.objects.update_or_create(employee_profile=profiles["senior.dev@demo.com"], name="Azure Developer Associate", defaults={"issuer": "Microsoft", "status": Certification.Status.ACTIVE, "issue_date": date(today.year - 1, 6, 1)})
        Certification.objects.update_or_create(employee_profile=profiles["manager@demo.com"], name="Azure Fundamentals", defaults={"issuer": "Microsoft", "status": Certification.Status.ACTIVE, "issue_date": date(today.year - 1, 3, 10)})
        Certification.objects.update_or_create(employee_profile=profiles["support@demo.com"], name="CompTIA Network+", defaults={"issuer": "CompTIA", "status": Certification.Status.ACTIVE, "issue_date": date(today.year - 1, 1, 20)})
        Certification.objects.update_or_create(employee_profile=profiles["admin@demo.com"], name="HR Compliance Certificate", defaults={"issuer": "Local HR Institute", "status": Certification.Status.ACTIVE, "issue_date": date(today.year - 2, 9, 1)})

        ProjectContribution.objects.update_or_create(employee_profile=profiles["senior.dev@demo.com"], title="Member Portal Upgrade", defaults={"description": "Led backend delivery for member self-service portal.", "outcomes": "Reduced support tickets by 18%.", "start_date": date(today.year - 1, 1, 1), "end_date": date(today.year - 1, 8, 1)})
        ProjectContribution.objects.update_or_create(employee_profile=profiles["manager@demo.com"], title="Project Voyager Data Pipeline", defaults={"description": "Built reporting pipelines and dashboards for leadership.", "outcomes": "Improved reporting turnaround from weekly to daily.", "start_date": date(today.year - 1, 2, 1), "end_date": date(today.year - 1, 10, 1)})
        ProjectContribution.objects.update_or_create(employee_profile=profiles["cx.lead@demo.com"], title="Branch Service Standards Rollout", defaults={"description": "Rolled out service scripts and quality checks across Mutare branch.", "outcomes": "Improved customer satisfaction scores.", "start_date": date(today.year, 1, 10)})

        # Onboarding pathways
        it_pathway, _ = OnboardingPathway.objects.update_or_create(
            organization=org, name="IT New Hire Onboarding",
            defaults={"department": depts["Information Technology"], "job_role": roles["Data Analyst"], "is_default": True, "location": "All branches", "description": "Core IT onboarding for new hires."},
        )
        hr_pathway, _ = OnboardingPathway.objects.update_or_create(
            organization=org, name="People & Culture Onboarding",
            defaults={"department": depts["People & Culture"], "job_role": roles["HR Business Partner"], "is_default": False, "location": "Harare HQ", "description": "Onboarding for HR team members."},
        )
        ops_pathway, _ = OnboardingPathway.objects.update_or_create(
            organization=org, name="Branch Operations Onboarding",
            defaults={"department": depts["Operations"], "job_role": roles["Operations Officer"], "is_default": False, "location": "Bulawayo Branch", "description": "Onboarding for branch operations staff."},
        )

        def seed_tasks(pathway, tasks):
            for i, (title, ttype, days, mandatory, evidence, signoff) in enumerate(tasks):
                OnboardingTask.objects.update_or_create(
                    pathway=pathway, title=title,
                    defaults={"task_type": ttype, "due_days_from_start": days, "is_mandatory": mandatory, "requires_evidence": evidence, "requires_signoff": signoff, "order": i},
                )

        seed_tasks(it_pathway, [
            ("Sign code of conduct and policies", OnboardingTask.TaskType.POLICY, 1, True, False, False),
            ("Complete security and data privacy training", OnboardingTask.TaskType.COMPLIANCE, 3, True, True, True),
            ("Set up systems access (email, VPN, BI tools)", OnboardingTask.TaskType.SYSTEM_ACCESS, 2, True, False, True),
            ("Review IT SOPs and support workflows", OnboardingTask.TaskType.SOP, 5, True, False, False),
            ("Meet the team and culture orientation", OnboardingTask.TaskType.CULTURE, 7, False, False, False),
            ("Complete role competency checklist", OnboardingTask.TaskType.COMPETENCY, 14, True, True, True),
        ])
        seed_tasks(hr_pathway, [
            ("Complete HR policy and confidentiality training", OnboardingTask.TaskType.POLICY, 2, True, True, True),
            ("Review recruitment and onboarding SOPs", OnboardingTask.TaskType.SOP, 5, True, False, False),
            ("Shadow employee relations process", OnboardingTask.TaskType.COMPETENCY, 10, True, False, True),
        ])
        seed_tasks(ops_pathway, [
            ("Branch safety and compliance briefing", OnboardingTask.TaskType.COMPLIANCE, 2, True, True, True),
            ("Customer service standards training", OnboardingTask.TaskType.SOP, 4, True, False, False),
            ("System access for branch operations", OnboardingTask.TaskType.SYSTEM_ACCESS, 2, True, False, True),
        ])

        # Assignments
        a1, _ = OnboardingAssignment.objects.update_or_create(
            organization=org, employee_profile=profiles["employee@demo.com"], pathway=it_pathway,
            defaults={"assigned_by": users["admin@demo.com"], "start_date": today - timedelta(days=10), "due_date": today + timedelta(days=20), "status": OnboardingAssignment.Status.IN_PROGRESS},
        )
        a2, _ = OnboardingAssignment.objects.update_or_create(
            organization=org, employee_profile=profiles["support@demo.com"], pathway=it_pathway,
            defaults={"assigned_by": users["admin@demo.com"], "start_date": today - timedelta(days=30), "due_date": today - timedelta(days=2), "status": OnboardingAssignment.Status.COMPLETED, "completed_at": timezone.now() - timedelta(days=3)},
        )
        a3, _ = OnboardingAssignment.objects.update_or_create(
            organization=org, employee_profile=profiles["analyst.hre@demo.com"], pathway=ops_pathway,
            defaults={"assigned_by": users["admin@demo.com"], "start_date": today - timedelta(days=3), "due_date": today + timedelta(days=12), "status": OnboardingAssignment.Status.NOT_STARTED},
        )

        def ensure_completions(assignment):
            for task in assignment.pathway.tasks.all():
                OnboardingTaskCompletion.objects.get_or_create(assignment=assignment, task=task)

        for a in [a1, a2, a3]:
            ensure_completions(a)

        # mark some completions
        for comp in a1.task_completions.select_related("task").order_by("task__order")[:2]:
            comp.status = OnboardingTaskCompletion.Status.COMPLETED
            comp.completed_at = timezone.now() - timedelta(days=5)
            comp.completed_by = users["employee@demo.com"]
            comp.notes = "Completed"
            comp.save()
        # a2 fully completed
        for comp in a2.task_completions.select_related("task").all():
            comp.status = OnboardingTaskCompletion.Status.COMPLETED
            comp.completed_at = timezone.now() - timedelta(days=5)
            comp.completed_by = users["support@demo.com"]
            if comp.task.requires_evidence:
                comp.evidence_url = "https://example.com/evidence/onboarding"
            if comp.task.requires_signoff:
                comp.signed_off_by = users["manager@demo.com"]
                comp.signed_off_at = timezone.now() - timedelta(days=4)
                comp.signoff_notes = "Verified"
            comp.save()

        # Company objectives (OKR alignment)
        obj1, _ = Objective.objects.update_or_create(
            organization=org, title="Improve service delivery across all branches",
            defaults={"description": "Raise service quality and reduce turnaround times.", "owner_department": depts["Operations"], "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "status": Objective.Status.ACTIVE},
        )
        obj2, _ = Objective.objects.update_or_create(
            organization=org, title="Build a data-driven culture",
            defaults={"description": "Strengthen reporting, analytics, and decision support.", "owner_department": depts["Information Technology"], "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "status": Objective.Status.ACTIVE},
        )
        obj3, _ = Objective.objects.update_or_create(
            organization=org, title="Strengthen people capability and leadership",
            defaults={"description": "Grow manager capability and employee career progression.", "owner_department": depts["People & Culture"], "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "status": Objective.Status.ACTIVE},
        )

        # Development plans and goals
        plan1, _ = DevelopmentPlan.objects.update_or_create(
            organization=org, employee_profile=profiles["employee@demo.com"], title="2026 Growth Plan",
            defaults={"status": DevelopmentPlan.Status.ACTIVE, "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "summary": "Build analytics and reporting capability."},
        )
        plan2, _ = DevelopmentPlan.objects.update_or_create(
            organization=org, employee_profile=profiles["support@demo.com"], title="2026 Technical Progression Plan",
            defaults={"status": DevelopmentPlan.Status.ACTIVE, "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "summary": "Strengthen infrastructure and security skills."},
        )
        plan3, _ = DevelopmentPlan.objects.update_or_create(
            organization=org, employee_profile=profiles["manager@demo.com"], title="Leadership Development Plan",
            defaults={"status": DevelopmentPlan.Status.ACTIVE, "period_start": date(today.year, 1, 1), "period_end": date(today.year, 12, 31), "summary": "Grow leadership and delivery management capability."},
        )

        g1, _ = Goal.objects.update_or_create(plan=plan1, title="Achieve Power BI certification", defaults={"objective": obj2, "goal_type": Goal.GoalType.ANNUAL, "status": Goal.Status.IN_PROGRESS, "progress_percent": 45, "target_date": date(today.year, 9, 30)})
        Goal.objects.update_or_create(plan=plan1, title="Lead one reporting automation project", defaults={"objective": obj2, "goal_type": Goal.GoalType.COMPETENCY, "status": Goal.Status.NOT_STARTED, "progress_percent": 10, "target_date": date(today.year, 11, 30)})
        Goal.objects.update_or_create(plan=plan2, title="Complete cybersecurity fundamentals certification", defaults={"objective": obj1, "goal_type": Goal.GoalType.ANNUAL, "status": Goal.Status.IN_PROGRESS, "progress_percent": 60, "target_date": date(today.year, 8, 30)})
        Goal.objects.update_or_create(plan=plan3, title="Improve team onboarding time-to-productivity", defaults={"objective": obj3, "goal_type": Goal.GoalType.LEADERSHIP, "status": Goal.Status.IN_PROGRESS, "progress_percent": 55, "target_date": date(today.year, 10, 31)})
        Goal.objects.update_or_create(plan=plan3, title="Run monthly coaching check-ins with direct reports", defaults={"objective": obj3, "goal_type": Goal.GoalType.LEADERSHIP, "status": Goal.Status.COMPLETED, "progress_percent": 100, "target_date": date(today.year, 6, 30)})

        # Check-ins (continuous feedback / manager enablement)
        CheckIn.objects.update_or_create(
            organization=org, employee_profile=profiles["employee@demo.com"], scheduled_for=today - timedelta(days=7),
            defaults={"manager": profiles["manager@demo.com"], "status": CheckIn.Status.COMPLETED, "employee_summary": "Settling into the team and learning reporting tools.", "manager_summary": "Good progress. Focus next on Power BI practice.", "wins": "Completed first dashboard draft.", "blockers": "Needs access to one data source.", "next_steps": "Pair with senior developer on data model."},
        )
        CheckIn.objects.update_or_create(
            organization=org, employee_profile=profiles["support@demo.com"], scheduled_for=today + timedelta(days=7),
            defaults={"manager": profiles["manager@demo.com"], "status": CheckIn.Status.SCHEDULED, "employee_summary": "", "manager_summary": "", "wins": "", "blockers": "", "next_steps": "Review security certification progress."},
        )
        CheckIn.objects.update_or_create(
            organization=org, employee_profile=profiles["senior.dev@demo.com"], scheduled_for=today - timedelta(days=14),
            defaults={"manager": profiles["manager@demo.com"], "status": CheckIn.Status.COMPLETED, "employee_summary": "Project delivery on track.", "manager_summary": "Strong ownership and mentoring.", "wins": "Closed key portal defects.", "blockers": "None.", "next_steps": "Support onboarding for new analyst."},
        )

        # Feedback requests (continuous/peer feedback)
        FeedbackRequest.objects.update_or_create(
            organization=org, employee_profile=profiles["employee@demo.com"], reviewer=profiles["senior.dev@demo.com"],
            defaults={"requested_by": users["manager@demo.com"], "question": "How has Kuda contributed to the reporting work and where can he improve?", "status": FeedbackRequest.Status.SUBMITTED, "response_text": "Kuda learns quickly and asks good questions. Next step is to be more proactive in sharing progress updates.", "submitted_at": timezone.now() - timedelta(days=3)},
        )
        FeedbackRequest.objects.update_or_create(
            organization=org, employee_profile=profiles["manager@demo.com"], reviewer=profiles["admin@demo.com"],
            defaults={"requested_by": users["it.director@demo.com"], "question": "What support does Tariro need to keep improving as a people manager?", "status": FeedbackRequest.Status.PENDING, "response_text": ""},
        )

        # Training activities (ROI)
        TrainingActivity.objects.update_or_create(
            organization=org, employee_profile=profiles["employee@demo.com"], title="Power BI Fundamentals",
            defaults={"plan": plan1, "goal": g1, "activity_type": TrainingActivity.ActivityType.COURSE, "provider": "Microsoft Learn", "cost": Decimal("250.00"), "currency": "USD", "status": TrainingActivity.Status.COMPLETED, "outcome_rating": 4, "outcome_notes": "Improved reporting speed for team dashboards.", "start_date": date(today.year, 2, 1), "end_date": date(today.year, 2, 15)},
        )
        TrainingActivity.objects.update_or_create(
            organization=org, employee_profile=profiles["support@demo.com"], title="Network Security Bootcamp",
            defaults={"plan": plan2, "activity_type": TrainingActivity.ActivityType.WORKSHOP, "provider": "Internal IT", "cost": Decimal("400.00"), "currency": "USD", "status": TrainingActivity.Status.COMPLETED, "outcome_rating": 5, "outcome_notes": "Reduced incident resolution time.", "start_date": date(today.year, 1, 10), "end_date": date(today.year, 1, 12)},
        )
        TrainingActivity.objects.update_or_create(
            organization=org, employee_profile=profiles["manager@demo.com"], title="Leadership Essentials",
            defaults={"plan": plan3, "activity_type": TrainingActivity.ActivityType.WORKSHOP, "provider": "Internal L&D", "cost": Decimal("500.00"), "currency": "USD", "status": TrainingActivity.Status.COMPLETED, "outcome_rating": 5, "outcome_notes": "Improved coaching and delivery confidence.", "start_date": date(today.year, 3, 5), "end_date": date(today.year, 3, 6)},
        )
        TrainingActivity.objects.update_or_create(
            organization=org, employee_profile=profiles["cx.lead@demo.com"], title="Customer Experience Excellence",
            defaults={"activity_type": TrainingActivity.ActivityType.COURSE, "provider": "Service Academy", "cost": Decimal("300.00"), "currency": "USD", "status": TrainingActivity.Status.IN_PROGRESS, "outcome_rating": None, "outcome_notes": "", "start_date": date(today.year, 4, 1)},
        )

        # Recognition / milestones
        Recognition.objects.update_or_create(
            organization=org, recipient=profiles["manager@demo.com"], title="Outstanding Project Delivery",
            defaults={"recognition_type": Recognition.RecognitionType.AWARD, "message": "Delivered Project Voyager data pipeline ahead of schedule.", "given_by": users["admin@demo.com"], "is_public": True},
        )
        Recognition.objects.update_or_create(
            organization=org, recipient=profiles["senior.dev@demo.com"], title="Engineering Excellence",
            defaults={"recognition_type": Recognition.RecognitionType.KUDOS, "message": "Consistently high-quality delivery and mentorship.", "given_by": users["manager@demo.com"], "is_public": True},
        )
        Recognition.objects.update_or_create(
            organization=org, recipient=profiles["cx.lead@demo.com"], title="Customer Champion",
            defaults={"recognition_type": Recognition.RecognitionType.AWARD, "message": "Led the Mutare branch service improvement initiative.", "given_by": users["ops.manager@demo.com"], "is_public": True},
        )

        Milestone.objects.update_or_create(organization=org, employee_profile=profiles["admin@demo.com"], title="4 Year Work Anniversary", defaults={"milestone_type": Milestone.MilestoneType.ANNIVERSARY, "occurred_on": today - timedelta(days=20), "recognized": True})
        Milestone.objects.update_or_create(organization=org, employee_profile=profiles["support@demo.com"], title="Onboarding Completed", defaults={"milestone_type": Milestone.MilestoneType.SERVICE, "occurred_on": today - timedelta(days=3), "recognized": True})
        Milestone.objects.update_or_create(organization=org, employee_profile=profiles["senior.dev@demo.com"], title="Azure Developer Associate Certification", defaults={"milestone_type": Milestone.MilestoneType.CERTIFICATION, "occurred_on": date(today.year - 1, 6, 1), "recognized": True})

        self.stdout.write(self.style.SUCCESS(f"Demo data seeded for org '{org.name}' ({org.slug})."))
        self.stdout.write(f"Demo admin: {admin_email}")
        self.stdout.write("Demo users were created/updated. Use the credentials configured in secrets/backend.env.")

