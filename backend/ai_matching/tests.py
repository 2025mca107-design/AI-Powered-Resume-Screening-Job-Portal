from unittest.mock import patch

from django.test import SimpleTestCase

from .services import extract_skills, recommend_candidates, recommend_jobs


class SkillExtractionTests(SimpleTestCase):
	def test_skill_extraction_does_not_match_partial_tokens(self):
		self.assertEqual(
			extract_skills("C developer with React.js experience"),
			["c", "react.js"],
		)


class RecommendationTests(SimpleTestCase):
	@patch("recruiters.database.jobs_collection.find")
	@patch("resumes.database.resumes_collection.find_one")
	def test_recommend_jobs_ranks_matches_and_limits_results(
		self,
		find_resume,
		find_jobs,
	):
		find_resume.return_value = {
			"raw_text": "Python Django developer",
			"skills": ["Python", "Django"],
		}
		find_jobs.return_value = [
			{
				"job_id": "low-match",
				"title": "Excel analyst",
				"description": "Excel reporting",
				"required_skills": ["excel"],
			},
			{
				"job_id": "high-match",
				"title": "Python developer",
				"description": "Django backend",
				"required_skills": ["python", "django"],
			},
		]

		recommendations, error = recommend_jobs(
			"resume-1",
			"user-1",
			limit=1,
		)

		self.assertIsNone(error)
		self.assertEqual(len(recommendations), 1)
		self.assertEqual(recommendations[0]["job_id"], "high-match")
		find_resume.assert_called_once_with(
			{"resume_id": "resume-1", "user_id": "user-1"}
		)
		find_jobs.assert_called_once_with({"status": "active"})

	@patch("resumes.database.resumes_collection.find_one")
	def test_recommend_jobs_rejects_resume_owned_by_another_user(
		self,
		find_resume,
	):
		find_resume.return_value = None

		recommendations, error = recommend_jobs("resume-1", "user-1")

		self.assertEqual(recommendations, [])
		self.assertEqual(error, "Resume not found.")

	@patch("resumes.database.resumes_collection.find")
	@patch("recruiters.database.jobs_collection.find_one")
	def test_recommend_candidates_ranks_candidates(
		self,
		find_job,
		find_resumes,
	):
		find_job.return_value = {
			"job_id": "job-1",
			"title": "Python developer",
			"description": "Django backend",
			"required_skills": ["python", "django"],
		}
		find_resumes.return_value = [
			{
				"resume_id": "candidate-1",
				"user_id": "user-1",
				"skills": ["excel"],
			},
			{
				"resume_id": "candidate-2",
				"user_id": "user-2",
				"skills": ["python", "django"],
			},
		]

		recommendations, error = recommend_candidates("job-1", limit=2)

		self.assertIsNone(error)
		self.assertEqual(
			[item["resume_id"] for item in recommendations],
			["candidate-2", "candidate-1"],
		)
