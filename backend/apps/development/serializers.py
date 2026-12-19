from rest_framework import serializers

from .models import CheckIn, DevelopmentPlan, FeedbackRequest, Goal, Mentorship, Objective, TrainingActivity


class GoalSerializer(serializers.ModelSerializer):
    objective_title = serializers.CharField(source="objective.title", read_only=True, default=None)

    class Meta:
        model = Goal
        fields = ["id", "plan", "objective", "objective_title", "title", "description", "goal_type", "target_date", "status", "progress_percent"]
        read_only_fields = ["id"]


class DevelopmentPlanSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)
    goals = GoalSerializer(many=True, read_only=True)

    class Meta:
        model = DevelopmentPlan
        fields = [
            "id",
            "organization",
            "employee_profile",
            "employee_name",
            "title",
            "period_start",
            "period_end",
            "status",
            "summary",
            "goals",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]


class TrainingActivitySerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)

    class Meta:
        model = TrainingActivity
        fields = [
            "id",
            "organization",
            "employee_profile",
            "employee_name",
            "plan",
            "goal",
            "title",
            "activity_type",
            "provider",
            "cost",
            "currency",
            "start_date",
            "end_date",
            "status",
            "outcome_notes",
            "outcome_rating",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]


class MentorshipSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source="mentor.full_name", read_only=True)
    mentee_name = serializers.CharField(source="mentee.full_name", read_only=True)

    class Meta:
        model = Mentorship
        fields = [
            "id",
            "organization",
            "mentor",
            "mentor_name",
            "mentee",
            "mentee_name",
            "focus_area",
            "start_date",
            "end_date",
            "status",
            "notes",
        ]
        read_only_fields = ["id", "organization"]


class ObjectiveSerializer(serializers.ModelSerializer):
    owner_department_name = serializers.CharField(source="owner_department.name", read_only=True, default=None)
    goal_count = serializers.IntegerField(source="goals.count", read_only=True)
    avg_progress = serializers.SerializerMethodField()

    class Meta:
        model = Objective
        fields = [
            "id", "organization", "title", "description", "owner_department", "owner_department_name",
            "period_start", "period_end", "status", "goal_count", "avg_progress", "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]

    def get_avg_progress(self, obj):
        goals = list(obj.goals.all())
        if not goals:
            return 0
        return round(sum(g.progress_percent for g in goals) / len(goals))


class CheckInSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)
    manager_name = serializers.CharField(source="manager.full_name", read_only=True, default=None)

    class Meta:
        model = CheckIn
        fields = [
            "id", "organization", "employee_profile", "employee_name", "manager", "manager_name",
            "scheduled_for", "status", "employee_summary", "manager_summary", "wins", "blockers", "next_steps", "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]


class FeedbackRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)
    reviewer_name = serializers.CharField(source="reviewer.full_name", read_only=True, default=None)
    requested_by_name = serializers.CharField(source="requested_by.full_name", read_only=True, default=None)

    class Meta:
        model = FeedbackRequest
        fields = [
            "id", "organization", "employee_profile", "employee_name", "requested_by", "requested_by_name",
            "reviewer", "reviewer_name", "reviewer_email", "question", "status", "response_text", "submitted_at", "created_at",
        ]
        read_only_fields = ["id", "organization", "requested_by", "submitted_at", "created_at"]
