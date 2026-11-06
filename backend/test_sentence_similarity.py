import unittest

from ai_matching.services import calculate_text_similarity


resume_text = """
Python developer with experience in
machine learning, natural language
processing, Django, React and MongoDB.
"""


job_text = """
Looking for an AI engineer with skills
in ML, NLP, Python and web application
development.
"""


class TextSimilarityTests(unittest.TestCase):
    def test_related_resume_and_job_text_have_a_percentage_score(self):
        score = calculate_text_similarity(resume_text, job_text)

        self.assertGreater(score, 0)
        self.assertLessEqual(score, 100)