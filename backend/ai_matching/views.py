from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import (
    jwt_required,
    recruiter_required,
)

from .serializers import (
    JobRecommendationSerializer,
    CandidateRecommendationSerializer,
)

from .services import (
    recommend_jobs,
    recommend_candidates,
)


@api_view(["GET"])
def ai_matching_health(request):
    return Response({
        "success": True,
        "service": "AI matching",
        "message": "AI matching API is running",
    })


@api_view(["POST"])
@jwt_required
def recommended_jobs_api(request):
    """
    Get AI recommended jobs
    for the logged-in job seeker.
    """

    serializer = JobRecommendationSerializer(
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

    recommendations, error = recommend_jobs(
        resume_id=serializer.validated_data[
            "resume_id"
        ],
        user_id=user_id,
        limit=serializer.validated_data[
            "limit"
        ],
    )

    if error:

        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "count": len(recommendations),
            "recommendations": recommendations,
        }
    )


@api_view(["POST"])
@jwt_required
@recruiter_required
def recommended_candidates_api(request):
    """
    Get AI recommended candidates
    for a job.
    """

    serializer = CandidateRecommendationSerializer(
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

    recommendations, error = recommend_candidates(
        job_id=serializer.validated_data[
            "job_id"
        ],
        limit=serializer.validated_data[
            "limit"
        ],
    )

    if error:

        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "count": len(recommendations),
            "candidates": recommendations,
        }
    )