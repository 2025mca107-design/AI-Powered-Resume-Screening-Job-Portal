from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase

from . import services


class RecruiterApplicationServiceTests(SimpleTestCase):
    @patch.object(services, "get_recruiter_application_detail")
    @patch.object(services, "get_recruiter_applications")
    def test_recruiter_candidates_only_return_resolvable_owned_applications(
        self,
        get_applications,
        get_detail,
    ):
        get_applications.return_value = [
            {"application_id": "application-1"},
            {"application_id": "application-2"},
            {},
        ]
        get_detail.side_effect = [
            {"application": {"application_id": "application-1"}},
            None,
        ]

        candidates = services.get_recruiter_candidates("recruiter-1")

        self.assertEqual(
            candidates,
            [{"application": {"application_id": "application-1"}}],
        )
        self.assertEqual(get_detail.call_count, 2)

    @patch.object(services, "jobs_collection")
    @patch.object(services, "applications_collection")
    def test_application_detail_is_hidden_from_non_owner(
        self, applications_collection, jobs_collection
    ):
        applications_collection.find_one.return_value = {
            "application_id": "application-1",
            "job_id": "job-1",
            "job_seeker_id": "candidate-1",
        }
        jobs_collection.find_one.return_value = None

        detail = services.get_recruiter_application_detail(
            "recruiter-2", "application-1"
        )

        self.assertIsNone(detail)
        jobs_collection.find_one.assert_called_once_with({
            "job_id": "job-1",
            "recruiter_user_id": "recruiter-2",
        })

    @patch.object(services, "applications_collection")
    def test_invalid_status_is_rejected_without_updating(
        self, applications_collection
    ):
        application, error = services.update_recruiter_application_status(
            "recruiter-1", "application-1", "not-a-status"
        )

        self.assertIsNone(application)
        self.assertEqual(error, "Invalid application status.")
        applications_collection.update_one.assert_not_called()

    @patch.object(services, "applications_collection")
    @patch.object(services, "get_recruiter_application_detail")
    def test_status_update_requires_an_owned_application(
        self, get_detail, applications_collection
    ):
        get_detail.return_value = {
            "application": {"application_id": "application-1"}
        }
        applications_collection.update_one.return_value = MagicMock(
            matched_count=1
        )

        application, error = services.update_recruiter_application_status(
            "recruiter-1", "application-1", "SHORTLISTED"
        )

        self.assertIsNone(error)
        self.assertEqual(application["status"], "shortlisted")
        applications_collection.update_one.assert_called_once()
        get_detail.assert_called_once_with("recruiter-1", "application-1")


class JobSeekerApplicationServiceTests(SimpleTestCase):
    @patch.object(services, "applications_collection")
    @patch.object(services, "get_my_application")
    def test_withdraw_updates_only_owned_application(
        self, get_application, applications_collection
    ):
        get_application.return_value = {
            "application_id": "application-1",
            "status": "applied",
        }
        applications_collection.update_one.return_value = MagicMock(
            matched_count=1
        )

        application, error = services.withdraw_my_application(
            "candidate-1",
            "application-1",
        )

        self.assertIsNone(error)
        self.assertEqual(application["status"], "withdrawn")
        applications_collection.update_one.assert_called_once()

    @patch.object(services, "applications_collection")
    @patch.object(services, "get_my_application")
    def test_terminal_application_cannot_be_withdrawn(
        self, get_application, applications_collection
    ):
        get_application.return_value = {
            "application_id": "application-1",
            "status": "hired",
        }

        application, error = services.withdraw_my_application(
            "candidate-1",
            "application-1",
        )

        self.assertIsNone(application)
        self.assertEqual(error, "This application can no longer be withdrawn.")
        applications_collection.update_one.assert_not_called()
