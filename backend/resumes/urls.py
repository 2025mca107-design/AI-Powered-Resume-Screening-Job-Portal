from django.urls import path

from .views import (
    upload_resume,
    list_resumes,
    resume_detail,
    view_resume,
    make_default_resume,
    remove_resume,
    process_uploaded_resume,
    my_resume,
)


urlpatterns = [
    path(
        "upload/",
        upload_resume,
        name="upload-resume",
    ),

    path(
        "my-resume/",
        my_resume,
        name="my-resume",
    ),

    path(
        "",
        list_resumes,
        name="list-resumes",
    ),

    path(
        "<str:resume_id>/",
        resume_detail,
        name="resume-detail",
    ),

    path(
        "<str:resume_id>/process/",
        process_uploaded_resume,
        name="process-resume",
    ),

    path(
        "<str:resume_id>/view/",
        view_resume,
        name="view-resume",
    ),

    path(
        "<str:resume_id>/default/",
        make_default_resume,
        name="make-default-resume",
    ),

    path(
        "<str:resume_id>/delete/",
        remove_resume,
        name="delete-resume",
    ),
]