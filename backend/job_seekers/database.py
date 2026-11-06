from api.mongodb import get_database

db = get_database()

job_seekers_collection = db["job_seekers"]