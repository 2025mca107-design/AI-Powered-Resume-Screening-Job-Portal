from django.urls import path

from .views import (
    JobsAcareApplyView,
    JobsAcareJobView,
    JobsAcareJobsView,
    JobsAcareSyncView,
)

urlpatterns = [
    path("sync/", JobsAcareSyncView.as_view(), name="jobsacare-sync"),
    path("jobs/", JobsAcareJobsView.as_view(), name="jobsacare-jobs"),
    path("jobs/<str:job_id>/", JobsAcareJobView.as_view(), name="jobsacare-job"),
    path(
        "jobs/<str:job_id>/apply/",
        JobsAcareApplyView.as_view(),
        name="jobsacare-apply",
    ),
]
