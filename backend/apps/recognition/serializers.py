from rest_framework import serializers

from .models import Milestone, Recognition


class RecognitionSerializer(serializers.ModelSerializer):
    recipient_name = serializers.CharField(source="recipient.full_name", read_only=True)
    given_by_name = serializers.CharField(source="given_by.full_name", read_only=True)

    class Meta:
        model = Recognition
        fields = [
            "id",
            "organization",
            "recipient",
            "recipient_name",
            "given_by",
            "given_by_name",
            "recognition_type",
            "title",
            "message",
            "is_public",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "given_by", "created_at"]


class MilestoneSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee_profile.full_name", read_only=True)

    class Meta:
        model = Milestone
        fields = [
            "id",
            "organization",
            "employee_profile",
            "employee_name",
            "milestone_type",
            "title",
            "description",
            "occurred_on",
            "recognized",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]
