from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import OnboardingAssignmentViewSet, OnboardingPathwayViewSet, OnboardingTaskViewSet

router = DefaultRouter()
router.register(r"pathways", OnboardingPathwayViewSet, basename="onboarding-pathway")
router.register(r"tasks", OnboardingTaskViewSet, basename="onboarding-task")
router.register(r"assignments", OnboardingAssignmentViewSet, basename="onboarding-assignment")

urlpatterns = [path("", include(router.urls))]
