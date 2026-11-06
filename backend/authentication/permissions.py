from functools import wraps

from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import BasePermission

from .jwt_helper import decode_token


class IsAdminRole(BasePermission):
    message = "Administrator access is required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "role", None)
            in {"admin", "administrator"}
        )


def get_authenticated_user(request):

    authorization = request.headers.get(
        "Authorization"
    )

    if not authorization:
        return None, "Authorization header is required."

    if not authorization.startswith("Bearer "):
        return None, "Bearer token is required."

    token = authorization.split(" ", 1)[1].strip()

    if not token:
        return None, "Access token is missing."

    try:
        payload = decode_token(token)

    except Exception:
        return None, "Invalid or expired access token."

    if payload.get("token_type") != "access":
        return None, "Invalid access token."

    return payload, None


def jwt_required(view_func):

    @wraps(view_func)
    def wrapper(request, *args, **kwargs):

        user, error = get_authenticated_user(request)

        if error:
            return Response(
                {
                    "success": False,
                    "message": error,
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        request.jwt_user = user

        return view_func(
            request,
            *args,
            **kwargs
        )

    return wrapper


def recruiter_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if request.jwt_user.get("role") != "recruiter":
            return Response(
                {
                    "success": False,
                    "message": "Recruiter access is required.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return view_func(request, *args, **kwargs)

    return wrapper