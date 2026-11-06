from django.urls import path

from .views import (
    AdminDashboardView,
    RecentUsersView,
    RecentJobsView,
    FooterStatsView,
    UserStatsView,
    ApplicationStatsView,
    JobStatsView,
    AdminApplicationsView,
    AdminCompaniesView,
    AdminJobsView,
    AdminResumesView,
    AdminUsersView,
    AdminUserDetailView,
    AdminJobDetailView,
    AdminLogsView,
)


urlpatterns = [

    # ========================================================
    # ADMIN COLLECTIONS
    # ========================================================

    path("users/", AdminUsersView.as_view(), name="admin-users"),
    path("companies/", AdminCompaniesView.as_view(), name="admin-companies"),
    path("jobs/", AdminJobsView.as_view(), name="admin-jobs"),
    path(
        "applications/",
        AdminApplicationsView.as_view(),
        name="admin-applications",
    ),
    path("resumes/", AdminResumesView.as_view(), name="admin-resumes"),
    path("users/<str:user_id>/", AdminUserDetailView.as_view(), name="admin-user-detail"),
    path("jobs/<str:job_id>/", AdminJobDetailView.as_view(), name="admin-job-detail"),
    path("logs/", AdminLogsView.as_view(), name="admin-logs"),

    # ========================================================
    # DASHBOARD
    # ========================================================

    path(
        "dashboard/",
        AdminDashboardView.as_view(),
        name="admin-dashboard"
    ),

    # ========================================================
    # RECENT DATA
    # ========================================================

    path(
        "recent-users/",
        RecentUsersView.as_view(),
        name="recent-users"
    ),

    path(
        "recent-jobs/",
        RecentJobsView.as_view(),
        name="recent-jobs"
    ),

    # ========================================================
    # FOOTER STATS
    # ========================================================

    path(
        "footer-stats/",
        FooterStatsView.as_view(),
        name="footer-stats"
    ),

    # ========================================================
    # STATISTICS
    # ========================================================

    path(
        "user-stats/",
        UserStatsView.as_view(),
        name="user-stats"
    ),

    path(
        "application-stats/",
        ApplicationStatsView.as_view(),
        name="application-stats"
    ),

    path(
        "job-stats/",
        JobStatsView.as_view(),
        name="job-stats"
    ),
]