from django.test import SimpleTestCase


class JobsAcareServiceTests(SimpleTestCase):
    def test_normalize_job_extracts_core_fields(self):
        from integrations.jobsacare.services import JobsAcareService

        service = JobsAcareService()
        payload = {
            "id": "job-123",
            "title": "Python Developer",
            "company_name": "Acme Labs",
            "location": "Remote",
            "description": "Build APIs.",
            "required_skills": ["Python", "Django"],
            "employment_type": "Full Time",
            "experience_required": "2+ years",
            "salary_range": "₹12-18 LPA",
            "apply_url": "https://example.com/apply",
        }

        normalized = service.normalize_job(payload)

        self.assertEqual(normalized["external_id"], "job-123")
        self.assertEqual(normalized["title"], "Python Developer")
        self.assertEqual(normalized["company"], "Acme Labs")
        self.assertEqual(normalized["location"], "Remote")
        self.assertEqual(normalized["job_type"], "Full Time")
        self.assertEqual(normalized["salary"], "₹12-18 LPA")
        self.assertEqual(normalized["application_url"], "https://example.com/apply")
        self.assertEqual(normalized["external_source"], "JobsAcare")
