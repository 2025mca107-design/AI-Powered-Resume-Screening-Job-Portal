from datetime import datetime, timezone
from uuid import uuid4

from api.mongodb import (
    get_ai_screening_collection,
    get_job_seekers_collection,
    get_users_collection,
)
from resumes.database import resumes_collection
from recruiters.database import jobs_collection

from .database import applications_collection


users_collection = get_users_collection()
job_seekers_collection = get_job_seekers_collection()
ai_screening_collection = get_ai_screening_collection()
RECRUITER_APPLICATION_STATUSES = {
    "applied",
    "reviewing",
    "shortlisted",
    "interview",
    "hired",
    "rejected",
}


def apply_for_job(
    user_id,
    job_id,
    resume_id,
    cover_letter=""
):
    """
    Create a job application for a job seeker.
    """

    # ==========================================
    # 1. CHECK JOB
    # ==========================================

    job = jobs_collection.find_one({
        "job_id": job_id,
        "status": "active",
    })

    if not job:
        return None, "Job not found or is not active."

    # ==========================================
    # 2. CHECK RESUME
    # ==========================================

    resume = resumes_collection.find_one({
        "resume_id": resume_id,
        "user_id": user_id,
    })

    if not resume:
        return None, "Resume not found."

    # ==========================================
    # 3. CHECK RESUME PROCESSING
    # ==========================================

    if resume.get("processing_status") != "completed":
        return (
            None,
            "Please process your resume before applying."
        )

    # ==========================================
    # 4. CHECK DUPLICATE APPLICATION
    # ==========================================

    existing_application = applications_collection.find_one({
        "job_id": job_id,
        "job_seeker_id": user_id,
    })

    if existing_application:
        return (
            None,
            "You have already applied for this job."
        )

    # ==========================================
    # 5. GET COMPANY
    # ==========================================

    company_id = job.get("company_id")

    # ==========================================
    # 6. CREATE APPLICATION
    # ==========================================

    now = datetime.now(timezone.utc)

    application = {
        "application_id": str(uuid4()),

        "job_id": job_id,

        "job_seeker_id": user_id,

        "resume_id": resume_id,

        "company_id": company_id,

        "company_name": job.get(
            "company_name",
            ""
        ),

        "job_title": job.get(
            "title",
            ""
        ),

        "resume_filename": resume.get(
            "original_filename",
            ""
        ),

        "cover_letter": cover_letter,

        "status": "applied",

        "applied_at": now,

        "updated_at": now,
    }

    # ==========================================
    # 7. SAVE APPLICATION
    # ==========================================

    result = applications_collection.insert_one(
        application
    )

    if not result.inserted_id:
        return None, "Failed to create application."

    # MongoDB ObjectId should not be returned
    application.pop("_id", None)

    return application, None


def get_my_application(
    user_id,
    application_id
):
    """
    Get a specific application belonging
    to the logged-in job seeker.
    """

    application = applications_collection.find_one({
        "application_id": application_id,
        "job_seeker_id": user_id,
    })

    if not application:
        return None

    # Remove MongoDB ObjectId
    application.pop("_id", None)

    return application


def withdraw_my_application(user_id, application_id):
    """Withdraw an application owned by the requesting job seeker."""
    application = get_my_application(user_id, application_id)
    if not application:
        return None, "Application not found."

    current_status = str(application.get("status", "applied")).strip().lower()
    if current_status in {
        "withdrawn",
        "rejected",
        "hired",
    }:
        return None, "This application can no longer be withdrawn."

    now = datetime.now(timezone.utc)
    result = applications_collection.update_one(
        {
            "application_id": application_id,
            "job_seeker_id": user_id,
        },
        {
            "$set": {
                "status": "withdrawn",
                "updated_at": now,
            }
        },
    )
    if result.matched_count != 1:
        return None, "Application not found."

    application["status"] = "withdrawn"
    application["updated_at"] = now
    return application, None


def get_my_applications(
    user_id,
    status_filter=None
):
    """
    Get all applications submitted
    by the logged-in job seeker.
    """

    query = {
        "job_seeker_id": user_id
    }

    if status_filter:
        query["status"] = status_filter

    applications = list(
        applications_collection.find(
            query
        ).sort(
            "applied_at",
            -1
        )
    )

    for application in applications:
        application.pop("_id", None)

    return applications


def get_recruiter_applications(user_id):
    """Return applications submitted to jobs owned by a recruiter."""
    recruiter_job_ids = [
        job["job_id"]
        for job in jobs_collection.find(
            {"recruiter_user_id": user_id},
            {"job_id": 1},
        )
    ]

    if not recruiter_job_ids:
        return []

    applications = list(
        applications_collection.find(
            {"job_id": {"$in": recruiter_job_ids}}
        ).sort("applied_at", -1)
    )

    for application in applications:
        application.pop("_id", None)

    return applications


def get_recruiter_candidates(user_id):
    """Return candidate, job, and screening details for owned applications."""
    candidates = []
    for application in get_recruiter_applications(user_id):
        application_id = application.get("application_id")
        if not application_id:
            continue

        detail = get_recruiter_application_detail(user_id, application_id)
        if detail:
            candidates.append(detail)

    return candidates


def get_recruiter_application_detail(user_id, application_id):
    application = applications_collection.find_one({
        "application_id": application_id,
    })
    if not application:
        return None

    job = jobs_collection.find_one({
        "job_id": application.get("job_id"),
        "recruiter_user_id": user_id,
    })
    if not job:
        return None

    candidate_id = str(application.get("job_seeker_id", ""))
    candidate_user = users_collection.find_one({"user_id": candidate_id})
    if not candidate_user:
        from bson import ObjectId

        if ObjectId.is_valid(candidate_id):
            candidate_user = users_collection.find_one(
                {"_id": ObjectId(candidate_id)}
            )
    profile = job_seekers_collection.find_one({"user_id": candidate_id})
    if not profile:
        from bson import ObjectId

        if ObjectId.is_valid(candidate_id):
            profile = job_seekers_collection.find_one(
                {"user_id": ObjectId(candidate_id)}
            )

    resume = resumes_collection.find_one({
        "resume_id": application.get("resume_id"),
        "user_id": candidate_id,
    })

    screening = ai_screening_collection.find_one({
        "job_id": application.get("job_id"),
        "resume_id": application.get("resume_id"),
        "user_id": candidate_id,
    }, sort=[("screened_at", -1)])

    name = " ".join(
        str(value).strip()
        for value in (
            (profile or {}).get("first_name")
            or (candidate_user or {}).get("first_name", ""),
            (profile or {}).get("last_name")
            or (candidate_user or {}).get("last_name", ""),
        )
        if value
    )
    parsed_data = (resume or {}).get("parsed_data") or {}
    candidate = {
        "user_id": candidate_id,
        "name": name or parsed_data.get("name") or "Candidate",
        "email": (profile or {}).get("email")
        or (candidate_user or {}).get("email")
        or parsed_data.get("email", ""),
        "phone": (profile or {}).get("phone")
        or (candidate_user or {}).get("phone")
        or parsed_data.get("phone", ""),
        "location": (profile or {}).get("location", ""),
        "education": (profile or {}).get("education", ""),
        "experience": (profile or {}).get("experience", ""),
        "skills": (resume or {}).get("skills") or parsed_data.get("skills", []),
        "profile_completion": (profile or {}).get("profile_completion", 0),
    }
    resume_data = {
        "resume_id": (resume or {}).get("resume_id"),
        "file_name": (resume or {}).get("original_filename", ""),
        "file_size": (resume or {}).get("file_size", 0),
        "uploaded_at": (resume or {}).get("created_at"),
        "processing_status": (resume or {}).get("processing_status", ""),
    }
    screening_data = None
    if screening:
        screening_data = {
            key: screening.get(key)
            for key in (
                "match_percentage",
                "resume_score",
                "matched_skills",
                "missing_skills",
                "required_skills",
                "screened_at",
            )
        }
    result = {
        "application": application,
        "job": {
            "job_id": job.get("job_id"),
            "title": job.get("title", ""),
            "required_skills": job.get("required_skills", []),
        },
        "candidate": candidate,
        "resume": resume_data,
        "screening": screening_data,
    }
    return result


def update_recruiter_application_status(user_id, application_id, new_status):
    normalized_status = str(new_status).strip().lower()
    if normalized_status not in RECRUITER_APPLICATION_STATUSES:
        return None, "Invalid application status."

    detail = get_recruiter_application_detail(user_id, application_id)
    if not detail:
        return None, "Application not found."

    now = datetime.now(timezone.utc)
    update_result = applications_collection.update_one(
        {"application_id": application_id},
        {
            "$set": {
                "status": normalized_status,
                "updated_at": now,
            }
        },
    )
    if update_result.matched_count != 1:
        return None, "Application not found."
    detail["application"]["status"] = normalized_status
    detail["application"]["updated_at"] = now
    return detail["application"], None


def get_recruiter_application_resume(user_id, application_id):
    detail = get_recruiter_application_detail(user_id, application_id)
    if not detail or not detail["resume"]["resume_id"]:
        return None
    return resumes_collection.find_one({
        "resume_id": detail["resume"]["resume_id"],
        "user_id": detail["candidate"]["user_id"],
    })