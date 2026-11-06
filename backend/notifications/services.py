from applications.database import applications_collection
from recruiters.database import jobs_collection

from .database import notifications_collection


def get_recruiter_notifications(recruiter_id):
    recruiter_jobs = list(
        jobs_collection.find(
            {"recruiter_user_id": recruiter_id},
            {"job_id": 1, "title": 1},
        )
    )
    job_titles = {
        job["job_id"]: job.get("title", "")
        for job in recruiter_jobs
        if job.get("job_id")
    }

    if not job_titles:
        return []

    applications = applications_collection.find(
        {"job_id": {"$in": list(job_titles)}}
    ).sort("applied_at", -1)

    for application in applications:
        application_id = application.get("application_id")
        if not application_id:
            continue

        job_title = (
            application.get("job_title")
            or job_titles.get(application.get("job_id"))
            or "your job"
        )
        notifications_collection.update_one(
            {"_id": application_id},
            {
                "$setOnInsert": {
                    "_id": application_id,
                    "notification_id": application_id,
                    "recruiter_user_id": recruiter_id,
                    "type": "application",
                    "title": "New application received",
                    "message": f"A candidate applied for {job_title}.",
                    "created_at": application.get("applied_at"),
                    "read": False,
                    "deleted": False,
                }
            },
            upsert=True,
        )

    results = notifications_collection.find(
        {
            "recruiter_user_id": recruiter_id,
            "deleted": {"$ne": True},
        }
    ).sort("created_at", -1)

    notifications = []
    for notification in results:
        notification.pop("_id", None)
        notification.pop("recruiter_user_id", None)
        notification.pop("deleted", None)
        notification["id"] = notification.pop("notification_id")
        notifications.append(notification)

    return notifications


def mark_recruiter_notification_read(recruiter_id, notification_id, read):
    return notifications_collection.update_one(
        {
            "notification_id": notification_id,
            "recruiter_user_id": recruiter_id,
            "deleted": {"$ne": True},
        },
        {"$set": {"read": read}},
    )


def delete_recruiter_notification(recruiter_id, notification_id):
    return notifications_collection.update_one(
        {
            "notification_id": notification_id,
            "recruiter_user_id": recruiter_id,
            "deleted": {"$ne": True},
        },
        {"$set": {"deleted": True}},
    )
