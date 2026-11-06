"""
Job Seeker APIs
AI-Powered Resume Screening & Job Portal
MongoDB + Django REST Framework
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
    get_resumes_collection,
    get_applications_collection,
    get_jobs_collection,
)


# =========================================================
# MONGODB COLLECTIONS
# =========================================================

users_collection = get_users_collection()
job_seekers_collection = get_job_seekers_collection()
resumes_collection = get_resumes_collection()
applications_collection = get_applications_collection()
jobs_collection = get_jobs_collection()


# =========================================================
# HELPER: SERIALIZE MONGODB DOCUMENT
# =========================================================

def serialize_document(document):

    if not document:
        return None

    result = {}

    for key, value in document.items():

        if isinstance(value, ObjectId):

            result[key] = str(value)

        elif isinstance(value, datetime):

            result[key] = value.isoformat()

        elif isinstance(value, list):

            result[key] = [
                str(item)
                if isinstance(item, ObjectId)
                else item
                for item in value
            ]

        elif isinstance(value, dict):

            result[key] = serialize_document(value)

        else:

            result[key] = value

    return result


# =========================================================
# GET AUTHENTICATED USER ID
# =========================================================

def get_authenticated_user_id(request):

    try:

        if (
            request.user
            and request.user.is_authenticated
        ):

            return str(request.user.id)

    except Exception:

        pass

    try:

        if request.auth:

            user_id = request.auth.get(
                "user_id"
            )

            if user_id:

                return str(user_id)

    except Exception:

        pass

    return None


# =========================================================
# FIND USER
# =========================================================

def find_user(user_id):

    if not user_id:

        return None

    try:

        if ObjectId.is_valid(user_id):

            user = users_collection.find_one(
                {
                    "_id": ObjectId(user_id)
                }
            )

            if user:

                return user

    except Exception:

        pass

    return users_collection.find_one(
        {
            "_id": user_id
        }
    )


# =========================================================
# FIND JOB SEEKER
# =========================================================

def find_job_seeker(user_id):

    if not user_id:

        return None

    try:

        if ObjectId.is_valid(user_id):

            profile = (
                job_seekers_collection.find_one(
                    {
                        "user_id": ObjectId(user_id)
                    }
                )
            )

            if profile:

                return profile

    except Exception:

        pass

    profile = (
        job_seekers_collection.find_one(
            {
                "user_id": user_id
            }
        )
    )

    if profile:

        return profile

    return None


# =========================================================
# USER ID QUERY
# =========================================================

def build_user_query(
    user_id,
    fields=None
):

    if fields is None:

        fields = [
            "user_id",
            "job_seeker_id",
            "candidate_id",
            "applicant_id",
        ]

    queries = []

    for field in fields:

        queries.append(
            {
                field: user_id
            }
        )

    try:

        if ObjectId.is_valid(user_id):

            object_id = ObjectId(
                user_id
            )

            for field in fields:

                queries.append(
                    {
                        field: object_id
                    }
                )

    except Exception:

        pass

    return {
        "$or": queries
    }


# =========================================================
# HEALTH
# =========================================================

@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):

    return Response(
        {
            "success": True,
            "module": "Job Seeker",
            "message": "Job Seeker API is working.",
        },
        status=status.HTTP_200_OK,
    )


# =========================================================
# PROFILE
# =========================================================

@api_view(["GET", "PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def profile(request):

    user_id = get_authenticated_user_id(
        request
    )

    if not user_id:

        return Response(
            {
                "success": False,
                "message": "Authenticated user ID not found.",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = find_user(user_id)

    job_seeker = find_job_seeker(
        user_id
    )

    if not user:

        return Response(
            {
                "success": False,
                "message": "User not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    # -----------------------------------------------------
    # GET
    # -----------------------------------------------------

    if request.method == "GET":

        data = {}

        if user:

            data.update(
                serialize_document(user)
            )

        if job_seeker:

            data.update(
                serialize_document(
                    job_seeker
                )
            )

        return Response(
            {
                "success": True,
                "message":
                    "Job seeker profile retrieved successfully.",
                "data": data,
            },
            status=status.HTTP_200_OK,
        )

    # -----------------------------------------------------
    # UPDATE
    # -----------------------------------------------------

    incoming_data = (
        request.data.copy()
    )

    allowed_user_fields = [
        "first_name",
        "last_name",
        "email",
        "phone",
        "name",
    ]

    allowed_profile_fields = [
        "first_name",
        "last_name",
        "phone",
        "education",
        "professional_info",
        "skills",
        "experience",
        "location",
        "bio",
        "date_of_birth",
        "gender",
    ]

    user_updates = {}

    profile_updates = {}

    for key, value in incoming_data.items():

        if key in allowed_user_fields:

            user_updates[key] = value

        if key in allowed_profile_fields:

            profile_updates[key] = value

    user_updates["updated_at"] = datetime.utcnow()

    if user_updates:

        if ObjectId.is_valid(user_id):

            users_collection.update_one(
                {
                    "_id": ObjectId(user_id)
                },
                {
                    "$set": user_updates
                }
            )

        else:

            users_collection.update_one(
                {
                    "_id": user_id
                },
                {
                    "$set": user_updates
                }
            )

    profile_updates["updated_at"] = datetime.utcnow()

    if job_seeker:

        job_seekers_collection.update_one(
            {
                "_id": job_seeker["_id"]
            },
            {
                "$set": profile_updates
            }
        )

    else:

        profile_document = {
            "user_id": (
                ObjectId(user_id)
                if ObjectId.is_valid(user_id)
                else user_id
            ),
            **profile_updates,
            "created_at": datetime.utcnow(),
        }

        job_seekers_collection.insert_one(
            profile_document
        )

    return Response(
        {
            "success": True,
            "message":
                "Job seeker profile updated successfully.",
        },
        status=status.HTTP_200_OK,
    )


# =========================================================
# DASHBOARD
# =========================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard(request):

    user_id = get_authenticated_user_id(
        request
    )

    if not user_id:

        return Response(
            {
                "success": False,
                "message":
                    "Authentication user ID not found.",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = find_user(user_id)

    job_seeker = find_job_seeker(
        user_id
    )

    if not user:

        return Response(
            {
                "success": False,
                "message": "User not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    # =====================================================
    # APPLICATIONS
    # =====================================================

    application_query = build_user_query(
        user_id,
        [
            "user_id",
            "job_seeker_id",
            "candidate_id",
            "applicant_id",
        ]
    )

    total_applications = (
        applications_collection.count_documents(
            application_query
        )
    )

    recent_cursor = (
        applications_collection
        .find(application_query)
        .sort(
            "created_at",
            -1
        )
        .limit(5)
    )

    recent_applications = [
        serialize_document(item)
        for item in recent_cursor
    ]

    # =====================================================
    # RESUME
    # =====================================================

    resume_query = build_user_query(
        user_id,
        [
            "user_id",
            "job_seeker_id",
            "candidate_id",
        ]
    )

    resume = (
        resumes_collection.find_one(
            resume_query,
            sort=[
                (
                    "created_at",
                    -1
                )
            ],
        )
    )

    resume_score = 0

    if resume:

        resume_score = (
            resume.get(
                "resume_score"
            )
            or resume.get(
                "ats_score"
            )
            or resume.get(
                "score"
            )
            or 0
        )

    # =====================================================
    # ACTIVE JOBS
    # =====================================================

    active_job_query = {
        "$or": [
            {
                "status": "active"
            },
            {
                "status": "Active"
            },
            {
                "is_active": True
            },
        ]
    }

    total_jobs = (
        jobs_collection.count_documents(
            active_job_query
        )
    )

    recommended_cursor = (
        jobs_collection
        .find(active_job_query)
        .sort(
            "created_at",
            -1
        )
        .limit(6)
    )

    recommended_jobs = [
        serialize_document(job)
        for job in recommended_cursor
    ]

    # =====================================================
    # PROFILE COMPLETION
    # =====================================================

    profile_data = (
        job_seeker
        or user
        or {}
    )

    profile_fields = [
        "first_name",
        "last_name",
        "email",
        "phone",
        "education",
        "skills",
        "experience",
        "location",
    ]

    completed = 0

    for field in profile_fields:

        value = profile_data.get(
            field
        )

        if value:

            completed += 1

    profile_completion = round(
        (
            completed
            /
            len(profile_fields)
        )
        * 100
    )

    # =====================================================
    # AI MATCH SCORE
    # =====================================================

    best_application = (
        applications_collection.find_one(
            application_query,
            sort=[
                (
                    "ai_match_score",
                    -1
                ),
                (
                    "match_score",
                    -1
                ),
                (
                    "created_at",
                    -1
                ),
            ],
        )
    )

    ai_match_score = 0

    if best_application:

        ai_match_score = (
            best_application.get(
                "ai_match_score"
            )
            or best_application.get(
                "match_score"
            )
            or 0
        )

    # =====================================================
    # NAME
    # =====================================================

    first_name = ""

    last_name = ""

    if job_seeker:

        first_name = (
            job_seeker.get(
                "first_name"
            )
            or ""
        )

        last_name = (
            job_seeker.get(
                "last_name"
            )
            or ""
        )

    if not first_name:

        first_name = (
            user.get(
                "first_name"
            )
            or user.get(
                "name"
            )
            or ""
        )

    if not last_name:

        last_name = (
            user.get(
                "last_name"
            )
            or ""
        )

    # =====================================================
    # RESPONSE
    # =====================================================

    return Response(
        {
            "success": True,

            "message":
                "Job seeker dashboard retrieved successfully.",

            "user": {
                "id": user_id,
                "first_name": first_name,
                "last_name": last_name,
                "email": user.get(
                    "email",
                    ""
                ),
            },

            "stats": {
                "recommended_jobs":
                    total_jobs,

                "applications":
                    total_applications,

                "resume_score":
                    resume_score,

                "ai_match_score":
                    ai_match_score,

                "profile_completion":
                    profile_completion,
            },

            "recent_applications":
                recent_applications,

            "recommended_jobs_list":
                recommended_jobs,

            "resume":
                (
                    serialize_document(
                        resume
                    )
                    if resume
                    else None
                ),
        },
        status=status.HTTP_200_OK,
    )


# =========================================================
# RECOMMENDED JOBS
# =========================================================

@api_view(["GET"])
@permission_classes([AllowAny])
def recommended_jobs(request):

    search = request.query_params.get(
        "search",
        ""
    ).strip()

    location = request.query_params.get(
        "location",
        ""
    ).strip()

    job_type = request.query_params.get(
        "job_type",
        ""
    ).strip()

    experience = request.query_params.get(
        "experience",
        ""
    ).strip()

    query = {
        "$or": [
            {
                "status": "active"
            },
            {
                "status": "Active"
            },
            {
                "is_active": True
            },
        ]
    }

    filters = []

    if search:

        filters.append(
            {
                "$or": [
                    {
                        "title": {
                            "$regex": search,
                            "$options": "i",
                        }
                    },
                    {
                        "job_title": {
                            "$regex": search,
                            "$options": "i",
                        }
                    },
                    {
                        "company": {
                            "$regex": search,
                            "$options": "i",
                        }
                    },
                    {
                        "skills": {
                            "$regex": search,
                            "$options": "i",
                        }
                    },
                ]
            }
        )

    if location:

        filters.append(
            {
                "location": {
                    "$regex": location,
                    "$options": "i",
                }
            }
        )

    if job_type:

        filters.append(
            {
                "job_type": {
                    "$regex": job_type,
                    "$options": "i",
                }
            }
        )

    if experience:

        filters.append(
            {
                "experience": {
                    "$regex": experience,
                    "$options": "i",
                }
            }
        )

    if filters:

        query = {
            "$and": [
                query,
                *filters,
            ]
        }

    jobs_cursor = (
        jobs_collection
        .find(query)
        .sort(
            "created_at",
            -1
        )
        .limit(50)
    )

    jobs = [
        serialize_document(job)
        for job in jobs_cursor
    ]

    return Response(
        {
            "success": True,
            "count": len(jobs),
            "jobs": jobs,
        },
        status=status.HTTP_200_OK,
    )


# =========================================================
# MY APPLICATIONS
# =========================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def applications(request):

    user_id = get_authenticated_user_id(
        request
    )

    if not user_id:

        return Response(
            {
                "success": False,
                "message":
                    "Authentication user ID not found.",
                "applications": [],
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    query = build_user_query(
        user_id,
        [
            "user_id",
            "job_seeker_id",
            "candidate_id",
            "applicant_id",
        ]
    )

    cursor = (
        applications_collection
        .find(query)
        .sort(
            "created_at",
            -1
        )
    )

    application_list = [
        serialize_document(item)
        for item in cursor
    ]

    return Response(
        {
            "success": True,
            "count": len(application_list),
            "applications":
                application_list,
        },
        status=status.HTTP_200_OK,
    )