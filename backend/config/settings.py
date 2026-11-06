"""
Django settings for AI-Powered Resume Screening & Job Portal.

Backend:
    Django
    Django REST Framework
    SimpleJWT
    PyMongo

Database:
    MongoDB -> Application data
    SQLite  -> Django internal/admin/session support
"""

from pathlib import Path
from datetime import timedelta
import os

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# ============================================================
# BASE DIRECTORY
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


# ============================================================
# SECURITY
# ============================================================

DEBUG = os.getenv("DJANGO_DEBUG", "true").strip().lower() in {
    "1", "true", "yes", "on",
}

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "").strip()
if not SECRET_KEY or SECRET_KEY == "replace-with-a-long-random-secret":
    if not DEBUG:
        raise ImproperlyConfigured(
            "DJANGO_SECRET_KEY must be set when DEBUG is disabled."
        )
    SECRET_KEY = "development-only-change-this-django-secret-key"

ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv(
        "DJANGO_ALLOWED_HOSTS",
        "localhost,127.0.0.1",
    ).split(",")
    if host.strip()
]


# ============================================================
# APPLICATIONS
# ============================================================

INSTALLED_APPS = [

    # Django built-in applications
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    # Third-party applications
    "rest_framework",
    "corsheaders",

    # Project applications
    "api",
    "authentication",
    "job_seekers",
    "resumes",
    "ai_screening",
    "recruiters",
    "applications",
    "notifications",
    "ai_matching",
    "dashboard",
    "admin_panel.apps.AdminPanelConfig",
]


# ============================================================
# MIDDLEWARE
# ============================================================

MIDDLEWARE = [

    "django.middleware.security.SecurityMiddleware",

    # CORS must be near the top
    "corsheaders.middleware.CorsMiddleware",

    "django.contrib.sessions.middleware.SessionMiddleware",

    "django.middleware.common.CommonMiddleware",

    "django.middleware.csrf.CsrfViewMiddleware",

    "django.contrib.auth.middleware.AuthenticationMiddleware",

    "django.contrib.messages.middleware.MessageMiddleware",

    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]


# ============================================================
# URL CONFIGURATION
# ============================================================

ROOT_URLCONF = "config.urls"


# ============================================================
# TEMPLATES
# ============================================================

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",

        "DIRS": [
            BASE_DIR / "templates",
        ],

        "APP_DIRS": True,

        "OPTIONS": {
            "context_processors": [

                "django.template.context_processors.request",

                "django.contrib.auth.context_processors.auth",

                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]


# ============================================================
# WSGI
# ============================================================

WSGI_APPLICATION = "config.wsgi.application"


# ============================================================
# DJANGO INTERNAL DATABASE
# ============================================================
#
# MongoDB is used for portal/application data.
#
# SQLite is kept here for Django's built-in:
# - Admin
# - Sessions
# - Django internal tables
#
# ============================================================

DATABASES = {

    "default": {

        "ENGINE": "django.db.backends.sqlite3",

        "NAME": BASE_DIR / "db.sqlite3",
    }
}


# ============================================================
# MONGODB CONFIGURATION
# ============================================================

MONGODB_URI = os.getenv(
    "MONGODB_URI",
    "mongodb://127.0.0.1:27017/",
).strip()

MONGODB_NAME = os.getenv(
    "MONGODB_DB_NAME",
    os.getenv("MONGODB_NAME", "ai_resume_portal"),
).strip()
if not MONGODB_URI or not MONGODB_NAME:
    raise ImproperlyConfigured(
        "MONGODB_URI and MONGODB_DB_NAME must both be configured."
    )


# ============================================================
# MONGODB COLLECTIONS
# ============================================================

MONGODB_COLLECTIONS = {

    "users": "users",

    "job_seekers": "job_seekers",

    "recruiters": "recruiters",

    "companies": "companies",

    "jobs": "jobs",

    "resumes": "resumes",

    "applications": "applications",
    "ai_screening": "ai_screening",
    "password_resets": "password_resets",
    "system_logs": "system_logs",
}


# ============================================================
# PASSWORD VALIDATION
# ============================================================

AUTH_PASSWORD_VALIDATORS = [

    {
        "NAME":
        "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"
    },

    {
        "NAME":
        "django.contrib.auth.password_validation.MinimumLengthValidator"
    },

    {
        "NAME":
        "django.contrib.auth.password_validation.CommonPasswordValidator"
    },

    {
        "NAME":
        "django.contrib.auth.password_validation.NumericPasswordValidator"
    },
]


# ============================================================
# LANGUAGE / TIME ZONE
# ============================================================

LANGUAGE_CODE = "en-us"

TIME_ZONE = "Asia/Kolkata"

USE_I18N = True

USE_TZ = True


# ============================================================
# STATIC FILES
# ============================================================

STATIC_URL = "static/"

STATIC_ROOT = BASE_DIR / "staticfiles"


# ============================================================
# MEDIA / RESUME UPLOADS
# ============================================================

MEDIA_URL = "/media/"

MEDIA_ROOT = BASE_DIR / "media"


# ============================================================
# DEFAULT PRIMARY KEY
# ============================================================

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ============================================================
# DJANGO REST FRAMEWORK
# ============================================================

REST_FRAMEWORK = {

    # IMPORTANT:
    # MongoDB users are authenticated using our custom
    # MongoJWTAuthentication class.
    "DEFAULT_AUTHENTICATION_CLASSES": (

        "authentication.authentication.MongoJWTAuthentication",

    ),

    # Individual APIs can use IsAuthenticated when required.
    "DEFAULT_PERMISSION_CLASSES": (

        "rest_framework.permissions.AllowAny",

    ),

    # JSON response
    "DEFAULT_RENDERER_CLASSES": (

        "rest_framework.renderers.JSONRenderer",

    ),

    # Request parsers
    "DEFAULT_PARSER_CLASSES": (

        "rest_framework.parsers.JSONParser",

        "rest_framework.parsers.FormParser",

        "rest_framework.parsers.MultiPartParser",

    ),
}


# ============================================================
# SIMPLE JWT
# ============================================================

SIMPLE_JWT = {

    # Access token validity
    "ACCESS_TOKEN_LIFETIME": timedelta(
        minutes=60
    ),

    # Refresh token validity
    "REFRESH_TOKEN_LIFETIME": timedelta(
        days=1
    ),

    # Refresh token rotation
    "ROTATE_REFRESH_TOKENS": False,

    "BLACKLIST_AFTER_ROTATION": False,

    "UPDATE_LAST_LOGIN": True,

    # JWT algorithm
    "ALGORITHM": "HS256",

    # Use Django SECRET_KEY to sign JWT
    "SIGNING_KEY": SECRET_KEY,

    # Authentication header
    "AUTH_HEADER_TYPES": (
        "Bearer",
    ),

    "AUTH_HEADER_NAME": "HTTP_AUTHORIZATION",

    # Standard JWT user ID claim
    "USER_ID_FIELD": "id",

    "USER_ID_CLAIM": "user_id",

    "TOKEN_TYPE_CLAIM": "token_type",

    "JTI_CLAIM": "jti",
}


# ============================================================
# CORS CONFIGURATION
# ============================================================
#
# React/Vite frontend can run on:
#
# 5173
# 5174
# 5175
# 5177
#
# ============================================================

CORS_ALLOW_ALL_ORIGINS = False

CORS_ALLOW_CREDENTIALS = False


configured_cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "",
    ).split(",")
    if origin.strip()
]

