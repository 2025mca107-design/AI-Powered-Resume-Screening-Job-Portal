from datetime import date, datetime, timezone
from django.test import TestCase
from unittest.mock import patch
from bson import BSON

from .services import create_job


class CreateJobTests(TestCase):
    @patch("recruiters.services.jobs_collection")
    @patch("recruiters.services.companies_collection")
    def test_create_job_adds_missing_legacy_company_id(
        self,
        companies_collection,
        jobs_collection,
    ):
        companies_collection.find_one.return_value = {
            "_id": "legacy-company",
            "owner_user_id": "recruiter-1",
            "company_name": "Example Company",
        }

        job, error = create_job(
            "recruiter-1",
            {
                "title": "Backend Engineer",
                "description": "Build backend services.",
                "required_skills": ["Python"],
            },
        )

        self.assertIsNone(error)
        self.assertIsNotNone(job)
        self.assertTrue(job["company_id"])
        self.assertEqual(job["required_skills"], ["python"])
        companies_collection.update_one.assert_called_once()
        jobs_collection.insert_one.assert_called_once()

    @patch("recruiters.services.jobs_collection")
    @patch("recruiters.services.companies_collection")
    def test_create_job_converts_deadline_to_mongo_compatible_datetime(
        self,
        companies_collection,
        jobs_collection,
    ):
        companies_collection.find_one.return_value = {
            "_id": "company-1",
            "company_id": "company-id-1",
            "owner_user_id": "recruiter-1",
            "company_name": "Example Company",
        }

        job, error = create_job(
            "recruiter-1",
            {
                "title": "Backend Engineer",
                "description": "Build backend services.",
                "required_skills": ["Python"],
                "application_deadline": date(2026, 10, 20),
            },
        )

        self.assertIsNone(error)
        self.assertEqual(
            job["application_deadline"],
            datetime(2026, 10, 20, tzinfo=timezone.utc),
        )
        BSON.encode(job)
        jobs_collection.insert_one.assert_called_once()
