import os
from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings
from dotenv import load_dotenv


load_dotenv()


JWT_SECRET_KEY = settings.SIMPLE_JWT.get(
    "SIGNING_KEY",
    settings.SECRET_KEY,
)

JWT_ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv(
        "JWT_ACCESS_TOKEN_EXPIRE_MINUTES",
        "30"
    )
)

REFRESH_TOKEN_EXPIRE_DAYS = int(
    os.getenv(
        "JWT_REFRESH_TOKEN_EXPIRE_DAYS",
        "7"
    )
)


def create_access_token(user_id, email, role):
    now = datetime.now(timezone.utc)

    payload = {
        "user_id": str(user_id),
        "email": email,
        "role": role,
        "token_type": "access",
        "iat": now,
        "exp": now + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        ),
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


def create_refresh_token(user_id):
    now = datetime.now(timezone.utc)

    payload = {
        "user_id": str(user_id),
        "token_type": "refresh",
        "iat": now,
        "exp": now + timedelta(
            days=REFRESH_TOKEN_EXPIRE_DAYS
        ),
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


def decode_token(token):
    return jwt.decode(
        token,
        JWT_SECRET_KEY,
        algorithms=[JWT_ALGORITHM]
    )