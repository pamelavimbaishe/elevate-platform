from django.utils import timezone
from rest_framework import decorators, permissions, response, viewsets

from apps.core.permissions import get_active_membership

from .models import CheckIn, DevelopmentPlan, FeedbackRequest, Goal, Mentorship, Objective, TrainingActivity
from .serializers import (
    CheckInSerializer,
    DevelopmentPlanSerializer,
    FeedbackRequestSerializer,
    GoalSerializer,
    MentorshipSerializer,
    ObjectiveSerializer,
    TrainingActivitySerializer,
)


class DevelopmentPlanViewSet(viewsets.ModelViewSet):
    serializer_class = DevelopmentPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "status"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return DevelopmentPlan.objects.none()
        qs = DevelopmentPlan.objects.filter(organization=membership.organization).select_related("employee_profile").prefetch_related("goals", "goals__objective")
        if membership.role == "EMPLOYEE" and membership.employee_profile_id:
            qs = qs.filter(employee_profile_id=membership.employee_profile_id)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class GoalViewSet(viewsets.ModelViewSet):
    serializer_class = GoalSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["plan", "status", "goal_type", "objective"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Goal.objects.none()
        return Goal.objects.filter(plan__organization=membership.organization).select_related("plan", "objective")


class TrainingActivityViewSet(viewsets.ModelViewSet):
    serializer_class = TrainingActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "plan", "status", "activity_type"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return TrainingActivity.objects.none()
        qs = TrainingActivity.objects.filter(organization=membership.organization).select_related("employee_profile", "plan", "goal")
        if membership.role == "EMPLOYEE" and membership.employee_profile_id:
            qs = qs.filter(employee_profile_id=membership.employee_profile_id)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class MentorshipViewSet(viewsets.ModelViewSet):
    serializer_class = MentorshipSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["mentor", "mentee", "status"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Mentorship.objects.none()
        return Mentorship.objects.filter(organization=membership.organization).select_related("mentor", "mentee")

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class ObjectiveViewSet(viewsets.ModelViewSet):
    serializer_class = ObjectiveSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "owner_department"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return Objective.objects.none()
        return Objective.objects.filter(organization=membership.organization).select_related("owner_department").prefetch_related("goals")

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class CheckInViewSet(viewsets.ModelViewSet):
    serializer_class = CheckInSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "manager", "status"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return CheckIn.objects.none()
        qs = CheckIn.objects.filter(organization=membership.organization).select_related("employee_profile", "manager")
        if membership.role == "EMPLOYEE" and membership.employee_profile_id:
            qs = qs.filter(employee_profile_id=membership.employee_profile_id)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)

    @decorators.action(detail=True, methods=["post"], url_path="complete")
    def complete(self, request, pk=None):
        checkin = self.get_object()
        checkin.status = CheckIn.Status.COMPLETED
        for field in ["employee_summary", "manager_summary", "wins", "blockers", "next_steps"]:
            if field in request.data:
                setattr(checkin, field, request.data.get(field, ""))
        checkin.save()
        return response.Response(self.get_serializer(checkin).data)


class FeedbackRequestViewSet(viewsets.ModelViewSet):
    serializer_class = FeedbackRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "reviewer", "status"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return FeedbackRequest.objects.none()
        qs = FeedbackRequest.objects.filter(organization=membership.organization).select_related("employee_profile", "reviewer", "requested_by")
        if membership.role == "EMPLOYEE" and membership.employee_profile_id:
            qs = qs.filter(employee_profile_id=membership.employee_profile_id) | qs.filter(reviewer_id=membership.employee_profile_id)
        return qs.distinct()

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization, requested_by=request.user)

    @decorators.action(detail=True, methods=["post"], url_path="respond")
    def respond(self, request, pk=None):
        fb = self.get_object()
        fb.response_text = request.data.get("response_text", fb.response_text)
        fb.status = FeedbackRequest.Status.SUBMITTED
        fb.submitted_at = timezone.now()
        fb.save()
        return response.Response(self.get_serializer(fb).data)
