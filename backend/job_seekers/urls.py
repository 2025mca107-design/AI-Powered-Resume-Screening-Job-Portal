from django.urls import path

from .views import (
    health,
    profile,
    dashboard,
    recommended_jobs,
    applications,
)


urlpatterns = [

    path(
        "health/",
        health,
        name="job-seeker-health",
    ),

    path(
        "profile/",
        profile,
        name="job-seeker-profile",
    ),

    path(
        "dashboard/",
        dashboard,
        name="job-seeker-dashboard",
    ),

    path(
        "recommended-jobs/",
        recommended_jobs,
        name="recommended-jobs",
    ),

    path(
        "applications/",
        applications,
        name="job-seeker-applications",
    ),

]