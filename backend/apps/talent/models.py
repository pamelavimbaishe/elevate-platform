from django.db import models

from apps.core.models import OrganizationScopedModel, TimeStampedModel


class Skill(OrganizationScopedModel):
    class Category(models.TextChoices):
        TECHNICAL = "TECHNICAL", "Technical"
        CLINICAL = "CLINICAL", "Clinical"
        LEADERSHIP = "LEADERSHIP", "Leadership"
        COMPLIANCE = "COMPLIANCE", "Compliance"
        OPERATIONS = "OPERATIONS", "Operations"
        INTERPERSONAL = "INTERPERSONAL", "Interpersonal"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=120)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.OTHER)
    description = models.TextField(blank=True)

    class Meta:
        unique_together = ("organization", "name")
        ordering = ["name"]

    def __str__(self):
        return self.name


class EmployeeProfile(OrganizationScopedModel):
    class EmploymentStatus(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        ON_LEAVE = "ON_LEAVE", "On Leave"
        CONTRACT = "CONTRACT", "Contract"
        OFFBOARDING = "OFFBOARDING", "Offboarding"
        INACTIVE = "INACTIVE", "Inactive"

    user = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="employee_profiles")
    employee_number = models.CharField(max_length=60, blank=True)
    first_name = models.CharField(max_length=120)
    last_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    department = models.ForeignKey("organizations.Department", null=True, blank=True, on_delete=models.SET_NULL, related_name="employees")
    job_role = models.ForeignKey("organizations.JobRole", null=True, blank=True, on_delete=models.SET_NULL, related_name="employees")
    manager = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="direct_reports")
    location = models.CharField(max_length=120, blank=True)
    hire_date = models.DateField(null=True, blank=True)
    employment_status = models.CharField(max_length=20, choices=EmploymentStatus.choices, default=EmploymentStatus.ACTIVE)
    bio = models.TextField(blank=True)
    career_aspirations = models.TextField(blank=True)

    class Meta:
        ordering = ["first_name", "last_name"]
        indexes = [models.Index(fields=["organization", "email"]), models.Index(fields=["organization", "department"])]

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()


class EmployeeSkill(TimeStampedModel):
    class Proficiency(models.IntegerChoices):
        BEGINNER = 1, "Beginner"
        BASIC = 2, "Basic"
        INTERMEDIATE = 3, "Intermediate"
        ADVANCED = 4, "Advanced"
        EXPERT = 5, "Expert"

    employee_profile = models.ForeignKey(EmployeeProfile, on_delete=models.CASCADE, related_name="skills")
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name="employee_skills")
    proficiency = models.IntegerField(choices=Proficiency.choices, default=Proficiency.INTERMEDIATE)
    years_experience = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)
    is_primary = models.BooleanField(default=False)

    class Meta:
        unique_together = ("employee_profile", "skill")
        ordering = ["-proficiency", "skill__name"]


class Education(TimeStampedModel):
    employee_profile = models.ForeignKey(EmployeeProfile, on_delete=models.CASCADE, related_name="education")
    institution = models.CharField(max_length=200)
    qualification = models.CharField(max_length=200)
    field_of_study = models.CharField(max_length=200, blank=True)
    year_completed = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ["-year_completed"]


class Certification(TimeStampedModel):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        EXPIRED = "EXPIRED", "Expired"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"

    employee_profile = models.ForeignKey(EmployeeProfile, on_delete=models.CASCADE, related_name="certifications")
    name = models.CharField(max_length=200)
    issuer = models.CharField(max_length=200, blank=True)
    issue_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    credential_id = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["-issue_date"]


class ProjectContribution(TimeStampedModel):
    employee_profile = models.ForeignKey(EmployeeProfile, on_delete=models.CASCADE, related_name="projects")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    department = models.ForeignKey("organizations.Department", null=True, blank=True, on_delete=models.SET_NULL)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    outcomes = models.TextField(blank=True)

    class Meta:
        ordering = ["-start_date"]
