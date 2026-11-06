import os
from datetime import date, datetime

from bson import ObjectId
from django.http import FileResponse
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import jwt_required, recruiter_required
from .services import (
    apply_for_job,
    get_my_application,
    get_my_applications,
    get_recruiter_applications,
    get_recruiter_candidates,
    get_recruiter_application_detail,
    get_recruiter_application_resume,
    update_recruiter_application_status,
    withdraw_my_application,
)
from .serializers import JobApplicationSerializer


from .job_services import (
    search_jobs,
    get_job_by_id,
)


def serialize_mongo_value(value):
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, list):
        return [serialize_mongo_value(item) for item in value]
    if isinstance(value, dict):
        return {
            key: serialize_mongo_value(item)
            for key, item in value.items()
            if key not in {"_id", "password", "password_hash", "file_path"}
        }
    return value


@api_view(["GET"])
def job_search(request):
    """
    Search and filter available jobs.
    """

    keyword = request.GET.get(
        "keyword"
    )

    location = request.GET.get(
        "location"
    )

    job_type = request.GET.get(
        "job_type"
    )

    work_mode = request.GET.get(
        "work_mode"
    )

    jobs = search_jobs(
        keyword=keyword,
        location=location,
        job_type=job_type,
        work_mode=work_mode,
    )

    return Response(
        {
            "success": True,
            "count": len(jobs),
            "jobs": jobs,
        }
    )


@api_view(["GET"])
def job_details(request, job_id):
    """
    Return an active job by ID.
    """
    job = get_job_by_id(job_id)

    if not job:
        return Response(
            {
                "success": False,
                "message": "Job not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "job": job,
        }
    )

@api_view(["POST"])
@jwt_required
def apply_job(request):
    """
    Apply for an active job.
    """

    serializer = JobApplicationSerializer(
        data=request.data
    )

    if not serializer.is_valid():

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


    user_id = request.jwt_user["user_id"]

    job_id = serializer.validated_data[
        "job_id"
    ]

    resume_id = serializer.validated_data[
        "resume_id"
    ]

    cover_letter = serializer.validated_data.get(
        "cover_letter",
        ""
    )


    application, error = apply_for_job(
        user_id=user_id,
        job_id=job_id,
        resume_id=resume_id,
        cover_letter=cover_letter,
    )


    if error:

        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


    return Response(
        {
            "success": True,
            "message": "Job application submitted successfully.",
            "application": application,
        },
        status=status.HTTP_201_CREATED,
    )

@api_view(["GET"])
@jwt_required
def my_applications(request):
    """
    Get all applications submitted
    by the logged-in job seeker.
    """

    user_id = request.jwt_user["user_id"]

    status_filter = request.GET.get(
        "status"
    )

    applications = get_my_applications(
        user_id=user_id,
        status_filter=status_filter,
    )

    return Response(
        {
            "success": True,
            "count": len(applications),
            "applications": applications,
        }
    )


@api_view(["GET"])
@jwt_required
@recruiter_required
def recruiter_applications(request):
    applications = get_recruiter_applications(
        request.jwt_user["user_id"]
    )

    return Response(
        {
            "success": True,
            "count": len(applications),
            "applications": applications,
        }
    )


@api_view(["GET"])
@jwt_required
@recruiter_required
def recruiter_candidates(request):
    candidates = get_recruiter_candidates(request.jwt_user["user_id"])
    return Response(
        {
            "success": True,
            "count": len(candidates),
            "candidates": [
                serialize_mongo_value(candidate)
                for candidate in candidates
            ],
        }
    )


@api_view(["GET", "PATCH"])
@jwt_required
@recruiter_required
def recruiter_application_detail(request, application_id):
    recruiter_id = request.jwt_user["user_id"]

    if request.method == "GET":
        detail = get_recruiter_application_detail(
            recruiter_id,
            application_id,
        )
        if not detail:
            return Response(
                {
                    "success": False,
                    "message": "Application not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        resume = detail["resume"] or {}
        return Response({
            "success": True,
            "application": serialize_mongo_value(detail["application"]),
            "job": serialize_mongo_value(detail["job"]),
            "candidate": serialize_mongo_value(detail["candidate"]),
            "resume": {
                **serialize_mongo_value(resume),
                "download_url": (
                    f"/applications/recruiter/{application_id}/resume/"
                ),
            },
            "screening": serialize_mongo_value(detail["screening"]),
        })

    new_status = request.data.get("status")
    if not isinstance(new_status, str) or not new_status.strip():
        return Response(
            {
                "success": False,
                "message": "A valid application status is required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    application, error = update_recruiter_application_status(
        recruiter_id,
        application_id,
        new_status,
    )
    if error:
        response_status = (
            status.HTTP_400_BAD_REQUEST
            if error == "Invalid application status."
            else status.HTTP_404_NOT_FOUND
        )
        return Response(
            {"success": False, "message": error},
            status=response_status,
        )
    return Response({
        "success": True,
        "message": "Application status updated.",
        "application": serialize_mongo_value(application),
    })


@api_view(["GET"])
@jwt_required
@recruiter_required
def recruiter_application_resume(request, application_id):
    resume = get_recruiter_application_resume(
        request.jwt_user["user_id"],
        application_id,
    )
    if not resume:
        return Response(
            {
                "success": False,
                "message": "Application or resume not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    file_path = resume.get("file_path")
    if not file_path or not os.path.isfile(file_path):
        return Response(
            {
                "success": False,
                "message": "Resume file is unavailable.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )
    return FileResponse(
        open(file_path, "rb"),
        content_type="application/pdf",
        as_attachment=True,
        filename=os.path.basename(
            resume.get("original_filename") or "candidate-resume.pdf"
        ),
    )


@api_view(["GET", "POST"])
@jwt_required
def application_status(request, application_id):
    """
    Get the status and details of an application belonging to the user.
    """
    user_id = request.jwt_user["user_id"]
    application = get_my_application(
        user_id=user_id,
        application_id=application_id,
    )

    if not application:
        return Response(
            {
                "success": False,
                "message": "Application not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "POST":
        application, error = withdraw_my_application(
            user_id=user_id,
            application_id=application_id,
        )
        if error:
            return Response(
                {
                    "success": False,
                    "message": error,
                },
                status=status.HTTP_400_BAD_REQUEST
                if error.startswith("This application")
                else status.HTTP_404_NOT_FOUND,
            )

    return Response(
        {
            "success": True,
            "application": application,
        }
    )