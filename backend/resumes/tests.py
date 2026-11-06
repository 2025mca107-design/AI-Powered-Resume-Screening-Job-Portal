from django.test import TestCase

from .resume_parser import calculate_resume_score


class ResumeScoreTests(TestCase):
    def test_empty_resume_scores_zero(self):
        self.assertEqual(calculate_resume_score("", {}), 0)

    def test_complete_resume_scores_one_hundred(self):
        text = (
            "Summary Experience Education Projects 5 years 30% "
            "Python Django React JavaScript MongoDB"
        )
        parsed_data = {
            "name": "Jane Doe",
            "email": "jane@example.com",
            "phone": "+91 9876543210",
            "skills": ["python", "django", "react", "javascript", "mongodb"],
        }

        self.assertEqual(calculate_resume_score(text, parsed_data), 100)

    def test_skill_score_is_capped_at_five_skills(self):
        text = ""
        parsed_data = {"skills": ["python", "django", "react", "java", "sql", "aws"]}

        self.assertEqual(calculate_resume_score(text, parsed_data), 20)
