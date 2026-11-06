from datetime import datetime

from api.mongodb import external_jobs_collection

from .client import JobsAcareClient


class JobsAcareService:
    def __init__(self):
        self.client = JobsAcareClient()

    def normalize_job(self, job):
        if not isinstance(job, dict):
            job = {}

        raw_skills = job.get("skills") or job.get("required_skills") or []
        if isinstance(raw_skills, str):
            raw_skills = [raw_skills]

        return {
            "external_source": "JobsAcare",
            "external_id": str(
                job.get("id")
                or job.get("job_id")
                or job.get("_id")
                or ""
            ),
            "title": (
                job.get("title")
                or job.get("job_title")
                or "Untitled Job"
            ),
            "company": (
                job.get("company")
                or job.get("company_name")
                or job.get("employer")
                or "Company"
            ),
            "location": (
                job.get("location")
                or job.get("city")
                or job.get("work_location")
                or "Not specified"
            ),
            "description": (
                job.get("description")
                or job.get("job_description")
                or ""
            ),
            "skills": raw_skills,
            "job_type": (
                job.get("job_type")
                or job.get("employment_type")
                or job.get("type")
                or "Full Time"
            ),
            "experience": (
                job.get("experience")
                or job.get("experience_required")
                or ""
            ),
            "salary": (
                job.get("salary")
                or job.get("salary_range")
                or job.get("compensation")
                or ""
            ),
            "application_url": (
                job.get("application_url")
                or job.get("apply_url")
                or job.get("applyLink")
                or ""
            ),
            "source_data": job,
            "updated_at": datetime.utcnow(),
        }

    def sync_jobs(self, params=None):
        result = self.client.get_jobs(params)

        if not result["success"]:
            return result

        raw_jobs = result.get("jobs", [])

        if isinstance(raw_jobs, dict):
            raw_jobs = (
                raw_jobs.get("jobs")
                or raw_jobs.get("results")
                or raw_jobs.get("data")
                or []
            )

        normalized_jobs = []

        for job in raw_jobs:
            normalized = self.normalize_job(job)
            if not normalized["external_id"]:
                continue

            external_jobs_collection.update_one(
                {
                    "external_source": "JobsAcare",
                    "external_id": normalized["external_id"],
                },
                {
                    "$set": normalized,
                    "$setOnInsert": {"created_at": datetime.utcnow()},
                },
                upsert=True,
            )
            normalized_jobs.append(normalized)

        return {
            "success": True,
            "count": len(normalized_jobs),
            "jobs": normalized_jobs,
        }

    def get_local_jobs(self, filters=None):
        filters = filters or {}
        query = {"external_source": "JobsAcare"}

        if filters.get("search"):
            search = filters["search"]
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"company": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}},
            ]

        if filters.get("location"):
            query["location"] = {"$regex": filters["location"], "$options": "i"}

        jobs = list(
            external_jobs_collection.find(query)
            .sort("updated_at", -1)
            .limit(100)
        )

        for job in jobs:
            job["_id"] = str(job["_id"])

        return jobs
