from datetime import timedelta

from django.db.models import Avg, Count, Q, Sum
from django.utils import timezone
from rest_framework import permissions, views
from rest_framework.response import Response

from apps.core.permissions import get_active_membership
from apps.development.models import CheckIn, FeedbackRequest, Goal, Objective, TrainingActivity
from apps.onboarding.models import OnboardingAssignment
from apps.recognition.models import Milestone, Recognition
from apps.talent.models import Certification, EmployeeProfile, EmployeeSkill


def _org(request):
    membership = get_active_membership(request)
    return membership.organization if membership else None


class OverviewAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)

        employees = EmployeeProfile.objects.filter(organization=org)
        active_employees = employees.filter(employment_status=EmployeeProfile.EmploymentStatus.ACTIVE)
        assignments = OnboardingAssignment.objects.filter(organization=org)
        training = TrainingActivity.objects.filter(organization=org)
        goals = Goal.objects.filter(plan__organization=org)
        checkins = CheckIn.objects.filter(organization=org)
        feedback = FeedbackRequest.objects.filter(organization=org)

        completed_assignments = assignments.filter(status=OnboardingAssignment.Status.COMPLETED)
        ttp_days = []
        for a in completed_assignments.exclude(completed_at__isnull=True).select_related(None)[:200]:
            delta = (a.completed_at.date() - a.start_date).days
            if delta >= 0:
                ttp_days.append(delta)

        completed_goals = goals.filter(status=Goal.Status.COMPLETED).count()
        goals_total = goals.count()

        data = {
            "headcount": {
                "total": employees.count(),
                "active": active_employees.count(),
                "on_leave": employees.filter(employment_status=EmployeeProfile.EmploymentStatus.ON_LEAVE).count(),
                "contract": employees.filter(employment_status=EmployeeProfile.EmploymentStatus.CONTRACT).count(),
            },
            "onboarding": {
                "total_assignments": assignments.count(),
                "not_started": assignments.filter(status=OnboardingAssignment.Status.NOT_STARTED).count(),
                "in_progress": assignments.filter(status=OnboardingAssignment.Status.IN_PROGRESS).count(),
                "completed": completed_assignments.count(),
                "overdue": assignments.filter(status=OnboardingAssignment.Status.OVERDUE).count(),
                "completion_rate": round((completed_assignments.count() / assignments.count()) * 100, 1) if assignments.count() else 0,
                "avg_days_to_complete": round(sum(ttp_days) / len(ttp_days), 1) if ttp_days else None,
            },
            "training": {
                "total_activities": training.count(),
                "completed": training.filter(status=TrainingActivity.Status.COMPLETED).count(),
                "total_investment": float(training.aggregate(total=Sum("cost"))["total"] or 0),
                "currency": "USD",
            },
            "recognition": {
                "total_recognitions": Recognition.objects.filter(organization=org).count(),
                "milestones_this_quarter": Milestone.objects.filter(
                    organization=org,
                    occurred_on__gte=timezone.localdate() - timedelta(days=90),
                ).count(),
            },
            "performance": {
                "goals_total": goals_total,
                "goals_completed": completed_goals,
                "goals_completion_rate": round((completed_goals / goals_total) * 100, 1) if goals_total else 0,
                "checkins_this_month": checkins.filter(scheduled_for__gte=timezone.localdate().replace(day=1)).count(),
                "feedback_pending": feedback.filter(status=FeedbackRequest.Status.PENDING).count(),
            },
        }
        return Response(data)


class OnboardingAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)
        assignments = OnboardingAssignment.objects.filter(organization=org)
        by_status = list(assignments.values("status").annotate(count=Count("id")).order_by("status"))
        by_department = list(
            assignments.values("employee_profile__department__name")
            .annotate(
                total=Count("id"),
                completed=Count("id", filter=Q(status=OnboardingAssignment.Status.COMPLETED)),
            )
            .order_by("employee_profile__department__name")
        )
        return Response({"by_status": by_status, "by_department": by_department})


class SkillsAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)

        skills = list(
            EmployeeSkill.objects.filter(employee_profile__organization=org)
            .values("skill__name", "skill__category")
            .annotate(
                employees=Count("employee_profile", distinct=True),
                avg_proficiency=Avg("proficiency"),
            )
            .order_by("-employees", "skill__name")[:50]
        )
        categories = list(
            EmployeeSkill.objects.filter(employee_profile__organization=org)
            .values("skill__category")
            .annotate(employees=Count("employee_profile", distinct=True), skills=Count("skill", distinct=True))
            .order_by("-employees")
        )
        return Response({"top_skills": skills, "categories": categories})


class TrainingROIAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)

        training = TrainingActivity.objects.filter(organization=org)
        by_type = list(
            training.values("activity_type")
            .annotate(
                count=Count("id"),
                total_cost=Sum("cost"),
                avg_outcome_rating=Avg("outcome_rating"),
                completed=Count("id", filter=Q(status=TrainingActivity.Status.COMPLETED)),
            )
            .order_by("-total_cost")
        )
        totals = training.aggregate(
            total_cost=Sum("cost"),
            avg_outcome_rating=Avg("outcome_rating"),
            total=Count("id"),
            completed=Count("id", filter=Q(status=TrainingActivity.Status.COMPLETED)),
        )
        return Response({"totals": totals, "by_type": by_type})


class SuccessionAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)

        employees = EmployeeProfile.objects.filter(organization=org, employment_status=EmployeeProfile.EmploymentStatus.ACTIVE)
        with_plan = employees.filter(development_plans__status="ACTIVE").distinct().count()
        with_cert = employees.filter(certifications__status=Certification.Status.ACTIVE).distinct().count()
        dept_breakdown = list(
            employees.values("department__name")
            .annotate(
                headcount=Count("id", distinct=True),
                with_active_plan=Count("id", filter=Q(development_plans__status="ACTIVE"), distinct=True),
                with_active_certification=Count("id", filter=Q(certifications__status=Certification.Status.ACTIVE), distinct=True),
            )
            .order_by("department__name")
        )
        return Response(
            {
                "active_headcount": employees.count(),
                "with_active_development_plan": with_plan,
                "with_active_certification": with_cert,
                "development_plan_coverage": round((with_plan / employees.count()) * 100, 1) if employees.count() else 0,
                "by_department": dept_breakdown,
            }
        )


class PerformanceAnalyticsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        org = _org(request)
        if not org:
            return Response({"detail": "No active organization membership."}, status=403)

        goals = Goal.objects.filter(plan__organization=org)
        checkins = CheckIn.objects.filter(organization=org)
        feedback = FeedbackRequest.objects.filter(organization=org)
        objectives = Objective.objects.filter(organization=org)

        goal_by_status = list(goals.values("status").annotate(count=Count("id")).order_by("status"))
        goal_by_type = list(goals.values("goal_type").annotate(count=Count("id"), avg_progress=Avg("progress_percent")).order_by("-count"))
        objectives_data = []
        for obj in objectives.prefetch_related("goals")[:20]:
            obj_goals = list(obj.goals.all())
            objectives_data.append({
                "id": str(obj.id),
                "title": obj.title,
                "status": obj.status,
                "goal_count": len(obj_goals),
                "avg_progress": round(sum(g.progress_percent for g in obj_goals) / len(obj_goals), 1) if obj_goals else 0,
            })

        return Response({
            "goals": {
                "total": goals.count(),
                "completed": goals.filter(status=Goal.Status.COMPLETED).count(),
                "in_progress": goals.filter(status=Goal.Status.IN_PROGRESS).count(),
                "not_started": goals.filter(status=Goal.Status.NOT_STARTED).count(),
                "avg_progress": round(goals.aggregate(v=Avg("progress_percent"))["v"] or 0, 1),
                "by_status": goal_by_status,
                "by_type": goal_by_type,
            },
            "checkins": {
                "total": checkins.count(),
                "completed": checkins.filter(status=CheckIn.Status.COMPLETED).count(),
                "scheduled": checkins.filter(status=CheckIn.Status.SCHEDULED).count(),
                "this_month": checkins.filter(scheduled_for__gte=timezone.localdate().replace(day=1)).count(),
            },
            "feedback": {
                "total": feedback.count(),
                "pending": feedback.filter(status=FeedbackRequest.Status.PENDING).count(),
                "submitted": feedback.filter(status=FeedbackRequest.Status.SUBMITTED).count(),
            },
            "objectives": objectives_data,
        })
