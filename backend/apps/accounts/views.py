from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import get_active_membership

from .models import Membership
from .serializers import MeSerializer, MembershipSerializer, UserSerializer


class MeView(generics.RetrieveAPIView):
    serializer_class = MeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class MembershipViewSet(viewsets.ModelViewSet):
    serializer_class = MembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Membership.objects.none()
        qs = Membership.objects.filter(organization=membership.organization).select_related("user", "organization", "employee_profile")
        # non-privileged users only see themselves
        if membership.role == Membership.Role.EMPLOYEE:
            qs = qs.filter(user=self.request.user)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)
