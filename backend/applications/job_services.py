from recruiters.database import jobs_collection


def search_jobs(
    keyword=None,
    location=None,
    job_type=None,
    work_mode=None,
    status="active",
):
    """
    Search and filter active jobs.
    """

    query = {
        "status": status
    }

    if keyword:
        query["$or"] = [
            {
                "title": {
                    "$regex": keyword,
                    "$options": "i"
                }
            },
            {
                "description": {
                    "$regex": keyword,
                    "$options": "i"
                }
            },
            {
                "company_name": {
                    "$regex": keyword,
                    "$options": "i"
                }
            },
            {
                "required_skills": {
                    "$regex": keyword,
                    "$options": "i"
                }
            },
        ]

    if location:
        query["location"] = {
            "$regex": location,
            "$options": "i"
        }

    if job_type:
        query["job_type"] = {
            "$regex": job_type,
            "$options": "i"
        }

    if work_mode:
        query["work_mode"] = {
            "$regex": work_mode,
            "$options": "i"
        }

    jobs = list(
        jobs_collection.find(
            query
        ).sort(
            "created_at",
            -1
        )
    )

    for job in jobs:
        job.pop("_id", None)

    return jobs


def get_job_by_id(job_id):
    """
    Get an active job by ID.
    """

    job = jobs_collection.find_one(
        {
            "job_id": job_id,
            "status": "active"
        }
    )

    if not job:
        return None

    job.pop("_id", None)

    return job