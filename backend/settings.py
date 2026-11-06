from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


# ==============================
# MongoDB Configuration
# ==============================

MONGO_URI = "mongodb://127.0.0.1:27017/"
MONGO_DB_NAME = "ai_resume_portal"


# ==============================
# REST Framework
# ==============================

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),

    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
}


# ==============================
# CORS
# ==============================

CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True