from django.db import models
from django.utils import timezone

from apps.core.models import OrganizationScopedModel, TimeStampedModel


class OnboardingPathway(OrganizationScopedModel):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    department = models.ForeignKey("organizations.Department", null=True, blank=True, on_delete=models.SET_NULL, related_name="pathways")
    job_role = models.ForeignKey("organizations.JobRole", null=True, blank=True, on_delete=models.SET_NULL, related_name="pathways")
    location = models.CharField(max_length=120, blank=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class OnboardingTask(TimeStampedModel):
    class TaskType(models.TextChoices):
        POLICY = "POLICY", "Policy"
        SOP = "SOP", "SOP"
        SYSTEM_ACCESS = "SYSTEM_ACCESS", "System Access"
        COMPLIANCE = "COMPLIANCE", "Compliance"
        CULTURE = "CULTURE", "Culture"
        COMPETENCY = "COMPETENCY", "Competency"
        OTHER = "OTHER", "Other"

    pathway = models.ForeignKey(OnboardingPathway, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    task_type = models.CharField(max_length=30, choices=TaskType.choices, default=TaskType.OTHER)
    is_mandatory = models.BooleanField(default=True)
    requires_evidence = models.BooleanField(default=False)
    requires_signoff = models.BooleanField(default=False)
    due_days_from_start = models.PositiveIntegerField(default=7)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "created_at"]

    def __str__(self):
        return self.title


class OnboardingAssignment(OrganizationScopedModel):
    class Status(models.TextChoices):
        NOT_STARTED = "NOT_STARTED", "Not Started"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        OVERDUE = "OVERDUE", "Overdue"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="onboarding_assignments")
    pathway = models.ForeignKey(OnboardingPathway, on_delete=models.PROTECT, related_name="assignments")
    assigned_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="assigned_onboardings")
    start_date = models.DateField(default=timezone.localdate)
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NOT_STARTED)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def progress_percent(self):
        total = self.pathway.tasks.count()
        if total == 0:
            return 0
        done = self.task_completions.filter(status=OnboardingTaskCompletion.Status.COMPLETED).count()
        return int((done / total) * 100)


class OnboardingTaskCompletion(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        BLOCKED = "BLOCKED", "Blocked"

    assignment = models.ForeignKey(OnboardingAssignment, on_delete=models.CASCADE, related_name="task_completions")
    task = models.ForeignKey(OnboardingTask, on_delete=models.CASCADE, related_name="completions")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    completed_at = models.DateTimeField(null=True, blank=True)
    completed_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="completed_onboarding_tasks")
    notes = models.TextField(blank=True)
    evidence_url = models.URLField(blank=True)
    signed_off_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="signedoff_onboarding_tasks")
    signed_off_at = models.DateTimeField(null=True, blank=True)
    signoff_notes = models.TextField(blank=True)

    class Meta:
        unique_together = ("assignment", "task")
        ordering = ["task__order"]

    @property
    def is_signed_off(self):
        return self.signed_off_at is not None
