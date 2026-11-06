"""Tests for the current authentication API views."""

from types import SimpleNamespace
from unittest.mock import patch

from bson import ObjectId

from django.contrib.auth.hashers import check_password
from django.test import SimpleTestCase
from rest_framework import status
from rest_framework.test import APIRequestFactory

from .views import forgot_password, login, register, reset_password


class RegisterViewTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.valid_data = {
            "first_name": "Test",
            "last_name": "User",
            "email": "test@example.com",
            "phone": "9876543210",
            "password": "Test@12345",
            "confirm_password": "Test@12345",
            "role": "job_seeker",
        }

    def post_register(self, data):
        request = self.factory.post(
            "/api/auth/register/",
            data,
            format="json",
        )
        return register(request)

    def test_successful_registration(self):
        inserted_id = "507f1f77bcf86cd799439011"
        stored_user = {
            "_id": inserted_id,
            "email": self.valid_data["email"],
            "first_name": self.valid_data["first_name"],
        }

        with patch("authentication.views.users_collection") as users, patch(
            "authentication.views.job_seekers_collection"
        ) as job_seekers:
            users.find_one.side_effect = [None, stored_user]
            users.insert_one.return_value = SimpleNamespace(
                inserted_id=inserted_id,
            )

            response = self.post_register(self.valid_data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["message"], "Registration successful.")
        self.assertTrue(response.data["access_token"])
        users.insert_one.assert_called_once()
        job_seekers.insert_one.assert_called_once()

    def test_invalid_registration_data_is_rejected(self):
        invalid_cases = [
            ({"first_name": ""}, "first name"),
            ({"last_name": ""}, "last name"),
            ({"email": "invalid-email"}, "valid email"),
            ({"phone": "123"}, "phone number"),
            (
                {"password": "short", "confirm_password": "short"},
                "8 characters",
            ),
            (
                {"password": "password123", "confirm_password": "password123"},
                "too common",
            ),
            ({"confirm_password": "Different@123"}, "passwords do not match"),
            ({"role": "admin"}, "role"),
        ]

        for updates, expected_message in invalid_cases:
            with self.subTest(expected_message=expected_message):
                response = self.post_register({**self.valid_data, **updates})

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                )
                self.assertIn(
                    expected_message,
                    response.data["message"].lower(),
                )

    def test_duplicate_email_is_rejected(self):
        with patch("authentication.views.users_collection") as users:
            users.find_one.return_value = {
                "_id": "existing-user",
                "email": self.valid_data["email"],
            }

            response = self.post_register(self.valid_data)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertFalse(response.data["success"])
        self.assertIn("email", response.data["message"].lower())

    def test_forgot_password_response_does_not_disclose_unknown_email(self):
        request = self.factory.post(
            "/api/auth/forgot-password/",
            {"email": "missing@example.com"},
            format="json",
        )
        with patch("authentication.views.users_collection") as users:
            users.find_one.return_value = None
            response = forgot_password(request)

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        self.assertNotIn("reset_url", response.data)
        self.assertIn("If this email is registered", response.data["message"])

    def test_reset_password_consumes_single_use_token(self):
        user_id = "507f1f77bcf86cd799439011"
        request = self.factory.post(
            "/api/auth/reset-password/",
            {
                "uid": user_id,
                "token": "one-time-secret",
                "password": "NewPassword123",
                "new_password": "NewPassword123",
                "confirm_password": "NewPassword123",
            },
            format="json",
        )
        reset_record = {
            "_id": "reset-record",
            "user_id": user_id,
        }
        with patch("authentication.views.password_reset_collection") as resets, patch(
            "authentication.views.users_collection"
        ) as users:
            resets.find_one.return_value = reset_record
            resets.update_one.return_value.modified_count = 1
            users.find_one.return_value = {
                "_id": user_id,
                "password": "old-hash",
            }

            response = reset_password(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        resets.update_one.assert_called_once()
        users.update_one.assert_called_once()


class LoginViewTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.password = "Test@12345"

    def post_login(self, email="test@example.com", password=None):
        request = self.factory.post(
            "/api/auth/login/",
            {
                "email": email,
                "password": password or self.password,
            },
            format="json",
        )
        return login(request)

    def test_successful_login_migrates_legacy_plaintext_password(self):
        user = {
            "_id": ObjectId(),
            "email": "test@example.com",
            "password": self.password,
            "role": "job_seeker",
            "is_active": True,
        }

        with patch("authentication.views.users_collection") as users:
            users.find_one.return_value = user
            response = self.post_login()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertTrue(response.data["access_token"])
        self.assertTrue(response.data["refresh_token"])

        updated_fields = users.update_one.call_args.args[1]["$set"]
        self.assertNotEqual(updated_fields["password"], self.password)
        self.assertTrue(check_password(self.password, updated_fields["password"]))

    def test_incorrect_legacy_password_is_rejected(self):
        user = {
            "_id": ObjectId(),
            "email": "test@example.com",
            "password": self.password,
            "role": "job_seeker",
            "is_active": True,
        }

        with patch("authentication.views.users_collection") as users:
            users.find_one.return_value = user
            response = self.post_login(password="Incorrect@123")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        users.update_one.assert_not_called()

    def test_django_hashed_password_login_does_not_rewrite_password(self):
        stored_password = "pbkdf2_sha256$1500000$salt$encoded-password"
        user = {
            "_id": ObjectId(),
            "email": "test@example.com",
            "password": stored_password,
            "role": "job_seeker",
            "is_active": True,
        }

        with patch("authentication.views.users_collection") as users, patch(
            "authentication.views.check_password",
            return_value=True,
        ):
            users.find_one.return_value = user
            response = self.post_login()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        updated_fields = users.update_one.call_args.args[1]["$set"]
        self.assertNotIn("password", updated_fields)