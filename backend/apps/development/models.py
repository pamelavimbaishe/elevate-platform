from django.db import models

from apps.core.models import OrganizationScopedModel, TimeStampedModel


class DevelopmentPlan(OrganizationScopedModel):
    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="development_plans")
    title = models.CharField(max_length=200)
    period_start = models.DateField(null=True, blank=True)
    period_end = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    summary = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} ({self.employee_profile})"


class Objective(OrganizationScopedModel):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        ARCHIVED = "ARCHIVED", "Archived"

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    owner_department = models.ForeignKey("organizations.Department", null=True, blank=True, on_delete=models.SET_NULL, related_name="objectives")
    period_start = models.DateField(null=True, blank=True)
    period_end = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class Goal(TimeStampedModel):
    class GoalType(models.TextChoices):
        ANNUAL = "ANNUAL", "Annual"
        FIVE_YEAR = "FIVE_YEAR", "Five Year"
        COMPETENCY = "COMPETENCY", "Competency"
        LEADERSHIP = "LEADERSHIP", "Leadership"
        PERSONAL = "PERSONAL", "Personal"

    class Status(models.TextChoices):
        NOT_STARTED = "NOT_STARTED", "Not Started"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        DEFERRED = "DEFERRED", "Deferred"

    plan = models.ForeignKey(DevelopmentPlan, on_delete=models.CASCADE, related_name="goals")
    objective = models.ForeignKey(Objective, null=True, blank=True, on_delete=models.SET_NULL, related_name="goals")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    goal_type = models.CharField(max_length=20, choices=GoalType.choices, default=GoalType.ANNUAL)
    target_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NOT_STARTED)
    progress_percent = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-created_at"]


class TrainingActivity(OrganizationScopedModel):
    class ActivityType(models.TextChoices):
        COURSE = "COURSE", "Course"
        CERTIFICATION = "CERTIFICATION", "Certification"
        CONFERENCE = "CONFERENCE", "Conference"
        DEGREE = "DEGREE", "Degree"
        WORKSHOP = "WORKSHOP", "Workshop"
        MENTORSHIP = "MENTORSHIP", "Mentorship"
        ON_THE_JOB = "ON_THE_JOB", "On-the-job"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        PLANNED = "PLANNED", "Planned"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="training_activities")
    plan = models.ForeignKey(DevelopmentPlan, null=True, blank=True, on_delete=models.SET_NULL, related_name="training_activities")
    goal = models.ForeignKey(Goal, null=True, blank=True, on_delete=models.SET_NULL, related_name="training_activities")
    title = models.CharField(max_length=200)
    activity_type = models.CharField(max_length=20, choices=ActivityType.choices, default=ActivityType.COURSE)
    provider = models.CharField(max_length=200, blank=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency = models.CharField(max_length=10, default="USD")
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PLANNED)
    outcome_notes = models.TextField(blank=True)
    outcome_rating = models.PositiveIntegerField(null=True, blank=True)  # 1-5 impact/outcome rating

    class Meta:
        ordering = ["-start_date", "-created_at"]


class Mentorship(OrganizationScopedModel):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    mentor = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="menteeships")
    mentee = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="mentorships")
    focus_area = models.CharField(max_length=200)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]


class CheckIn(OrganizationScopedModel):
    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="checkins")
    manager = models.ForeignKey("talent.EmployeeProfile", null=True, blank=True, on_delete=models.SET_NULL, related_name="manager_checkins")
    scheduled_for = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    employee_summary = models.TextField(blank=True)
    manager_summary = models.TextField(blank=True)
    wins = models.TextField(blank=True)
    blockers = models.TextField(blank=True)
    next_steps = models.TextField(blank=True)

    class Meta:
        ordering = ["-scheduled_for", "-created_at"]

    def __str__(self):
        return f"Check-in {self.employee_profile} {self.scheduled_for}"


class FeedbackRequest(OrganizationScopedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SUBMITTED = "SUBMITTED", "Submitted"
        DECLINED = "DECLINED", "Declined"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="feedback_requests")
    requested_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="feedback_requests_made")
    reviewer = models.ForeignKey("talent.EmployeeProfile", null=True, blank=True, on_delete=models.SET_NULL, related_name="feedback_requests_to_review")
    reviewer_email = models.EmailField(blank=True)
    question = models.CharField(max_length=300, default="What feedback do you have to support this person's growth?")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    response_text = models.TextField(blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Feedback for {self.employee_profile}"


