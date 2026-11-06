from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from django.http import JsonResponse


def home(request):
    return JsonResponse({
        "success": True,
        "project": "AI-Powered Resume Screening & Job Portal",
        "message": "Django Backend Running Successfully",
    })


urlpatterns = [

    # Home
    path(
        "",
        home,
        name="home"
    ),

    # Django Admin
    path(
        "admin/",
        admin.site.urls
    ),

    # Main API
    path(
        "api/",
        include("api.urls")
    ),

    # Authentication
    path(
        "api/auth/",
        include("authentication.urls")
    ),

    # Job Seeker
    path(
        "api/job-seeker/",
        include("job_seekers.urls")
    ),

    # Resumes
    path(
        "api/resumes/",
        include("resumes.urls")
    ),

    # AI Screening
    path(
        "api/ai-screening/",
        include("ai_screening.urls")
    ),

    # Recruiters
    path(
        "api/recruiters/",
        include("recruiters.urls")
    ),

    # Applications
    path(
        "api/applications/",
        include("applications.urls")
    ),

    # Notifications
    path(
        "api/notifications/",
        include("notifications.urls")
    ),

    # AI Matching
    path(
        "api/ai-matching/",
        include("ai_matching.urls")
    ),

    # Dashboard
    path(
        "api/dashboard/",
        include("dashboard.urls")
    ),

    # Admin dashboard APIs
    path(
        "api/admin/",
        include("admin_panel.urls")
    ),

    # External integrations
    path(
        "api/jobsacare/",
        include("integrations.jobsacare.urls")
    ),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )