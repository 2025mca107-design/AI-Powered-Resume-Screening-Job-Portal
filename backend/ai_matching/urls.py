from django.urls import path

from .views import (
    ai_matching_health,
    recommended_jobs_api,
    recommended_candidates_api,
)


urlpatterns = [

    path(
        "health/",
        ai_matching_health,
        name="health",
    ),

    path(
        "recommended-jobs/",
        recommended_jobs_api,
        name="recommended-jobs",
    ),

    path(
        "recommended-candidates/",
        recommended_candidates_api,
        name="recommended-candidates",
    ),
]