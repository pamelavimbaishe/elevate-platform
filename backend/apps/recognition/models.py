from django.db import models

from apps.core.models import OrganizationScopedModel


class Recognition(OrganizationScopedModel):
    class RecognitionType(models.TextChoices):
        KUDOS = "KUDOS", "Kudos"
        AWARD = "AWARD", "Award"
        MILESTONE = "MILESTONE", "Milestone"
        ACHIEVEMENT = "ACHIEVEMENT", "Achievement"

    recipient = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="recognitions_received")
    given_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="recognitions_given")
    recognition_type = models.CharField(max_length=20, choices=RecognitionType.choices, default=RecognitionType.KUDOS)
    title = models.CharField(max_length=200)
    message = models.TextField(blank=True)
    is_public = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]


class Milestone(OrganizationScopedModel):
    class MilestoneType(models.TextChoices):
        ANNIVERSARY = "ANNIVERSARY", "Work Anniversary"
        CERTIFICATION = "CERTIFICATION", "Certification"
        PROJECT = "PROJECT", "Project Contribution"
        PERFORMANCE = "PERFORMANCE", "Performance"
        SERVICE = "SERVICE", "Years of Service"

    employee_profile = models.ForeignKey("talent.EmployeeProfile", on_delete=models.CASCADE, related_name="milestones")
    milestone_type = models.CharField(max_length=20, choices=MilestoneType.choices)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    occurred_on = models.DateField()
    recognized = models.BooleanField(default=False)

    class Meta:
        ordering = ["-occurred_on"]
