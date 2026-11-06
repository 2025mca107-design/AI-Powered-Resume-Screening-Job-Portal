"""
Dashboard APIs
AI-Powered Resume Screening & Job Portal
"""

from datetime import datetime

from bson import ObjectId

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from api.mongodb import (
    get_users_collection,
    get_job_seekers_collection,
    get_recruiters_collection,
    get_companies_collection,
    get_jobs_collection,
    get_resumes_collection,
    get_applications_collection,
)
from authentication.permissions import IsAdminRole


users_collection = get_users_collection()
job_seekers_collection = get_job_seekers_collection()
recruiters_collection = get_recruiters_collection()
companies_collection = get_companies_collection()
jobs_collection = get_jobs_collection()
resumes_collection = get_resumes_collection()
applications_collection = get_applications_collection()


def serialize_document(document):

    if not document:
        return None

    result = {}

    for key, value in document.items():
        if key in {"password", "password_hash"}:
            continue

        if isinstance(value, ObjectId):
            result[key] = str(value)

        elif isinstance(value, datetime):
            result[key] = value.isoformat()

        else:
            result[key] = value

    return result


@api_view(["GET"])
@permission_classes([AllowAny])
def dashboard_health(request):

    return Response({
        "success": True,
        "module": "Dashboard",
        "message": "Dashboard API is working.",
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdminRole])
def dashboard_stats(request):

    try:

        return Response({
            "success": True,

            "stats": {
                "total_users":
                    users_collection.count_documents({}),

                "total_job_seekers":
                    job_seekers_collection.count_documents({}),

                "total_recruiters":
                    recruiters_collection.count_documents({}),

                "total_companies":
                    companies_collection.count_documents({}),

                "total_jobs":
                    jobs_collection.count_documents({}),

                "total_resumes":
                    resumes_collection.count_documents({}),

                "total_applications":
                    applications_collection.count_documents({}),
            },

            "application_status": {

                "pending":
                    applications_collection.count_documents({
                        "$or": [
                            {"status": "pending"},
                            {"status": "Pending"},
                        ]
                    }),

                "shortlisted":
                    applications_collection.count_documents({
                        "$or": [
                            {"status": "shortlisted"},
                            {"status": "Shortlisted"},
                        ]
                    }),

                "hired":
                    applications_collection.count_documents({
                        "$or": [
                            {"status": "hired"},
                            {"status": "Hired"},
                        ]
                    }),
            },
        })

    except Exception as error:

        return Response(
            {
                "success": False,
                "message": "Dashboard statistics failed.",
                "error": str(error),
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def recent_jobs(request):

    try:

        jobs = (
            jobs_collection
            .find({
                "status": {
                    "$in": ["active", "Active", "open", "Open"],
                }
            })
            .sort("created_at", -1)
            .limit(10)
        )

        data = [
            serialize_document(job)
            for job in jobs
        ]

        return Response({
            "success": True,
            "count": len(data),
            "jobs": data,
        })

    except Exception as error:

        return Response(
            {
                "success": False,
                "message": "Recent jobs failed.",
                "error": str(error),
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdminRole])
def recent_users(request):

    try:

        users = (
            users_collection
            .find({}, {"password": 0, "password_hash": 0})
            .sort("created_at", -1)
            .limit(10)
        )

        data = [
            serialize_document(user)
            for user in users
        ]

        return Response({
            "success": True,
            "count": len(data),
            "users": data,
        })

    except Exception as error:

        return Response(
            {
                "success": False,
                "message": "Recent users failed.",
                "error": str(error),
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdminRole])
def summary(request):

    try:

        return Response({
            "success": True,

            "summary": {
                "users":
                    users_collection.count_documents({}),

                "job_seekers":
                    job_seekers_collection.count_documents({}),

                "recruiters":
                    recruiters_collection.count_documents({}),

                "companies":
                    companies_collection.count_documents({}),

                "jobs":
                    jobs_collection.count_documents({}),

                "resumes":
                    resumes_collection.count_documents({}),

                "applications":
                    applications_collection.count_documents({}),
            },
        })

    except Exception as error:

        return Response(
            {
                "success": False,
                "message": "Dashboard summary failed.",
                "error": str(error),
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )