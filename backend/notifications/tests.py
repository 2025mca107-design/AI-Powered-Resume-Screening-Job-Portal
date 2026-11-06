from datetime import datetime, timezone
from unittest import TestCase
from unittest.mock import MagicMock, patch

from .services import get_recruiter_notifications


class RecruiterNotificationsTests(TestCase):
    @patch("notifications.services.notifications_collection")
    @patch("notifications.services.applications_collection")
    @patch("notifications.services.jobs_collection")
    def test_notifications_are_created_for_recruiter_applications(
        self,
        jobs_collection,
        applications_collection,
        notifications_collection,
    ):
        applied_at = datetime(2026, 10, 7, tzinfo=timezone.utc)
        jobs_collection.find.return_value = [
            {"job_id": "job-1", "title": "Backend Engineer"}
        ]
        application = {
            "application_id": "application-1",
            "job_id": "job-1",
            "job_title": "Backend Engineer",
            "applied_at": applied_at,
        }
        application_cursor = MagicMock()
        application_cursor.sort.return_value = [application]
        applications_collection.find.return_value = application_cursor
        notifications_cursor = MagicMock()
        notifications_cursor.sort.return_value = [
            {
                "_id": "application-1",
                "notification_id": "application-1",
                "recruiter_user_id": "recruiter-1",
                "type": "application",
                "title": "New application received",
                "message": "A candidate applied for Backend Engineer.",
                "created_at": applied_at,
                "read": False,
                "deleted": False,
            }
        ]
        notifications_collection.find.return_value = notifications_cursor

        result = get_recruiter_notifications("recruiter-1")

        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["id"], "application-1")
        self.assertEqual(result[0]["type"], "application")
        self.assertFalse(result[0]["read"])
        self.assertNotIn("recruiter_user_id", result[0])
        notifications_collection.update_one.assert_called_once()
