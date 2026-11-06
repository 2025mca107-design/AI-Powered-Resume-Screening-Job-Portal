from django.urls import path

from .views import (
    dashboard_health,
    dashboard_stats,
    recent_jobs,
    recent_users,
    summary,
)


urlpatterns = [

    path(
        "health/",
        dashboard_health,
        name="dashboard-health",
    ),

    path(
        "stats/",
        dashboard_stats,
        name="dashboard-stats",
    ),

    path(
        "recent-jobs/",
        recent_jobs,
        name="recent-jobs",
    ),

    path(
        "recent-users/",
        recent_users,
        name="recent-users",
    ),

    path(
        "summary/",
        summary,
        name="dashboard-summary",
    ),
]