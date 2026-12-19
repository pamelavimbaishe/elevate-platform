from rest_framework import serializers

from .models import Department, JobRole, Organization


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "slug", "logo_url", "industry", "settings", "is_active", "created_at"]
        read_only_fields = ["id", "created_at"]


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "organization", "name", "parent", "description", "created_at"]
        read_only_fields = ["id", "created_at", "organization"]


class JobRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobRole
        fields = ["id", "organization", "name", "department", "level", "description", "created_at"]
        read_only_fields = ["id", "created_at", "organization"]
