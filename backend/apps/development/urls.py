from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CheckInViewSet, DevelopmentPlanViewSet, FeedbackRequestViewSet, GoalViewSet, MentorshipViewSet, ObjectiveViewSet, TrainingActivityViewSet

router = DefaultRouter()
router.register(r"plans", DevelopmentPlanViewSet, basename="development-plan")
router.register(r"goals", GoalViewSet, basename="goal")
router.register(r"objectives", ObjectiveViewSet, basename="objective")
router.register(r"training", TrainingActivityViewSet, basename="training-activity")
router.register(r"mentorships", MentorshipViewSet, basename="mentorship")
router.register(r"checkins", CheckInViewSet, basename="checkin")
router.register(r"feedback", FeedbackRequestViewSet, basename="feedback-request")

urlpatterns = [path("", include(router.urls))]
