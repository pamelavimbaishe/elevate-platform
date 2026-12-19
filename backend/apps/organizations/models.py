from django.db import models

from apps.core.models import TimeStampedModel


class Organization(TimeStampedModel):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=100, unique=True)
    logo_url = models.URLField(blank=True)
    industry = models.CharField(max_length=120, blank=True)
    settings = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Department(TimeStampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="departments")
    name = models.CharField(max_length=160)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="children")
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]
        unique_together = ("organization", "name")

    def __str__(self):
        return f"{self.name} ({self.organization.slug})"


class JobRole(TimeStampedModel):
    class Level(models.TextChoices):
        INTERN = "INTERN", "Intern"
        JUNIOR = "JUNIOR", "Junior"
        MID = "MID", "Mid"
        SENIOR = "SENIOR", "Senior"
        LEAD = "LEAD", "Lead"
        MANAGER = "MANAGER", "Manager"
        DIRECTOR = "DIRECTOR", "Director"
        EXECUTIVE = "EXECUTIVE", "Executive"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="job_roles")
    name = models.CharField(max_length=160)
    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.SET_NULL, related_name="job_roles")
    level = models.CharField(max_length=20, choices=Level.choices, default=Level.MID)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]
        unique_together = ("organization", "name", "department")

    def __str__(self):
        return self.name
