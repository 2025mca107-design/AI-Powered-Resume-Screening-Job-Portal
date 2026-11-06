from django.urls import path

from .views import recruiter_notification_detail, recruiter_notifications


urlpatterns = [
    path("recruiter/", recruiter_notifications, name="recruiter-notifications"),
    path(
        "<str:notification_id>/",
        recruiter_notification_detail,
        name="recruiter-notification-detail",
    ),
]
