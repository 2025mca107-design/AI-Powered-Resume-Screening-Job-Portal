from .pdf_parser import extract_pdf_text, normalize_text
from .resume_parser import calculate_resume_score, parse_resume
import os
from datetime import datetime, timezone
from uuid import uuid4
from .database import resumes_collection

from django.conf import settings

from .database import resumes_collection


ALLOWED_EXTENSIONS = [".pdf"]
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_resume_file(resume_file):
    """
    Validate uploaded resume.
    """

    if not resume_file:
        return False, "Resume file is required."

    extension = os.path.splitext(
        resume_file.name
    )[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        return False, "Only PDF files are allowed."

    if resume_file.size > MAX_FILE_SIZE:
        return False, "Resume file size must not exceed 5 MB."

    return True, None


def save_resume(user_id, resume_file, title="My Resume"):
    """
    Save resume file and metadata.
    """

    resume_id = str(uuid4())

    upload_folder = os.path.join(
        settings.MEDIA_ROOT,
        "resumes",
        user_id
    )

    os.makedirs(upload_folder, exist_ok=True)

    filename = (
        f"{resume_id}_"
        f"{resume_file.name}"
    )

    file_path = os.path.join(
        upload_folder,
        filename
    )

    with open(file_path, "wb+") as destination:
        for chunk in resume_file.chunks():
            destination.write(chunk)

    existing_count = resumes_collection.count_documents({
        "user_id": user_id
    })

    is_default = existing_count == 0

    resume = {
        "resume_id": resume_id,
        "user_id": user_id,
        "title": title,
        "original_filename": resume_file.name,
        "stored_filename": filename,
        "file_path": file_path,
        "file_url": (
            f"/media/resumes/{user_id}/{filename}"
        ),
        "file_size": resume_file.size,
        "content_type": resume_file.content_type,
        "is_default": is_default,
        "processing_status": "pending",
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }

    resumes_collection.insert_one(resume)

    resume.pop("_id", None)

    return resume

def get_user_resumes(user_id):
    """
    Get all resumes belonging to a user.
    """

    resumes = list(
        resumes_collection.find(
            {"user_id": user_id}
        ).sort("created_at", -1)
    )

    for resume in resumes:
        resume.pop("_id", None)

    return resumes


def get_my_resume(user_id):
    """Return the user's default resume or most recently uploaded resume."""
    resume = resumes_collection.find_one(
        {
            "user_id": user_id,
            "is_default": True,
        }
    )

    if not resume:
        resume = resumes_collection.find_one(
            {"user_id": user_id},
            sort=[("created_at", -1)],
        )

    if not resume:
        return None

    resume.pop("_id", None)
    return resume


def get_resume_by_id(user_id, resume_id):
    """
    Get one resume belonging to the logged-in user.
    """

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return None

    resume.pop("_id", None)

    return resume


def set_default_resume(user_id, resume_id):
    """
    Set one resume as the user's default resume.
    """

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return None

    resumes_collection.update_many(
        {"user_id": user_id},
        {
            "$set": {
                "is_default": False,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    resumes_collection.update_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        },
        {
            "$set": {
                "is_default": True,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    return get_resume_by_id(user_id, resume_id)


def delete_resume(user_id, resume_id):
    """
    Delete a resume and its physical PDF file.
    """

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return False, "Resume not found."

    file_path = resume.get("file_path")

    if file_path and os.path.exists(file_path):
        os.remove(file_path)

    was_default = resume.get("is_default", False)

    resumes_collection.delete_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if was_default:
        next_resume = resumes_collection.find_one(
            {"user_id": user_id},
            sort=[("created_at", -1)],
        )

        if next_resume:
            resumes_collection.update_one(
                {"_id": next_resume["_id"]},
                {
                    "$set": {
                        "is_default": True,
                        "updated_at": datetime.now(timezone.utc),
                    }
                },
            )

    return True, None

def process_resume(user_id, resume_id):
    """
    Extract PDF text, parse the resume,
    and save parsed data in MongoDB.
    """

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return None, "Resume not found."

    file_path = resume.get("file_path")

    if not file_path or not os.path.exists(file_path):
        return None, "Resume file does not exist."

    try:
        raw_text = extract_pdf_text(file_path)

        cleaned_text = normalize_text(raw_text)

        if not cleaned_text:
            raise ValueError("No readable text was found in this PDF.")

        parsed_data = parse_resume(cleaned_text)
        resume_score = calculate_resume_score(cleaned_text, parsed_data)

        processed_data = {
            "raw_text": cleaned_text,
            "parsed_data": parsed_data,
            "skills": parsed_data.get("skills", []),
            "resume_score": resume_score,
            "processed_at": datetime.now(timezone.utc),
            "processing_status": "completed",
        }

        resumes_collection.update_one(
            {
                "resume_id": resume_id,
                "user_id": user_id,
            },
            {
                "$set": {
                    **processed_data,
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )

        updated_resume = resumes_collection.find_one(
            {
                "resume_id": resume_id,
                "user_id": user_id,
            }
        )

        updated_resume.pop("_id", None)

        return updated_resume, None

    except Exception as error:
        resumes_collection.update_one(
            {
                "resume_id": resume_id,
                "user_id": user_id,
            },
            {
                "$set": {
                    "processing_status": "failed",
                    "processing_error": str(error),
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )

        return None, str(error)