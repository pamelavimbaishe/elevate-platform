from django.utils import timezone
from rest_framework import decorators, permissions, response, status, viewsets

from apps.core.permissions import get_active_membership

from .models import OnboardingAssignment, OnboardingPathway, OnboardingTask, OnboardingTaskCompletion
from .serializers import (
    CompleteTaskSerializer,
    OnboardingAssignmentSerializer,
    OnboardingPathwaySerializer,
    OnboardingTaskCompletionSerializer,
    OnboardingTaskSerializer,
    SignoffTaskSerializer,
)


class OnboardingPathwayViewSet(viewsets.ModelViewSet):
    serializer_class = OnboardingPathwaySerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["department", "job_role", "is_active", "is_default"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return OnboardingPathway.objects.none()
        return OnboardingPathway.objects.filter(organization=membership.organization).prefetch_related("tasks")

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        serializer.save(organization=membership.organization)


class OnboardingTaskViewSet(viewsets.ModelViewSet):
    serializer_class = OnboardingTaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["pathway", "task_type", "is_mandatory"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return OnboardingTask.objects.none()
        return OnboardingTask.objects.filter(pathway__organization=membership.organization).select_related("pathway")


class OnboardingAssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = OnboardingAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["employee_profile", "pathway", "status"]

    def get_queryset(self):
        membership = get_active_membership(self.request)
        if not membership:
            return OnboardingAssignment.objects.none()
        qs = OnboardingAssignment.objects.filter(organization=membership.organization).select_related(
            "employee_profile", "pathway"
        ).prefetch_related("task_completions__task")
        # employees see their own
        if membership.role == "EMPLOYEE" and membership.employee_profile_id:
            qs = qs.filter(employee_profile_id=membership.employee_profile_id)
        return qs

    def perform_create(self, serializer):
        membership = get_active_membership(self.request)
        assignment = serializer.save(organization=membership.organization, assigned_by=self.request.user)
        # auto-create task completion rows
        for task in assignment.pathway.tasks.all():
            OnboardingTaskCompletion.objects.get_or_create(assignment=assignment, task=task)
        if not assignment.due_date:
            # default due: max task due window
            max_days = assignment.pathway.tasks.order_by("-due_days_from_start").values_list("due_days_from_start", flat=True).first() or 30
            assignment.due_date = assignment.start_date + timezone.timedelta(days=max_days)
            assignment.save(update_fields=["due_date"])

    def _refresh_assignment_status(self, assignment):
        total = assignment.pathway.tasks.count()
        completions = assignment.task_completions.select_related("task")
        done = completions.filter(status=OnboardingTaskCompletion.Status.COMPLETED).count()
        signed_off_required = completions.filter(task__requires_signoff=True)
        signoff_ok = not signed_off_required.exclude(signed_off_at__isnull=False).exists()
        if total > 0 and done >= total and signoff_ok:
            assignment.status = OnboardingAssignment.Status.COMPLETED
            assignment.completed_at = timezone.now()
        elif done > 0:
            assignment.status = OnboardingAssignment.Status.IN_PROGRESS
            assignment.completed_at = None
        else:
            assignment.status = OnboardingAssignment.Status.NOT_STARTED
            assignment.completed_at = None
        assignment.save(update_fields=["status", "completed_at", "updated_at"])

    @decorators.action(detail=True, methods=["post"], url_path="complete-task")
    def complete_task(self, request, pk=None):
        assignment = self.get_object()
        serializer = CompleteTaskSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task_id = serializer.validated_data["task_id"]
        task = OnboardingTask.objects.filter(id=task_id, pathway=assignment.pathway).first()
        if not task:
            return response.Response({"detail": "Task not found for this assignment."}, status=status.HTTP_400_BAD_REQUEST)
        evidence_url = serializer.validated_data.get("evidence_url", "")
        if task.requires_evidence and not evidence_url:
            return response.Response({"detail": "Evidence is required for this task."}, status=status.HTTP_400_BAD_REQUEST)
        completion, _ = OnboardingTaskCompletion.objects.get_or_create(
            assignment=assignment,
            task=task,
            defaults={"status": OnboardingTaskCompletion.Status.PENDING},
        )
        completion.status = OnboardingTaskCompletion.Status.COMPLETED
        completion.completed_at = timezone.now()
        completion.completed_by = request.user
        completion.notes = serializer.validated_data.get("notes", "")
        completion.evidence_url = evidence_url
        completion.save()
        self._refresh_assignment_status(assignment)
        return response.Response(OnboardingTaskCompletionSerializer(completion).data)

    @decorators.action(detail=True, methods=["post"], url_path="signoff-task")
    def signoff_task(self, request, pk=None):
        assignment = self.get_object()
        membership = get_active_membership(request)
        if not membership or membership.role not in {"OWNER", "ADMIN", "HR", "MANAGER"}:
            return response.Response({"detail": "Only managers/HR can sign off tasks."}, status=status.HTTP_403_FORBIDDEN)
        serializer = SignoffTaskSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task_id = serializer.validated_data["task_id"]
        completion = OnboardingTaskCompletion.objects.filter(assignment=assignment, task_id=task_id).select_related("task").first()
        if not completion:
            return response.Response({"detail": "Task completion not found."}, status=status.HTTP_404_NOT_FOUND)
        if completion.task.requires_evidence and not completion.evidence_url:
            return response.Response({"detail": "Evidence must be provided before sign-off."}, status=status.HTTP_400_BAD_REQUEST)
        if completion.status != OnboardingTaskCompletion.Status.COMPLETED:
            return response.Response({"detail": "Task must be completed before sign-off."}, status=status.HTTP_400_BAD_REQUEST)
        completion.signed_off_by = request.user
        completion.signed_off_at = timezone.now()
        completion.signoff_notes = serializer.validated_data.get("signoff_notes", "")
        completion.save()
        self._refresh_assignment_status(assignment)
        return response.Response(OnboardingTaskCompletionSerializer(completion).data)

    @decorators.action(detail=True, methods=["get"], url_path="progress")
    def progress(self, request, pk=None):
        assignment = self.get_object()
        total = assignment.pathway.tasks.count()
        completions = assignment.task_completions.select_related("task")
        done = completions.filter(status=OnboardingTaskCompletion.Status.COMPLETED).count()
        mandatory_total = assignment.pathway.tasks.filter(is_mandatory=True).count()
        mandatory_done = completions.filter(
            status=OnboardingTaskCompletion.Status.COMPLETED, task__is_mandatory=True
        ).count()
        signoff_required = completions.filter(task__requires_signoff=True).count()
        signoff_done = completions.filter(task__requires_signoff=True, signed_off_at__isnull=False).count()
        return response.Response(
            {
                "assignment_id": str(assignment.id),
                "status": assignment.status,
                "total_tasks": total,
                "completed_tasks": done,
                "mandatory_total": mandatory_total,
                "mandatory_completed": mandatory_done,
                "signoff_required": signoff_required,
                "signoff_completed": signoff_done,
                "progress_percent": assignment.progress_percent(),
            }
        )

    @decorators.action(detail=False, methods=["get"], url_path="my")
    def my(self, request):
        membership = get_active_membership(request)
        if not membership or not membership.employee_profile_id:
            return response.Response([])
        qs = self.get_queryset().filter(employee_profile_id=membership.employee_profile_id)
        return response.Response(self.get_serializer(qs, many=True).data)
