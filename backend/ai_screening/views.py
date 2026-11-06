from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import jwt_required

from .serializers import ScreeningSerializer
from .services import screen_resume


@api_view(["POST"])
@jwt_required
def screen_resume_api(request):
    """
    Screen a job seeker's resume
    against a job.
    """

    serializer = ScreeningSerializer(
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

    user_id = request.jwt_user[
        "user_id"
    ]

    job_id = serializer.validated_data[
        "job_id"
    ]

    resume_id = serializer.validated_data[
        "resume_id"
    ]

    result, error = screen_resume(
        job_id=job_id,
        resume_id=resume_id,
        user_id=user_id,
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
            "message": "Resume screening completed.",
            "screening": result,
        },
        status=status.HTTP_201_CREATED,
    )