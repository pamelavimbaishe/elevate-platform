from rest_framework import permissions, viewsets

from apps.core.permissions import IsOrgAdminOrHR, get_active_membership

from .models import Department, JobRole, Organization
from .serializers import DepartmentSerializer, JobRoleSerializer, OrganizationSerializer


class OrganizationViewSet(viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # users see only orgs they belong to; staff sees all
        user = self.request.user
        if user.is_staff:
            return Organization.objects.all()
        return Organization.objects.filter(memberships__user=user, memberships__is_active=True).distinct()

    def perform_create(self, serializer):
        org = serializer.save()
        # creator becomes owner
        from apps.accounts.models import Membership

        Membership.objects.get_or_create(
            user=self.request.user,
            organization=org,
            defaults={"role": Membership.Role.OWNER},
        )


class DepartmentViewSet(viewsets.ModelViewSet):
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Department.objects.none()
        return Department.objects.filter(organization=membership.organization).select_related("parent")

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class JobRoleViewSet(viewsets.ModelViewSet):
    serializer_class = JobRoleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return JobRole.objects.none()
        qs = JobRole.objects.filter(organization=membership.organization).select_related("department")
        dept = self.request.query_params.get("department")
        if dept:
            qs = qs.filter(department_id=dept)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)
