from datetime import date, datetime, timezone

from .database import job_seekers_collection


def normalize_for_mongodb(value):
    """Convert Python date/datetime values into MongoDB-safe ISO strings."""
    if isinstance(value, datetime):
        return value.isoformat()

    if isinstance(value, date):
        return value.isoformat()

    if isinstance(value, dict):
        return {
            key: normalize_for_mongodb(item)
            for key, item in value.items()
        }

    if isinstance(value, list):
        return [normalize_for_mongodb(item) for item in value]

    return value


def calculate_profile_completion(profile):
    """
    Calculate profile completion percentage.
    """

    fields = [
        "first_name",
        "last_name",
        "phone",
        "headline",
        "summary",
        "city",
        "state",
        "country",
        "skills",
        "education",
        "experience",
        "projects",
        "certifications",
        "linkedin_url",
    ]

    completed = 0

    for field in fields:
        value = profile.get(field)

        if value:
            completed += 1

    return round((completed / len(fields)) * 100)


def create_or_update_profile(user_id, data):
    """
    Create or update a job seeker profile.
    """

    normalized_data = normalize_for_mongodb(data)

    existing_profile = job_seekers_collection.find_one(
        {"user_id": user_id}
    )

    now = datetime.now(timezone.utc)

    if existing_profile:

        job_seekers_collection.update_one(
            {"user_id": user_id},
            {
                "$set": {
                    **normalized_data,
                    "updated_at": now,
                }
            },
        )

    else:

        profile = {
            "user_id": user_id,
            **normalized_data,
            "created_at": now,
            "updated_at": now,
        }

        job_seekers_collection.insert_one(profile)

    profile = job_seekers_collection.find_one(
        {"user_id": user_id}
    )

    profile["profile_completion"] = (
        calculate_profile_completion(profile)
    )

    job_seekers_collection.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "profile_completion": profile[
                    "profile_completion"
                ]
            }
        },
    )

    profile.pop("_id", None)

    return profile


def get_profile(user_id):
    """
    Get job seeker profile by user ID.
    """

    profile = job_seekers_collection.find_one(
        {"user_id": user_id}
    )

    if not profile:
        return None

    profile["profile_completion"] = (
        calculate_profile_completion(profile)
    )

    profile.pop("_id", None)

    return profile


def delete_profile(user_id):
    """
    Delete a job seeker profile.
    """

    result = job_seekers_collection.delete_one(
        {"user_id": user_id}
    )

    return result.deleted_count > 0