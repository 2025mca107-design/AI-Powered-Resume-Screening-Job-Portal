from django.urls import path

from .views import (
    my_company,
    save_company,
    my_recruiter_profile,
    save_recruiter_profile,
    create_recruiter_job,
    list_recruiter_jobs,
    recruiter_job_detail,
    update_recruiter_job,
    remove_recruiter_job,
)


urlpatterns = [
    path("company/", my_company, name="my-company"),
    path("company/save/", save_company, name="save-company"),
    path("profile/", my_recruiter_profile, name="my-recruiter-profile"),
    path(
        "profile/save/",
        save_recruiter_profile,
        name="save-recruiter-profile",
    ),
    path("jobs/create/", create_recruiter_job, name="create-job"),
    path("jobs/", list_recruiter_jobs, name="list-jobs"),
    path("jobs/<str:job_id>/", recruiter_job_detail, name="job-detail"),
    path(
        "jobs/<str:job_id>/update/",
        update_recruiter_job,
        name="update-job",
    ),
    path(
        "jobs/<str:job_id>/delete/",
        remove_recruiter_job,
        name="delete-job",
    ),
]
