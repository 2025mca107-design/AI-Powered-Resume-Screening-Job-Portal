from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import (
    jwt_required,
    recruiter_required,
)

from .serializers import (
    CompanyProfileSerializer,
    RecruiterProfileSerializer,
    JobSerializer,
)

from .services import (
    create_or_update_company,
    get_my_company,
    create_or_update_recruiter,
    get_my_recruiter_profile,
    create_job,
    get_recruiter_jobs,
    get_recruiter_job,
    update_job,
    delete_job,
)


# ==========================================
# COMPANY PROFILE
# ==========================================

@api_view(["GET"])
@jwt_required
@recruiter_required
def my_company(request):
    """
    Get the logged-in recruiter's company.
    """

    user_id = request.jwt_user["user_id"]

    company = get_my_company(user_id)

    if not company:
        return Response(
            {
                "success": False,
                "message": "Company profile not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "company": company,
        }
    )


@api_view(["POST", "PUT", "PATCH"])
@jwt_required
@recruiter_required
def save_company(request):
    """
    Create or update a company profile.
    """

    serializer = CompanyProfileSerializer(
        data=request.data,
        partial=request.method in ["PUT", "PATCH"],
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

    company = create_or_update_company(
        user_id,
        serializer.validated_data,
    )

    return Response(
        {
            "success": True,
            "message": "Company profile saved successfully.",
            "company": company,
        },
        status=status.HTTP_201_CREATED,
    )


# ==========================================
# RECRUITER PROFILE
# ==========================================

@api_view(["GET"])
@jwt_required
@recruiter_required
def my_recruiter_profile(request):
    """
    Get logged-in recruiter profile.
    """

    user_id = request.jwt_user["user_id"]

    recruiter = get_my_recruiter_profile(user_id)

    if not recruiter:
        return Response(
            {
                "success": False,
                "message": "Recruiter profile not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "recruiter": recruiter,
        }
    )


@api_view(["POST", "PUT", "PATCH"])
@jwt_required
@recruiter_required
def save_recruiter_profile(request):
    """
    Create or update recruiter profile.
    """

    serializer = RecruiterProfileSerializer(
        data=request.data,
        partial=request.method in ["PUT", "PATCH"],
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

    recruiter = create_or_update_recruiter(
        user_id,
        serializer.validated_data,
    )

    return Response(
        {
            "success": True,
            "message": "Recruiter profile saved successfully.",
            "recruiter": recruiter,
        },
        status=status.HTTP_201_CREATED,
    )

@api_view(["POST"])
@jwt_required
@recruiter_required
def create_recruiter_job(request):
    """
    Create a new job.
    """

    serializer = JobSerializer(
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

    job, error = create_job(
        user_id=user_id,
        data=serializer.validated_data,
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
            "message": "Job posted successfully.",
            "job": job,
        },
        status=status.HTTP_201_CREATED,
    )



@api_view(["GET"])
@jwt_required
@recruiter_required
def list_recruiter_jobs(request):
    """
    Get all jobs created by the recruiter.
    """

    user_id = request.jwt_user["user_id"]

    jobs = get_recruiter_jobs(
        user_id
    )

    return Response(
        {
            "success": True,
            "count": len(jobs),
            "jobs": jobs,
        }
    )

@api_view(["GET"])
@jwt_required
@recruiter_required
def recruiter_job_detail(
    request,
    job_id
):
    """
    Get one job.
    """

    user_id = request.jwt_user["user_id"]

    job = get_recruiter_job(
        user_id,
        job_id
    )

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

@api_view(["PUT", "PATCH"])
@jwt_required
@recruiter_required
def update_recruiter_job(
    request,
    job_id
):
    """
    Update a recruiter job.
    """

    serializer = JobSerializer(
        data=request.data,
        partial=True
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

    job = update_job(
        user_id=user_id,
        job_id=job_id,
        data=serializer.validated_data,
    )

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
            "message": "Job updated successfully.",
            "job": job,
        }
    )


@api_view(["DELETE"])
@jwt_required
@recruiter_required
def remove_recruiter_job(
    request,
    job_id
):
    """
    Delete a recruiter job.
    """

    user_id = request.jwt_user["user_id"]

    deleted = delete_job(
        user_id,
        job_id
    )

    if not deleted:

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
            "message": "Job deleted successfully.",
        }
    )