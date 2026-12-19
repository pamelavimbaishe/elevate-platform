from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/v1/auth/", include("apps.accounts.urls_auth")),
    path("api/v1/", include("apps.organizations.urls")),
    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.talent.urls")),
    path("api/v1/onboarding/", include("apps.onboarding.urls")),
    path("api/v1/development/", include("apps.development.urls")),
    path("api/v1/recognition/", include("apps.recognition.urls")),
    path("api/v1/analytics/", include("apps.analytics.urls")),
]
