import os
import sys
from datetime import datetime, timezone
from getpass import getpass

# ============================================================
# DJANGO SETUP
# ============================================================

# Add backend project directory to Python path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# IMPORTANT:
# Change "config.settings" only if your Django settings module
# has a different name.
os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings"
)

import django # pyright: ignore[reportMissingModuleSource]

django.setup()


# ============================================================
# IMPORTS AFTER DJANGO SETUP
# ============================================================

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from pymongo import MongoClient
from pymongo.errors import PyMongoError


# ============================================================
# CREATE ADMIN
# ============================================================

def create_admin():

    print()
    print("========================================")
    print("   AI RESUME JOB PORTAL - CREATE ADMIN")
    print("========================================")
    print()

    email = os.getenv("ADMIN_EMAIL") or input("Admin email: ")
    email = email.strip().lower()
    validate_email(email)

    client = MongoClient(
        settings.MONGODB_URI,
        serverSelectionTimeoutMS=5000,
    )
    try:
        client.admin.command("ping")
        users = client[settings.MONGODB_NAME]["users"]
        existing_user = users.find_one({"email": email})

        if existing_user:
            users.update_one(
                {"_id": existing_user["_id"]},
                {
                    "$set": {
                        "role": "admin",
                        "is_active": True,
                        "updated_at": datetime.now(timezone.utc),
                    }
                },
            )
            print("Existing account promoted to admin:", email)
            return

        password = os.getenv("ADMIN_PASSWORD") or getpass(
            "Admin password (input hidden): "
        )
        validate_password(password)

        first_name = os.getenv("ADMIN_FIRST_NAME", "System").strip()
        last_name = os.getenv("ADMIN_LAST_NAME", "Administrator").strip()
        if not first_name or not last_name:
            raise ValueError("Admin first and last names are required.")

        now = datetime.now(timezone.utc)
        admin_user = {
            "first_name": first_name,
            "last_name": last_name,
            "full_name": f"{first_name} {last_name}",
            "email": email,
            "phone": os.getenv("ADMIN_PHONE", "").strip(),
            "password": make_password(password),
            "role": "admin",
            "is_active": True,
            "profile_completed": True,
            "created_at": now,
            "updated_at": now,
            "last_login": None,
        }
        result = users.insert_one(admin_user)

        print("Administrator account created.")
        print("Admin ID:", result.inserted_id)
        print("Email:", email)
    except PyMongoError:
        print("Administrator setup failed because MongoDB could not complete the operation.")
        raise
    except ValidationError as error:
        print(f"Administrator input is invalid: {error}")
        raise
    finally:
        client.close()


# ============================================================
# RUN SCRIPT
# ============================================================

if __name__ == "__main__":
    create_admin()