from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import jwt_required, recruiter_required

from .services import (
    delete_recruiter_notification,
    get_recruiter_notifications,
    mark_recruiter_notification_read,
)


@api_view(["GET"])
@jwt_required
@recruiter_required
def recruiter_notifications(request):
    notifications = get_recruiter_notifications(
        request.jwt_user["user_id"]
    )
    return Response(
        {
            "success": True,
            "count": len(notifications),
            "notifications": notifications,
        }
    )


@api_view(["PATCH", "DELETE"])
@jwt_required
@recruiter_required
def recruiter_notification_detail(request, notification_id):
    recruiter_id = request.jwt_user["user_id"]

    if request.method == "DELETE":
        result = delete_recruiter_notification(
            recruiter_id,
            notification_id,
        )
        if not result.matched_count:
            return Response(
                {"success": False, "message": "Notification not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)

    read = request.data.get("read", request.data.get("is_read"))
    if not isinstance(read, bool):
        return Response(
            {
                "success": False,
                "message": "A boolean read value is required.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    result = mark_recruiter_notification_read(
        recruiter_id,
        notification_id,
        read,
    )
    if not result.matched_count:
        return Response(
            {"success": False, "message": "Notification not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response({"success": True, "read": read})
