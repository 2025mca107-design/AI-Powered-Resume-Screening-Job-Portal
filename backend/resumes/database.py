"""
MongoDB database configuration for Resume module.
"""

from api.mongodb import get_database

# ============================================================
# DATABASE
# ============================================================

db = get_database()


# ============================================================
# RESUMES COLLECTION
# ============================================================

resumes_collection = db["resumes"]