from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    CertificationViewSet,
    EducationViewSet,
    EmployeeProfileViewSet,
    EmployeeSkillViewSet,
    ProjectContributionViewSet,
    SkillViewSet,
)

router = DefaultRouter()
router.register(r"employees", EmployeeProfileViewSet, basename="employee")
router.register(r"skills", SkillViewSet, basename="skill")
router.register(r"employee-skills", EmployeeSkillViewSet, basename="employee-skill")
router.register(r"education", EducationViewSet, basename="education")
router.register(r"certifications", CertificationViewSet, basename="certification")
router.register(r"projects", ProjectContributionViewSet, basename="project")

urlpatterns = [path("", include(router.urls))]
