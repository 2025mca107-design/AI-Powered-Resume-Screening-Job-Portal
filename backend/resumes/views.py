import os

from django.http import FileResponse

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from authentication.permissions import (
    get_authenticated_user,
    jwt_required,
)

from .services import (
    validate_resume_file,
    save_resume,
    get_user_resumes,
    get_my_resume,
    get_resume_by_id,
    set_default_resume,
    delete_resume,
    process_resume,
)


@api_view(["GET", "POST"])
def upload_resume(request):
    """
    Explain the upload requirements for GET or upload a PDF resume with POST.
    """

    if request.method == "GET":
        return Response(
            {
                "success": False,
                "message": (
                    "Resume uploads require POST with multipart form-data."
                ),
                "instructions": {
                    "method": "POST",
                    "body": "form-data",
                    "file_field": "resume",
                    "file_type": "PDF",
                },
            }
        )

    user, error = get_authenticated_user(request)
    if error:
        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    resume_file = request.FILES.get("resume")
    title = request.data.get("title", "My Resume")

    valid, error = validate_resume_file(resume_file)

    if not valid:
        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    user_id = user["user_id"]

    resume = save_resume(
        user_id=user_id,
        resume_file=resume_file,
        title=title,
    )

    processed_resume, analysis_error = process_resume(
        user_id=user_id,
        resume_id=resume["resume_id"],
    )
    if not processed_resume:
        processed_resume = get_resume_by_id(
            user_id,
            resume["resume_id"],
        )

    return Response(
        {
            "success": True,
            "message": (
                "Resume uploaded and analyzed successfully."
                if not analysis_error
                else "Resume uploaded, but analysis could not be completed."
            ),
            "analysis_error": analysis_error,
            "resume": processed_resume,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@jwt_required
def list_resumes(request):
    """
    Get all resumes of the logged-in user.
    """

    user_id = request.jwt_user["user_id"]

    resumes = get_user_resumes(user_id)

    return Response(
        {
            "success": True,
            "count": len(resumes),
            "resumes": resumes,
        }
    )


@api_view(["GET"])
@jwt_required
def my_resume(request):
    """Get the logged-in user's default or latest resume."""
    resume = get_my_resume(request.jwt_user["user_id"])

    return Response(
        {
            "success": True,
            "resume": resume,
        }
    )


@api_view(["GET"])
@jwt_required
def resume_detail(request, resume_id):
    """
    Get one resume's metadata.
    """

    user_id = request.jwt_user["user_id"]

    resume = get_resume_by_id(
        user_id,
        resume_id,
    )

    if not resume:
        return Response(
            {
                "success": False,
                "message": "Resume not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "resume": resume,
        }
    )


@api_view(["GET"])
@jwt_required
def view_resume(request, resume_id):
    """
    View or download the PDF resume.
    """

    user_id = request.jwt_user["user_id"]

    resume = get_resume_by_id(
        user_id,
        resume_id,
    )

    if not resume:
        return Response(
            {
                "success": False,
                "message": "Resume not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    file_path = resume.get("file_path")

    if not file_path or not os.path.exists(file_path):
        return Response(
            {
                "success": False,
                "message": "Resume file does not exist.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return FileResponse(
        open(file_path, "rb"),
        content_type="application/pdf",
    )


@api_view(["PUT"])
@jwt_required
def make_default_resume(request, resume_id):
    """
    Set a resume as the default resume.
    """

    user_id = request.jwt_user["user_id"]

    resume = set_default_resume(
        user_id,
        resume_id,
    )

    if not resume:
        return Response(
            {
                "success": False,
                "message": "Resume not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "message": "Default resume updated successfully.",
            "resume": resume,
        }
    )


@api_view(["DELETE"])
@jwt_required
def remove_resume(request, resume_id):
    """
    Delete a resume.
    """

    user_id = request.jwt_user["user_id"]

    success, error = delete_resume(
        user_id,
        resume_id,
    )

    if not success:
        return Response(
            {
                "success": False,
                "message": error,
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "success": True,
            "message": "Resume deleted successfully.",
        }
    )
@api_view(["POST"])
@jwt_required
def process_uploaded_resume(request, resume_id):
    """
    Extract text and parse an uploaded resume.
    """

    user_id = request.jwt_user["user_id"]

    resume, error = process_resume(
        user_id=user_id,
        resume_id=resume_id,
    )

    if error:

        if error == "Resume not found.":
            response_status = status.HTTP_404_NOT_FOUND
        else:
            response_status = status.HTTP_400_BAD_REQUEST

        return Response(
            {
                "success": False,
                "message": error,
            },
            status=response_status,
        )

    return Response(
        {
            "success": True,
            "message": (
                "Resume processed successfully."
            ),
            "resume": {
                "resume_id": resume["resume_id"],
                "parsed_data": resume.get(
                    "parsed_data",
                    {}
                ),
                "skills": resume.get(
                    "skills",
                    []
                ),
                "resume_score": resume.get("resume_score"),
                "processing_error": resume.get("processing_error"),
                "processing_status": resume.get(
                    "processing_status"
                ),
            },
        }
    )
