from __future__ import annotations

from django.contrib import admin
from django.urls import include, path
from rest_framework import routers
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from core.views import (
    ApplicationViewSet,
    IngestionViewSet,
    JobPostingViewSet,
    MatchingQuestionViewSet,
    RegisterView,
)

router = routers.DefaultRouter()
router.register(r"jobs", JobPostingViewSet, basename="job")
router.register(r"applications", ApplicationViewSet, basename="application")
router.register(r"questions", MatchingQuestionViewSet, basename="question")
router.register(r"ingest", IngestionViewSet, basename="ingest")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/", include(router.urls)),
]

