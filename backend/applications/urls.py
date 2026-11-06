from django.urls import path

from .views import (
    job_search,
    job_details,
    apply_job,
    application_status,
    my_applications,
    recruiter_applications,
    recruiter_candidates,
    recruiter_application_detail,
    recruiter_application_resume,
)


urlpatterns = [

    # Job Search
    path(
        "jobs/search/",
        job_search,
        name="job-search",
    ),

    # Job Details
    path(
        "jobs/<str:job_id>/",
        job_details,
        name="job-details",
    ),

    # Apply
    path(
        "apply/",
        apply_job,
        name="apply-job",
    ),

    # My Applications
    path(
        "my/",
        my_applications,
        name="my-applications",
    ),
    path(
        "recruiter/",
        recruiter_applications,
        name="recruiter-applications",
    ),
    path(
        "recruiter/candidates/",
        recruiter_candidates,
        name="recruiter-candidates",
    ),
    path(
        "recruiter/<str:application_id>/",
        recruiter_application_detail,
        name="recruiter-application-detail",
    ),
    path(
        "recruiter/<str:application_id>/resume/",
        recruiter_application_resume,
        name="recruiter-application-resume",
    ),

    # Application Status
    path(
        "my/<str:application_id>/status/",
        application_status,
        name="application-status",
    ),
]