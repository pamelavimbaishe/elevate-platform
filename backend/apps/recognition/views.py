from rest_framework import decorators, permissions, response, viewsets

from apps.core.permissions import get_active_membership

from .models import Milestone, Recognition
from .serializers import MilestoneSerializer, RecognitionSerializer


class RecognitionViewSet(viewsets.ModelViewSet):
    serializer_class = RecognitionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["recipient", "recognition_type", "is_public"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Recognition.objects.none()
        qs = Recognition.objects.filter(organization=membership.organization).select_related("recipient", "given_by")
        if membership.role == "EMPLOYEE":
            qs = qs.filter(is_public=True) | qs.filter(recipient_id=membership.employee_profile_id)
        return qs.distinct()

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization, given_by=self.request.user)

    @decorators.action(detail=False, methods=["get"], url_path="feed")
    def feed(self, request):
        qs = self.get_queryset().filter(is_public=True).order_by("-created_at")[:20]
        return response.Response(self.get_serializer(qs, many=True).data)


class MilestoneViewSet(viewsets.ModelViewSet):
    serializer_class = MilestoneSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "milestone_type", "recognized"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Milestone.objects.none()
        return Milestone.objects.filter(organization=membership.organization).select_related("employee_profile")

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)
