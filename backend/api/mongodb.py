import os

from pymongo import MongoClient
from pymongo.errors import PyMongoError

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

from django.conf import settings


MONGODB_URI = getattr(
    settings,
    "MONGODB_URI",
    "mongodb://127.0.0.1:27017/"
)

MONGODB_NAME = getattr(
    settings,
    "MONGODB_NAME",
    "ai_resume_portal"
)


client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000
)


db = client[MONGODB_NAME]


def get_database():
    return db


def get_collection(collection_name):

    if not collection_name:
        raise ValueError(
            "MongoDB collection name cannot be empty."
        )

    return db[collection_name]


def check_mongodb_connection():

    try:

        client.admin.command("ping")

        return {
            "success": True,
            "message": "MongoDB connected successfully",
            "database": MONGODB_NAME,
        }

    except PyMongoError as error:

        return {
            "success": False,
            "message": "MongoDB connection failed",
            "error": str(error),
            "database": MONGODB_NAME,
        }

    except Exception as error:

        return {
            "success": False,
            "message": "Unexpected MongoDB error",
            "error": str(error),
            "database": MONGODB_NAME,
        }


users_collection = get_collection("users")
job_seekers_collection = get_collection("job_seekers")
recruiters_collection = get_collection("recruiters")
companies_collection = get_collection("companies")
jobs_collection = get_collection("jobs")
external_jobs_collection = get_collection("external_jobs")
resumes_collection = get_collection("resumes")
applications_collection = get_collection("applications")
ai_screening_collection = get_collection("ai_screening")


def get_users_collection():
    return users_collection


def get_job_seekers_collection():
    return job_seekers_collection


def get_recruiters_collection():
    return recruiters_collection


def get_companies_collection():
    return companies_collection


def get_jobs_collection():
    return jobs_collection


def get_resumes_collection():
    return resumes_collection


def get_applications_collection():
    return applications_collection


def get_ai_screening_collection():
    return ai_screening_collection