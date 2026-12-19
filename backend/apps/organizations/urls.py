from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import DepartmentViewSet, JobRoleViewSet, OrganizationViewSet

router = DefaultRouter()
router.register(r"organizations", OrganizationViewSet, basename="organization")
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"job-roles", JobRoleViewSet, basename="jobrole")

urlpatterns = [path("", include(router.urls))]
