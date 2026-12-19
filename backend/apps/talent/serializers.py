from rest_framework import serializers

from .models import Certification, Education, EmployeeProfile, EmployeeSkill, ProjectContribution, Skill


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ["id", "name", "category", "description"]
        read_only_fields = ["id"]


class EmployeeSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True)
    skill_category = serializers.CharField(source="skill.category", read_only=True)

    class Meta:
        model = EmployeeSkill
        fields = ["id", "employee_profile", "skill", "skill_name", "skill_category", "proficiency", "years_experience", "is_primary"]
        read_only_fields = ["id"]


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = ["id", "employee_profile", "institution", "qualification", "field_of_study", "year_completed"]
        read_only_fields = ["id"]


class CertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certification
        fields = [
            "id",
            "employee_profile",
            "name",
            "issuer",
            "issue_date",
            "expiry_date",
            "credential_id",
            "status",
        ]
        read_only_fields = ["id"]


class ProjectContributionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectContribution
        fields = ["id", "employee_profile", "title", "description", "department", "start_date", "end_date", "outcomes"]
        read_only_fields = ["id"]


class EmployeeProfileSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    job_role_name = serializers.CharField(source="job_role.name", read_only=True)
    manager_name = serializers.CharField(source="manager.full_name", read_only=True)
    full_name = serializers.CharField(read_only=True)
    skills = EmployeeSkillSerializer(many=True, read_only=True)
    certifications = CertificationSerializer(many=True, read_only=True)
    education = EducationSerializer(many=True, read_only=True)
    projects = ProjectContributionSerializer(many=True, read_only=True)

    class Meta:
        model = EmployeeProfile
        fields = [
            "id",
            "organization",
            "user",
            "employee_number",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone",
            "department",
            "department_name",
            "job_role",
            "job_role_name",
            "manager",
            "manager_name",
            "location",
            "hire_date",
            "employment_status",
            "bio",
            "career_aspirations",
            "skills",
            "certifications",
            "education",
            "projects",
            "created_at",
        ]
        read_only_fields = ["id", "organization", "created_at"]
