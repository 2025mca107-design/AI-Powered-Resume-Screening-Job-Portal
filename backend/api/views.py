from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .mongodb import check_mongodb_connection


@api_view(["GET"])
def mongodb_status(request):
    """
    Check MongoDB connection.
    """

    result = check_mongodb_connection()

    if result.get("success"):
        return Response(
            result,
            status=status.HTTP_200_OK
        )

    return Response(
        result,
        status=status.HTTP_503_SERVICE_UNAVAILABLE
    )


@api_view(["GET"])
def mongodb_test(request):
    """
    MongoDB test endpoint.
    """

    result = check_mongodb_connection()

    if result.get("success"):
        return Response(
            {
                "success": True,
                "message": "MongoDB test successful",
                "database": result.get("database"),
            },
            status=status.HTTP_200_OK
        )

    return Response(
        {
            "success": False,
            "message": "MongoDB test failed",
            "error": result.get("error"),
            "database": result.get("database"),
        },
        status=status.HTTP_503_SERVICE_UNAVAILABLE
    )


@api_view(["GET"])
def api_home(request):
    """
    API home/status endpoint.
    """

    return Response({
        "success": True,
        "project": "AI-Powered Resume Screening & Job Portal",
        "message": "Django REST API is running",
        "mongodb": "Use /api/mongodb-status/ to check MongoDB",
    })