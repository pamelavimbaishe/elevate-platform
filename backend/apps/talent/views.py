from django.db.models import Q
from rest_framework import decorators, permissions, response, status, viewsets

from apps.core.permissions import get_active_membership

from .models import Certification, Education, EmployeeProfile, EmployeeSkill, ProjectContribution, Skill
from .serializers import (
    CertificationSerializer,
    EducationSerializer,
    EmployeeProfileSerializer,
    EmployeeSkillSerializer,
    ProjectContributionSerializer,
    SkillSerializer,
)


class EmployeeProfileViewSet(viewsets.ModelViewSet):
    serializer_class = EmployeeProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["department", "job_role", "employment_status", "manager", "location"]
    search_fields = ["first_name", "last_name", "email", "employee_number", "skills__skill__name"]
    ordering_fields = ["first_name", "last_name", "hire_date", "created_at"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return EmployeeProfile.objects.none()
        qs = EmployeeProfile.objects.filter(organization=membership.organization).select_related(
            "department", "job_role", "manager", "user"
        ).prefetch_related("skills__skill", "certifications", "education", "projects")
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)

    @decorators.action(detail=False, methods=["get"], url_path="me")
    def me(self, request):
        membership = get_active_membership(request)
        if not membership or not membership.employee_profile_id:
            return response.Response({"detail": "No employee profile linked to this account."}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(membership.employee_profile)
        return response.Response(serializer.data)


class SkillViewSet(viewsets.ModelViewSet):
    serializer_class = SkillSerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ["name", "category"]
    ordering_fields = ["name", "category"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Skill.objects.none()
        return Skill.objects.filter(organization=membership.organization)

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)

    @decorators.action(detail=False, methods=["get"], url_path="search")
    def search_people(self, request):
        """Find employees by skill name/category (expert finder)."""
        membership = get_active_membership(request)
        if not membership:
            return response.Response([])
        q = request.query_params.get("q", "").strip()
        category = request.query_params.get("category", "").strip()
        department = request.query_params.get("department", "").strip()
        min_proficiency = request.query_params.get("min_proficiency")
        qs = EmployeeSkill.objects.filter(employee_profile__organization=membership.organization).select_related(
            "employee_profile", "skill", "employee_profile__department", "employee_profile__job_role"
        )
        if q:
            qs = qs.filter(Q(skill__name__icontains=q) | Q(skill__category__icontains=q))
        if category:
            qs = qs.filter(skill__category__iexact=category)
        if department:
            qs = qs.filter(employee_profile__department_id=department)
        if min_proficiency:
            qs = qs.filter(proficiency__gte=min_proficiency)
        qs = qs.order_by("-proficiency", "-years_experience", "employee_profile__first_name")
        data = [
            {
                "employee_id": str(es.employee_profile_id),
                "employee_name": es.employee_profile.full_name,
                "email": es.employee_profile.email,
                "department": es.employee_profile.department.name if es.employee_profile.department else None,
                "job_role": es.employee_profile.job_role.name if es.employee_profile.job_role else None,
                "skill": es.skill.name,
                "category": es.skill.category,
                "proficiency": es.proficiency,
                "years_experience": es.years_experience,
            }
            for es in qs[:100]
        ]
        return response.Response(data)


class ScopedToEmployeeMixin:
    """Scope nested resources to an employee within the active org."""

    model = None

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return self.model.objects.none()
        qs = self.model.objects.filter(employee_profile__organization=membership.organization).select_related("employee_profile")
        employee_id = self.request.query_params.get("employee_profile")
        if employee_id:
            qs = qs.filter(employee_profile_id=employee_id)
        return qs


class EmployeeSkillViewSet(ScopedToEmployeeMixin, viewsets.ModelViewSet):
    serializer_class = EmployeeSkillSerializer
    permission_classes = [permissions.IsAuthenticated]
    model = EmployeeSkill


class EducationViewSet(ScopedToEmployeeMixin, viewsets.ModelViewSet):
    serializer_class = EducationSerializer
    permission_classes = [permissions.IsAuthenticated]
    model = Education


class CertificationViewSet(ScopedToEmployeeMixin, viewsets.ModelViewSet):
    serializer_class = CertificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    model = Certification


class ProjectContributionViewSet(ScopedToEmployeeMixin, viewsets.ModelViewSet):
    serializer_class = ProjectContributionSerializer
    permission_classes = [permissions.IsAuthenticated]
    model = ProjectContribution
