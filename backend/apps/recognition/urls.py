from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MilestoneViewSet, RecognitionViewSet

router = DefaultRouter()
router.register(r"recognitions", RecognitionViewSet, basename="recognition")
router.register(r"milestones", MilestoneViewSet, basename="milestone")

urlpatterns = [path("", include(router.urls))]