development_cors_origins = [
    f"http://{host}:{port}"
    for host in ("localhost", "127.0.0.1")
    for port in range(5173, 5186)
] if DEBUG else []

CORS_ALLOWED_ORIGINS = list(
    dict.fromkeys(
        configured_cors_origins + development_cors_origins
    )
)


# ============================================================
# CSRF TRUSTED ORIGINS
# ============================================================

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CSRF_TRUSTED_ORIGINS",
        ",".join(CORS_ALLOWED_ORIGINS),
    ).split(",")
    if origin.strip()
]

FRONTEND_BASE_URL = os.getenv(
    "FRONTEND_BASE_URL",
    "http://localhost:5173",
).rstrip("/")
EMAIL_BACKEND = os.getenv(
    "EMAIL_BACKEND",
    (
        "django.core.mail.backends.console.EmailBackend"
        if DEBUG
        else "django.core.mail.backends.smtp.EmailBackend"
    ),
)
DEFAULT_FROM_EMAIL = os.getenv(
    "DEFAULT_FROM_EMAIL",
    "no-reply@resume-portal.local",
)
EMAIL_HOST = os.getenv("EMAIL_HOST", "")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", "587"))
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD", "")
EMAIL_USE_TLS = os.getenv("EMAIL_USE_TLS", "true").strip().lower() in {
    "1", "true", "yes", "on",
}
EMAIL_USE_SSL = os.getenv("EMAIL_USE_SSL", "false").strip().lower() in {
    "1", "true", "yes", "on",
}


# ============================================================
# FILE UPLOAD SETTINGS
# ============================================================

# Maximum single in-memory upload: 10 MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024

# Maximum complete request: 20 MB
DATA_UPLOAD_MAX_MEMORY_SIZE = 20 * 1024 * 1024


# ============================================================
# SESSION SETTINGS
# ============================================================

SESSION_COOKIE_AGE = 86400

SESSION_SAVE_EVERY_REQUEST = False


# ============================================================
# SECURITY SETTINGS FOR DEVELOPMENT
# ============================================================

SECURE_BROWSER_XSS_FILTER = False

SECURE_CONTENT_TYPE_NOSNIFF = True

X_FRAME_OPTIONS = "SAMEORIGIN"


# ============================================================
# LOGGING
# ============================================================

LOGGING = {

    "version": 1,

    "disable_existing_loggers": False,

    "handlers": {

        "console": {

            "class": "logging.StreamHandler",

        },

    },

    "root": {

        "handlers": [

            "console",

        ],

        "level": "INFO",

    },
}


# ============================================================
# PROJECT INFORMATION
# ============================================================

PROJECT_NAME = "AI-Powered Resume Screening & Job Portal"

PROJECT_VERSION = "1.0.0"