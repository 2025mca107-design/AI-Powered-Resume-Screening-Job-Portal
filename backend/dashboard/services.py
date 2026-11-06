from datetime import datetime

from applications.database import applications_collection
from recruiters.database import jobs_collection
from resumes.database import resumes_collection


def serialize_mongo_document(document):
    """
    Convert MongoDB ObjectId and datetime values
    into JSON-safe values.
    """

    if not document:
        return None

    result = {}

    for key, value in document.items():
        if key == "_id":
            result["id"] = str(value)

        elif isinstance(value, datetime):
            result[key] = value.isoformat()

        else:
            result[key] = value

    return result


def get_job_seeker_dashboard(user_id):
    """
    Build complete dashboard data for a job seeker.
    """

    # --------------------------------------------------
    # APPLICATIONS
    # --------------------------------------------------

    total_applications = applications_collection.count_documents({
        "job_seeker_id": user_id
    })

    pending_applications = applications_collection.count_documents({
        "job_seeker_id": user_id,
        "status": "pending"
    })

    shortlisted_applications = applications_collection.count_documents({
        "job_seeker_id": user_id,
        "status": "shortlisted"
    })

    rejected_applications = applications_collection.count_documents({
        "job_seeker_id": user_id,
        "status": "rejected"
    })

    accepted_applications = applications_collection.count_documents({
        "job_seeker_id": user_id,
        "status": {
            "$in": [
                "accepted",
                "selected"
            ]
        }
    })

    # --------------------------------------------------
    # RESUME
    # --------------------------------------------------

    resume = resumes_collection.find_one(
        {"user_id": user_id},
        sort=[("created_at", -1)]
    )

    resume_uploaded = resume is not None

    resume_score = 0

    if resume:
        resume_score = (
            resume.get("resume_score")
            or resume.get("ai_score")
            or resume.get("score")
            or 0
        )

    # --------------------------------------------------
    # RECENT APPLICATIONS
    # --------------------------------------------------

    recent_applications_cursor = applications_collection.find(
        {"job_seeker_id": user_id}
    ).sort(
        "created_at",
        -1
    ).limit(5)

    recent_applications = []

    for application in recent_applications_cursor:

        application_data = serialize_mongo_document(application)

        job_id = application.get("job_id")

        if job_id:
            job = jobs_collection.find_one({
                "$or": [
                    {"job_id": job_id},
                    {"id": job_id}
                ]
            })

            if job:
                application_data["job"] = {
                    "job_id": job.get("job_id") or str(job.get("_id")),
                    "title": job.get("title", "Unknown Job"),
                    "company_name": (
                        job.get("company_name")
                        or job.get("company")
                        or "Unknown Company"
                    ),
                    "location": job.get("location", ""),
                }

        recent_applications.append(application_data)

    # --------------------------------------------------
    # RECOMMENDED JOBS
    # --------------------------------------------------

    recommended_jobs_cursor = jobs_collection.find({
        "$or": [
            {"status": "active"},
            {"is_active": True}
        ]
    }).sort(
        "created_at",
        -1
    ).limit(5)

    recommended_jobs = []

    for job in recommended_jobs_cursor:

        job_data = serialize_mongo_document(job)

        recommended_jobs.append({
            "job_id": job.get("job_id") or str(job.get("_id")),
            "title": job.get("title", "Untitled Job"),
            "company_name": (
                job.get("company_name")
                or job.get("company")
                or "Unknown Company"
            ),
            "location": job.get("location", ""),
            "job_type": job.get("job_type", ""),
            "skills": job.get("skills", []),
            "match_percentage": job.get(
                "match_percentage",
                None
            )
        })

    # --------------------------------------------------
    # PROFILE COMPLETION
    # --------------------------------------------------

    profile_completion = 20

    if resume_uploaded:
        profile_completion += 40

    if total_applications > 0:
        profile_completion += 20

    if resume_score > 0:
        profile_completion += 20

    profile_completion = min(profile_completion, 100)

    # --------------------------------------------------
    # FINAL RESPONSE
    # --------------------------------------------------

    return {
        "profile_completion": profile_completion,

        "resume": {
            "uploaded": resume_uploaded,
            "score": resume_score
        },

        "applications": {
            "total": total_applications,
            "pending": pending_applications,
            "shortlisted": shortlisted_applications,
            "rejected": rejected_applications,
            "accepted": accepted_applications
        },

        "recommended_jobs": recommended_jobs,

        "recent_applications": recent_applications
    }