from datetime import datetime, timedelta, timezone
import hashlib
import logging
import re
import secrets
from smtplib import SMTPException

from bson import ObjectId
from pymongo.errors import DuplicateKeyError

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.password_validation import validate_password
from django.core.mail import send_mail
from django.utils.http import urlencode

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken

from api.mongodb import get_collection
from api.mongodb import (
    get_users_collection,
    get_job_seekers_collection,
    get_recruiters_collection,
)


users_collection = get_users_collection()
job_seekers_collection = get_job_seekers_collection()
recruiters_collection = get_recruiters_collection()
password_reset_collection = get_collection("password_resets")
logger = logging.getLogger(__name__)


def password_validation_message(password):
    if len(password) < 8:
        return "Password must contain at least 8 characters."

    try:
        validate_password(password)
    except ValidationError as error:
        return " ".join(error.messages)

    return None


# ============================================================
# SERIALIZER
# ============================================================

def serialize_user(user):

    if not user:
        return None

    data = {}

    for key, value in user.items():

        if isinstance(value, ObjectId):
            data[key] = str(value)

        elif isinstance(value, datetime):
            data[key] = value.isoformat()

        elif key in {"password", "password_hash"}:
            continue

        else:
            data[key] = value

    return data


# ============================================================
# REGISTER
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):

    data = request.data

    first_name = str(
        data.get("first_name", "")
    ).strip()

    last_name = str(
        data.get("last_name", "")
    ).strip()

    email = str(
        data.get("email", "")
    ).strip().lower()

    password = str(
        data.get("password", "")
    )

    role = str(
        data.get("role", "job_seeker")
    ).strip().lower()

    phone = str(
        data.get("phone", "")
    ).strip()

    # --------------------------------------------------------
    # Validation
    # --------------------------------------------------------

    if not first_name:
        return Response(
            {
                "success": False,
                "message": "First name is required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not last_name:
        return Response(
            {
                "success": False,
                "message": "Last name is required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not email:
        return Response(
            {
                "success": False,
                "message": "Email is required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_email(email)
    except ValidationError:
        return Response(
            {
                "success": False,
                "message": "Enter a valid email address.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(re.sub(r"\D", "", phone)) < 10:
        return Response(
            {
                "success": False,
                "message": "Enter a valid phone number.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    password_error = password_validation_message(password)
    if password_error:
        return Response(
            {
                "success": False,
                "message": password_error,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if password != str(data.get("confirm_password", "")):
        return Response(
            {
                "success": False,
                "message": "Passwords do not match.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if role not in ["job_seeker", "recruiter"]:
        return Response(
            {
                "success": False,
                "message": "Role must be job_seeker or recruiter.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    # --------------------------------------------------------
    # Duplicate email
    # --------------------------------------------------------

    existing_user = users_collection.find_one({
        "email": email
    })

    if existing_user:

        return Response(
            {
                "success": False,
                "message": "An account with this email already exists.",
            },
            status=status.HTTP_409_CONFLICT,
        )

    # --------------------------------------------------------
    # Create user
    # --------------------------------------------------------

    now = datetime.now(timezone.utc)

    user_document = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "password": make_password(password),
        "phone": phone,
        "role": role,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }

    try:

        result = users_collection.insert_one(
            user_document
        )

    except DuplicateKeyError:

        return Response(
            {
                "success": False,
                "message": "Email already registered.",
            },
            status=status.HTTP_409_CONFLICT,
        )

    user_id = result.inserted_id

    # --------------------------------------------------------
    # Create role profile
    # --------------------------------------------------------

    if role == "job_seeker":

        job_seekers_collection.insert_one({
            "user_id": user_id,
            "first_name": first_name,
            "last_name": last_name,
            "email": email,
            "phone": phone,
            "education": "",
            "skills": [],
            "experience": "",
            "location": "",
            "profile_completion": 25,
            "created_at": now,
            "updated_at": now,
        })

    elif role == "recruiter":

        recruiters_collection.insert_one({
            "user_id": user_id,
            "first_name": first_name,
            "last_name": last_name,
            "email": email,
            "phone": phone,
            "company_id": None,
            "created_at": now,
            "updated_at": now,
        })

    # --------------------------------------------------------
    # JWT
    # --------------------------------------------------------

    refresh = RefreshToken()

    refresh["user_id"] = str(user_id)
    refresh["email"] = email
    refresh["role"] = role

    access = refresh.access_token

    access["user_id"] = str(user_id)
    access["email"] = email
    access["role"] = role

    # --------------------------------------------------------
    # Response
    # --------------------------------------------------------

    user = users_collection.find_one({
        "_id": user_id
    })

    return Response(
        {
            "success": True,
            "message": "Registration successful.",

            "user": serialize_user(user),

            "access_token": str(access),
            "refresh_token": str(refresh),
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# LOGIN
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):

    data = request.data

    email = str(
        data.get("email", "")
    ).strip().lower()

    password = str(
        data.get("password", "")
    )

    if not email or not password:

        return Response(
            {
                "success": False,
                "message": "Email and password are required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = users_collection.find_one({
        "email": email
    })

    if not user:

        return Response(
            {
                "success": False,
                "message": "Invalid email or password.",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    stored_password = user.get(
        "password",
        ""
    )

    password_matches = (
        isinstance(stored_password, str)
        and check_password(password, stored_password)
    )
    legacy_password = (
        isinstance(stored_password, str)
        and "$" not in stored_password
        and secrets.compare_digest(
            password.encode("utf-8"),
            stored_password.encode("utf-8"),
        )
    )

    if not password_matches and not legacy_password:

        return Response(
            {
                "success": False,
                "message": "Invalid email or password.",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if user.get("is_active") is False:

        return Response(
            {
                "success": False,
                "message": "This account is inactive.",
            },
            status=status.HTTP_403_FORBIDDEN,
        )

    user_id = str(
        user["_id"]
    )

    role = user.get(
        "role",
        "job_seeker"
    )

    refresh = RefreshToken()

    refresh["user_id"] = user_id
    refresh["email"] = email
    refresh["role"] = role

    access = refresh.access_token

    access["user_id"] = user_id
    access["email"] = email
    access["role"] = role

    users_collection.update_one(
        {
            "_id": user["_id"]
        },
        {
            "$set": {
                "last_login": datetime.now(timezone.utc),
                **(
                    {
                        "password": make_password(password),
                        "updated_at": datetime.now(timezone.utc),
                    }
                    if legacy_password
                    else {}
                ),
            }
        }
    )

    return Response(
        {
            "success": True,
            "message": "Login successful.",

            "user": serialize_user(user),

            "access_token": str(access),
            "refresh_token": str(refresh),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# CURRENT USER
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    user_id = (
        request.auth.get("user_id")
        if request.auth
        else getattr(request.user, "id", None)
    )

    if not user_id:

        return Response(
            {
                "success": False,
                "message": "User ID not found.",
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user_query = (
        {"_id": ObjectId(str(user_id))}
        if ObjectId.is_valid(str(user_id))
        else {"_id": str(user_id)}
    )
    user = users_collection.find_one(user_query)

    if not user:

        return Response(
            {
                "success": False,
                "message": "User not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "user": serialize_user(user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# LOGOUT
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def logout(request):

    return Response(
        {
            "success": True,
            "message": "Logout successful. Remove the token from the client.",
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# AUTH HEALTH
# ============================================================

@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):

    return Response(
        {
            "success": True,
            "module": "Authentication",
            "message": "Authentication API is working.",
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def forgot_password(request):
    email = str(request.data.get("email", "")).strip().lower()
    try:
        validate_email(email)
    except ValidationError:
        return Response(
            {"success": False, "message": "Enter a valid email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = users_collection.find_one({"email": email})
    if user:
        now = datetime.now(timezone.utc)
        raw_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        password_reset_collection.update_many(
            {"user_id": user["_id"], "used": False},
            {"$set": {"used": True, "used_at": now}},
        )
        password_reset_collection.insert_one({
            "user_id": user["_id"],
            "token_hash": token_hash,
            "used": False,
            "created_at": now,
            "expires_at": now + timedelta(hours=1),
        })

        query = urlencode({"uid": str(user["_id"]), "token": raw_token})
        reset_url = f"{settings.FRONTEND_BASE_URL}/reset-password?{query}"
        try:
            send_mail(
                "Reset your Resume Portal password",
                (
                    "Use this link to reset your password. "
                    "It expires in one hour:\n\n"
                    f"{reset_url}"
                ),
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
        except (SMTPException, OSError) as error:
            logger.exception("Unable to send password reset email.")
            password_reset_collection.update_one(
                {"token_hash": token_hash, "used": False},
                {"$set": {"used": True, "used_at": datetime.now(timezone.utc)}},
            )
            return Response(
                {
                    "success": False,
                    "message": "Unable to send the password reset email.",
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    return Response(
        {
            "success": True,
            "message": (
                "If this email is registered, a password reset link has been sent."
            ),
        },
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def reset_password(request):
    raw_token = str(request.data.get("token", "")).strip()
    new_password = str(
        request.data.get("new_password")
        or request.data.get("password", "")
    )
    confirm_password = str(request.data.get("confirm_password", ""))

    if not raw_token:
        return Response(
            {"success": False, "message": "Reset token is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    password_error = password_validation_message(new_password)
    if password_error:
        return Response(
            {
                "success": False,
                "message": password_error,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    if new_password != confirm_password:
        return Response(
            {"success": False, "message": "Passwords do not match."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc)
    reset_record = password_reset_collection.find_one({
        "token_hash": token_hash,
        "used": False,
        "expires_at": {"$gt": now},
    })
    requested_user_id = str(request.data.get("uid", "")).strip()
    if (
        not reset_record
        or (
            requested_user_id
            and requested_user_id != str(reset_record["user_id"])
        )
    ):
        return Response(
            {"success": False, "message": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = users_collection.find_one({"_id": reset_record["user_id"]})
    if not user:
        return Response(
            {"success": False, "message": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    consumed = password_reset_collection.update_one(
        {"_id": reset_record["_id"], "used": False},
        {"$set": {"used": True, "used_at": now}},
    )
    if consumed.modified_count != 1:
        return Response(
            {"success": False, "message": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password": make_password(new_password),
                "updated_at": now,
            }
        },
    )
    return Response(
        {"success": True, "message": "Password reset successfully."},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    user_id = str(request.auth.get("user_id", ""))
    user = None
    if ObjectId.is_valid(user_id):
        user = users_collection.find_one({"_id": ObjectId(user_id)})
    if user is None:
        user = users_collection.find_one({"_id": user_id})

    old_password = str(request.data.get("old_password", ""))
    new_password = str(request.data.get("new_password", ""))
    confirm_password = str(request.data.get("confirm_password", ""))

    if not user or not check_password(old_password, user.get("password", "")):
        return Response(
            {"success": False, "message": "Current password is incorrect."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    password_error = password_validation_message(new_password)
    if password_error:
        return Response(
            {
                "success": False,
                "message": password_error,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    if new_password != confirm_password:
        return Response(
            {"success": False, "message": "Passwords do not match."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password": make_password(new_password),
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )
    return Response(
        {"success": True, "message": "Password changed successfully."},
        status=status.HTTP_200_OK,
    )