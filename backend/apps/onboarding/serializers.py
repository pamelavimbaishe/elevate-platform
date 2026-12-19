from django.utils import timezone
from rest_framework import serializers

from .models import OnboardingAssignment, OnboardingPathway, OnboardingTask, OnboardingTaskCompletion


class OnboardingTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = OnboardingTask
        fields = [
            "id",
            "pathway",
            "title",
            "description",
            "task_type",
            "is_mandatory",
            "requires_evidence",
            "requires_signoff",
            "due_days_from_start",
            "order",
        ]
        read_only_fields = ["id"]


class OnboardingPathwaySerializer(serializers.ModelSerializer):
    tasks = OnboardingTaskSerializer(many=True, read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True)
    job_role_name = serializers.CharField(source="job_role.name", read_only=True)

    class Meta:
        model = OnboardingPathway
        fields = [
            "id",
            "organization",
            "name",
            "description",
            "department",
            "department_name",
            "job_role",
            "job_role_name",
            "location",
            "is_default",
            "is_active",
            "tasks",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]


class OnboardingTaskCompletionSerializer(serializers.ModelSerializer):
    task_title = serializers.CharField(source="task.title", read_only=True)
    task_type = serializers.CharField(source="task.task_type", read_only=True)
    is_mandatory = serializers.BooleanField(source="task.is_mandatory", read_only=True)
    requires_evidence = serializers.BooleanField(source="task.requires_evidence", read_only=True)
    requires_signoff = serializers.BooleanField(source="task.requires_signoff", read_only=True)
    completed_by_name = serializers.CharField(source="completed_by.full_name", read_only=True)
    signed_off_by_name = serializers.CharField(source="signed_off_by.full_name", read_only=True)

    class Meta:
        model = OnboardingTaskCompletion
        fields = [
            "id",
            "assignment",
            "task",
            "task_title",
            "task_type",
            "is_mandatory",
            "requires_evidence",
            "requires_signoff",
            "status",
            "completed_at",
            "completed_by",
            "completed_by_name",
            "notes",
            "evidence_url",
            "signed_off_by",
            "signed_off_by_name",
            "signed_off_at",
            "signoff_notes",
        ]
        read_only_fields = ["id", "completed_at", "completed_by", "signed_off_by", "signed_off_at"]


class OnboardingAssignmentSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)
    pathway_name = serializers.CharField(source="pathway.name", read_only=True)
    progress_percent = serializers.SerializerMethodField()
    task_completions = OnboardingTaskCompletionSerializer(many=True, read_only=True)

    class Meta:
        model = OnboardingAssignment
        fields = [
            "id",
            "organization",
            "employee_profile",
            "employee_name",
            "pathway",
            "pathway_name",
            "assigned_by",
            "start_date",
            "due_date",
            "status",
            "completed_at",
            "progress_percent",
            "task_completions",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "assigned_by", "completed_at", "created_at"]

    def get_progress_percent(self, obj):
        return obj.progress_percent()


class CompleteTaskSerializer(serializers.Serializer):
    task_id = serializers.UUIDField()
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    evidence_url = serializers.CharField(required=False, allow_blank=True, default="")


class SignoffTaskSerializer(serializers.Serializer):
    task_id = serializers.UUIDField()
    signoff_notes = serializers.CharField(required=False, allow_blank=True, default="")
