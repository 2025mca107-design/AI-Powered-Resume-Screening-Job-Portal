from api.mongodb import get_database


db = get_database()

companies_collection = db["companies"]
recruiters_collection = db["recruiters"]
jobs_collection = db["jobs"]
jobs_collection = db["jobs"]