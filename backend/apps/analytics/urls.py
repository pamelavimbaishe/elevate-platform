from django.urls import path

from .views import OnboardingAnalyticsView, OverviewAnalyticsView, PerformanceAnalyticsView, SkillsAnalyticsView, SuccessionAnalyticsView, TrainingROIAnalyticsView

urlpatterns = [
    path("overview/", OverviewAnalyticsView.as_view(), name="analytics-overview"),
    path("onboarding/", OnboardingAnalyticsView.as_view(), name="analytics-onboarding"),
    path("skills/", SkillsAnalyticsView.as_view(), name="analytics-skills"),
    path("training-roi/", TrainingROIAnalyticsView.as_view(), name="analytics-training-roi"),
    path("succession/", SuccessionAnalyticsView.as_view(), name="analytics-succession"),
    path("performance/", PerformanceAnalyticsView.as_view(), name="analytics-performance"),
]
