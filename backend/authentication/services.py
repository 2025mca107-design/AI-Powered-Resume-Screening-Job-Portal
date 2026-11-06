from datetime import datetime, timezone
from uuid import uuid4

from .database import (
    users_collection,
    refresh_tokens_collection,
    password_reset_collection,
)

from .jwt_helper import (
    create_access_token,
    create_refresh_token,
    decode_token,
)

from .password_helper import (
    hash_password,
    verify_password,
)


def create_user(
    first_name,
    last_name,
    username,
    email,
    password,
    role="job_seeker",
):
    email = email.lower().strip()
    username = username.strip()

    existing_email = users_collection.find_one({
        "email": email
    })

    if existing_email:
        return None, "Email already registered."

    existing_username = users_collection.find_one({
        "username": username
    })

    if existing_username:
        return None, "Username already exists."

    now = datetime.now(timezone.utc)

    user = {
        "user_id": str(uuid4()),
        "first_name": first_name.strip(),
        "last_name": last_name.strip(),
        "username": username,
        "email": email,
        "password": hash_password(password),
        "role": role,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }

    users_collection.insert_one(user)

    user.pop("password", None)
    user.pop("_id", None)

    return user, None


def authenticate_user(email, password):
    email = email.lower().strip()

    user = users_collection.find_one({
        "email": email
    })

    if not user:
        return None, "Invalid email or password."

    if not user.get("is_active", True):
        return None, "Your account is inactive."

    if not verify_password(
        password,
        user.get("password", "")
    ):
        return None, "Invalid email or password."

    return user, None


def generate_tokens(user):
    access_token = create_access_token(
        user_id=user["user_id"],
        email=user["email"],
        role=user["role"],
    )

    refresh_token = create_refresh_token(
        user_id=user["user_id"]
    )

    refresh_tokens_collection.insert_one({
        "user_id": user["user_id"],
        "token": refresh_token,
        "revoked": False,
        "created_at": datetime.now(timezone.utc),
    })

    return {
        "access": access_token,
        "refresh": refresh_token,
    }


def refresh_access_token(refresh_token):
    try:
        payload = decode_token(refresh_token)

    except Exception:
        return None, "Invalid or expired refresh token."

    if payload.get("token_type") != "refresh":
        return None, "Invalid refresh token."

    stored_token = refresh_tokens_collection.find_one({
        "token": refresh_token,
        "revoked": False,
    })

    if not stored_token:
        return None, "Refresh token has been revoked."

    user = users_collection.find_one({
        "user_id": payload.get("user_id")
    })

    if not user:
        return None, "User not found."

    access_token = create_access_token(
        user_id=user["user_id"],
        email=user["email"],
        role=user["role"],
    )

    return access_token, None


def revoke_refresh_token(refresh_token):
    result = refresh_tokens_collection.update_one(
        {
            "token": refresh_token,
            "revoked": False,
        },
        {
            "$set": {
                "revoked": True,
                "revoked_at": datetime.now(timezone.utc),
            }
        },
    )

    return result.modified_count > 0


def create_password_reset_token(email):
    email = email.lower().strip()

    user = users_collection.find_one({
        "email": email
    })

    if not user:
        return None

    reset_token = str(uuid4())

    password_reset_collection.insert_one({
        "email": email,
        "token": reset_token,
        "used": False,
        "created_at": datetime.now(timezone.utc),
    })

    return reset_token


def reset_user_password(reset_token, new_password):
    reset_data = password_reset_collection.find_one({
        "token": reset_token,
        "used": False,
    })

    if not reset_data:
        return False, "Invalid reset token."

    user = users_collection.find_one({
        "email": reset_data["email"]
    })

    if not user:
        return False, "User not found."

    users_collection.update_one(
        {
            "user_id": user["user_id"]
        },
        {
            "$set": {
                "password": hash_password(new_password),
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    password_reset_collection.update_one(
        {
            "_id": reset_data["_id"]
        },
        {
            "$set": {
                "used": True,
                "used_at": datetime.now(timezone.utc),
            }
        },
    )

    refresh_tokens_collection.update_many(
        {
            "user_id": user["user_id"],
            "revoked": False,
        },
        {
            "$set": {
                "revoked": True,
                "revoked_at": datetime.now(timezone.utc),
            }
        },
    )

    return True, None