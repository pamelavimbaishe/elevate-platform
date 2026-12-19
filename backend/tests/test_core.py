import pytest
from django.utils import timezone

from apps.accounts.models import Membership, User
from apps.onboarding.models import OnboardingAssignment, OnboardingPathway, OnboardingTask, OnboardingTaskCompletion
from apps.organizations.models import Department, JobRole, Organization
from apps.talent.models import EmployeeProfile, EmployeeSkill, Skill


@pytest.fixture
def org(db):
    return Organization.objects.create(name="Acme Health", slug="acme-health")


@pytest.fixture
def department(org):
    return Department.objects.create(organization=org, name="IT")


@pytest.fixture
def job_role(org, department):
    return JobRole.objects.create(organization=org, name="Analyst", department=department)


@pytest.fixture
def admin_user(db):
    return User.objects.create_user(email="admin@acme.com", password="pass12345", first_name="Admin")


@pytest.fixture
def membership(admin_user, org):
    return Membership.objects.create(user=admin_user, organization=org, role=Membership.Role.ADMIN)


@pytest.fixture
def employee_profile(org, department, job_role):
    return EmployeeProfile.objects.create(
        organization=org,
        first_name="Jane",
        last_name="Doe",
        email="jane@acme.com",
        department=department,
        job_role=job_role,
        hire_date=timezone.localdate(),
    )


@pytest.mark.django_db
def test_organization_scoping(org):
    other = Organization.objects.create(name="Other", slug="other")
    Department.objects.create(organization=org, name="HR")
    Department.objects.create(organization=other, name="HR")
    assert Department.objects.filter(organization=org).count() == 1
    assert Department.objects.filter(organization=other).count() == 1


@pytest.mark.django_db
def test_onboarding_progress(org, employee_profile, admin_user):
    pathway = OnboardingPathway.objects.create(organization=org, name="IT Onboarding")
    t1 = OnboardingTask.objects.create(pathway=pathway, title="Policy", order=1)
    t2 = OnboardingTask.objects.create(pathway=pathway, title="SOP", order=2)
    assignment = OnboardingAssignment.objects.create(organization=org, employee_profile=employee_profile, pathway=pathway)
    OnboardingTaskCompletion.objects.create(assignment=assignment, task=t1, status=OnboardingTaskCompletion.Status.COMPLETED)
    OnboardingTaskCompletion.objects.create(assignment=assignment, task=t2, status=OnboardingTaskCompletion.Status.PENDING)
    assert assignment.progress_percent() == 50


@pytest.mark.django_db
def test_skill_search_data(org, employee_profile):
    skill = Skill.objects.create(organization=org, name="SQL", category=Skill.Category.TECHNICAL)
    EmployeeSkill.objects.create(employee_profile=employee_profile, skill=skill, proficiency=4)
    assert EmployeeSkill.objects.filter(skill__name="SQL", employee_profile__organization=org).count() == 1
