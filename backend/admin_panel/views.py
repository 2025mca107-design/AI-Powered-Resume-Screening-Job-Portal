from datetime import date, datetime
from datetime import timezone as datetime_timezone

from bson import ObjectId
from rest_framework.views import APIView as RestFrameworkAPIView
from rest_framework.response import Response
from rest_framework import status

from api.mongodb import db
from authentication.authentication import MongoJWTAuthentication
from authentication.permissions import IsAdminRole


class APIView(RestFrameworkAPIView):
    authentication_classes = [MongoJWTAuthentication]
    permission_classes = [IsAdminRole]


def serialize_value(value):
    if isinstance(value, ObjectId):
        return str(value)

    if isinstance(value, (datetime, date)):
        return value.isoformat()

    if isinstance(value, list):
        return [serialize_value(item) for item in value]

    if isinstance(value, dict):
        return {
            key: serialize_value(item)
            for key, item in value.items()
        }

    return value


class AdminCollectionListView(APIView):
    collection_name = ""

    def get(self, request):
        try:
            documents = db[self.collection_name].find(
                {},
                {
                    "password": 0,
                    "password_hash": 0,
                },
            ).limit(100)

            data = [serialize_value(document) for document in documents]

            return Response(
                {
                    "success": True,
                    "data": data,
                },
                status=status.HTTP_200_OK,
            )
        except Exception as error:
            return Response(
                {
                    "success": False,
                    "message": f"Failed to load {self.collection_name}.",
                    "error": str(error),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminUsersView(AdminCollectionListView):
    collection_name = "users"


class AdminCompaniesView(AdminCollectionListView):
    collection_name = "companies"


class AdminJobsView(AdminCollectionListView):
    collection_name = "jobs"


class AdminApplicationsView(AdminCollectionListView):
    collection_name = "applications"


class AdminResumesView(AdminCollectionListView):
    collection_name = "resumes"


# ============================================================
# HELPER
# ============================================================

def get_collection(name):
    """
    Safely get a MongoDB collection.
    """
    return db[name]


# ============================================================
# ADMIN DASHBOARD
# ============================================================

class AdminDashboardView(APIView):
    """
    Admin dashboard statistics.
    """

    def get(self, request):
        try:
            users_collection = get_collection("users")
            jobs_collection = get_collection("jobs")
            companies_collection = get_collection("companies")
            applications_collection = get_collection("applications")
            resumes_collection = get_collection("resumes")

            total_users = users_collection.count_documents({})
            total_jobs = jobs_collection.count_documents({})
            total_companies = companies_collection.count_documents({})
            total_applications = applications_collection.count_documents({})
            total_resumes = resumes_collection.count_documents({})

            active_jobs = jobs_collection.count_documents({
                "status": {
                    "$in": ["active", "Active", "open", "Open"]
                }
            })

            pending_applications = applications_collection.count_documents({
                "status": {
                    "$in": ["pending", "Pending"]
                }
            })

            return Response(
                {
                    "success": True,
                    "data": {
                        "total_users": total_users,
                        "total_jobs": total_jobs,
                        "total_companies": total_companies,
                        "total_applications": total_applications,
                        "total_resumes": total_resumes,
                        "active_jobs": active_jobs,
                        "pending_applications": pending_applications,
                    }
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load dashboard statistics.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# RECENT USERS
# ============================================================

class RecentUsersView(APIView):
    """
    Return recently registered users.
    """

    def get(self, request):
        try:
            users_collection = get_collection("users")

            users = list(
                users_collection.find(
                    {},
                    {
                        "_id": 0,
                        "password": 0,
                        "password_hash": 0,
                    }
                )
                .sort("_id", -1)
                .limit(10)
            )

            return Response(
                {
                    "success": True,
                    "data": users,
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load recent users.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# RECENT JOBS
# ============================================================

class RecentJobsView(APIView):
    """
    Return recently posted jobs.
    """

    def get(self, request):
        try:
            jobs_collection = get_collection("jobs")

            jobs = list(
                jobs_collection.find(
                    {},
                    {
                        "_id": 0,
                    }
                )
                .sort("_id", -1)
                .limit(10)
            )

            return Response(
                {
                    "success": True,
                    "data": jobs,
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load recent jobs.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# FOOTER STATS
# ============================================================

class FooterStatsView(APIView):
    """
    Statistics displayed in the admin dashboard footer.
    """

    def get(self, request):
        try:
            users_collection = get_collection("users")
            jobs_collection = get_collection("jobs")
            companies_collection = get_collection("companies")
            applications_collection = get_collection("applications")

            total_users = users_collection.count_documents({})
            total_jobs = jobs_collection.count_documents({})
            total_companies = companies_collection.count_documents({})
            total_applications = applications_collection.count_documents({})

            return Response(
                {
                    "success": True,
                    "data": {
                        "users": total_users,
                        "jobs": total_jobs,
                        "companies": total_companies,
                        "applications": total_applications,
                    }
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load footer statistics.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# USER STATISTICS
# ============================================================

class UserStatsView(APIView):
    """
    User-related statistics.
    """

    def get(self, request):
        try:
            users_collection = get_collection("users")

            total = users_collection.count_documents({})

            job_seekers = users_collection.count_documents({
                "role": {
                    "$in": ["job_seeker", "jobseeker", "candidate", "Job Seeker"]
                }
            })

            recruiters = users_collection.count_documents({
                "role": {
                    "$in": ["recruiter", "employer", "Recruiter"]
                }
            })

            admins = users_collection.count_documents({
                "role": {
                    "$in": ["admin", "Admin"]
                }
            })

            return Response(
                {
                    "success": True,
                    "data": {
                        "total": total,
                        "job_seekers": job_seekers,
                        "recruiters": recruiters,
                        "admins": admins,
                    }
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load user statistics.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# APPLICATION STATISTICS
# ============================================================

class ApplicationStatsView(APIView):
    """
    Application statistics.
    """

    def get(self, request):
        try:
            applications_collection = get_collection("applications")

            total = applications_collection.count_documents({})

            pending = applications_collection.count_documents({
                "status": {
                    "$in": ["pending", "Pending"]
                }
            })

            shortlisted = applications_collection.count_documents({
                "status": {
                    "$in": ["shortlisted", "Shortlisted"]
                }
            })

            rejected = applications_collection.count_documents({
                "status": {
                    "$in": ["rejected", "Rejected"]
                }
            })

            hired = applications_collection.count_documents({
                "status": {
                    "$in": ["hired", "Hired", "accepted", "Accepted"]
                }
            })

            return Response(
                {
                    "success": True,
                    "data": {
                        "total": total,
                        "pending": pending,
                        "shortlisted": shortlisted,
                        "rejected": rejected,
                        "hired": hired,
                    }
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load application statistics.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# JOB STATISTICS
# ============================================================

class JobStatsView(APIView):
    """
    Job statistics.
    """

    def get(self, request):
        try:
            jobs_collection = get_collection("jobs")

            total = jobs_collection.count_documents({})

            active = jobs_collection.count_documents({
                "status": {
                    "$in": ["active", "Active", "open", "Open"]
                }
            })

            closed = jobs_collection.count_documents({
                "status": {
                    "$in": ["closed", "Closed", "inactive", "Inactive"]
                }
            })

            return Response(
                {
                    "success": True,
                    "data": {
                        "total": total,
                        "active": active,
                        "closed": closed,
                    }
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Failed to load job statistics.",
                    "error": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


def document_id_query(document_id):
    query_values = [{"_id": document_id}]
    if ObjectId.is_valid(document_id):
        query_values.append({"_id": ObjectId(document_id)})
    return {"$or": query_values}


def record_admin_action(request, action, target_id):
    get_collection("system_logs").insert_one({
        "actor_id": str(request.user.id),
        "action": action,
        "target_id": str(target_id),
        "created_at": datetime.now(datetime_timezone.utc),
    })


class AdminUserDetailView(APIView):
    def get(self, request, user_id):
        user = get_collection("users").find_one(
            document_id_query(user_id),
            {"password": 0, "password_hash": 0},
        )
        if not user:
            return Response(
                {"success": False, "message": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response({"success": True, "data": serialize_value(user)})

    def delete(self, request, user_id):
        result = get_collection("users").update_one(
            document_id_query(user_id),
            {
                "$set": {
                    "is_active": False,
                    "updated_at": datetime.now(datetime_timezone.utc),
                }
            },
        )
        if result.matched_count == 0:
            return Response(
                {"success": False, "message": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        record_admin_action(request, "user_deactivated", user_id)
        return Response({
            "success": True,
            "message": "User account deactivated.",
        })


class AdminJobDetailView(APIView):
    def get(self, request, job_id):
        job = get_collection("jobs").find_one(document_id_query(job_id))
        if not job:
            return Response(
                {"success": False, "message": "Job not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response({"success": True, "data": serialize_value(job)})

    def delete(self, request, job_id):
        result = get_collection("jobs").update_one(
            document_id_query(job_id),
            {
                "$set": {
                    "status": "closed",
                    "updated_at": datetime.now(datetime_timezone.utc),
                }
            },
        )
        if result.matched_count == 0:
            return Response(
                {"success": False, "message": "Job not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        record_admin_action(request, "job_closed", job_id)
        return Response({
            "success": True,
            "message": "Job closed.",
        })


class AdminLogsView(APIView):
    def get(self, request):
        logs = (
            get_collection("system_logs")
            .find({})
            .sort("created_at", -1)
            .limit(100)
        )
        return Response({
            "success": True,
            "data": [serialize_value(log) for log in logs],
        })