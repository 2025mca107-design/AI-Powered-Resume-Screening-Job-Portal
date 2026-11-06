from datetime import date, datetime, time, timezone
from uuid import uuid4

from .database import (
    companies_collection,
    recruiters_collection,
    jobs_collection,
)


def create_or_update_company(user_id, data):
    """
    Create or update the company belonging
    to the logged-in recruiter.
    """

    existing_company = companies_collection.find_one(
        {"owner_user_id": user_id}
    )

    now = datetime.now(timezone.utc)

    if existing_company:
        companies_collection.update_one(
            {"owner_user_id": user_id},
            {
                "$set": {
                    **data,
                    "updated_at": now,
                }
            },
        )

        company = companies_collection.find_one(
            {"owner_user_id": user_id}
        )

    else:
        company = {
            "company_id": str(uuid4()),
            "owner_user_id": user_id,
            **data,
            "created_at": now,
            "updated_at": now,
        }

        companies_collection.insert_one(company)

    company.pop("_id", None)

    return company


def get_my_company(user_id):
    """
    Get the company owned by the logged-in user.
    """

    company = companies_collection.find_one(
        {"owner_user_id": user_id}
    )

    if not company:
        return None

    company.pop("_id", None)

    return company


def create_or_update_recruiter(user_id, data):
    """
    Create or update recruiter profile.
    """

    existing_recruiter = recruiters_collection.find_one(
        {"user_id": user_id}
    )

    now = datetime.now(timezone.utc)

    if existing_recruiter:
        recruiters_collection.update_one(
            {"user_id": user_id},
            {
                "$set": {
                    **data,
                    "updated_at": now,
                }
            },
        )

        recruiter = recruiters_collection.find_one(
            {"user_id": user_id}
        )

    else:
        company = get_my_company(user_id)

        recruiter = {
            "recruiter_id": str(uuid4()),
            "user_id": user_id,
            "company_id": (
                company.get("company_id")
                if company
                else None
            ),
            **data,
            "created_at": now,
            "updated_at": now,
        }

        recruiters_collection.insert_one(recruiter)

    recruiter.pop("_id", None)

    return recruiter


def get_my_recruiter_profile(user_id):
    """
    Get logged-in recruiter's profile.
    """

    recruiter = recruiters_collection.find_one(
        {"user_id": user_id}
    )

    if not recruiter:
        return None

    recruiter.pop("_id", None)

    return recruiter


def create_job(user_id, data):
    company = companies_collection.find_one({"owner_user_id": user_id})

    if not company:
        return None, "Company profile not found."

    company_id = company.get("company_id")
    if not company_id:
        company_id = str(uuid4())
        companies_collection.update_one(
            {"_id": company["_id"]},
            {"$set": {"company_id": company_id}},
        )

    now = datetime.now(timezone.utc)
    job_data = dict(data)
    deadline = job_data.get("application_deadline")
    if isinstance(deadline, date) and not isinstance(deadline, datetime):
        job_data["application_deadline"] = datetime.combine(
            deadline,
            time.min,
            tzinfo=timezone.utc,
        )

    job = {
        "job_id": str(uuid4()),
        "recruiter_user_id": user_id,
        "company_id": company_id,
        "company_name": company.get("company_name", ""),
        **job_data,
        "required_skills": [
            str(skill).strip().lower()
            for skill in data.get("required_skills", [])
        ],
        "created_at": now,
        "updated_at": now,
    }

    jobs_collection.insert_one(job)
    job.pop("_id", None)
    return job, None


def get_recruiter_jobs(user_id):
    jobs = list(
        jobs_collection.find(
            {"recruiter_user_id": user_id}
        ).sort("created_at", -1)
    )

    for job in jobs:
        job.pop("_id", None)

    return jobs


def get_recruiter_job(user_id, job_id):
    job = jobs_collection.find_one(
        {
            "job_id": job_id,
            "recruiter_user_id": user_id,
        }
    )

    if not job:
        return None

    job.pop("_id", None)
    return job


def update_job(user_id, job_id, data):
    existing_job = jobs_collection.find_one(
        {
            "job_id": job_id,
            "recruiter_user_id": user_id,
        }
    )

    if not existing_job:
        return None

    update_data = dict(data)
    if "required_skills" in update_data:
        update_data["required_skills"] = [
            str(skill).strip().lower()
            for skill in update_data["required_skills"]
        ]

    update_data["updated_at"] = datetime.now(timezone.utc)
    jobs_collection.update_one(
        {
            "job_id": job_id,
            "recruiter_user_id": user_id,
        },
        {"$set": update_data},
    )

    return get_recruiter_job(user_id, job_id)


def delete_job(user_id, job_id):
    result = jobs_collection.delete_one(
        {
            "job_id": job_id,
            "recruiter_user_id": user_id,
        }
    )
    return result.deleted_count > 0
