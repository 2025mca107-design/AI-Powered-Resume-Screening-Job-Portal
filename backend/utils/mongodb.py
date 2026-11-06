from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

MONGO_URI = "mongodb://127.0.0.1:27017/"
DATABASE_NAME = "ai_resume_portal"

try:
    client = MongoClient(
        MONGO_URI,
        serverSelectionTimeoutMS=5000
    )

    client.admin.command("ping")

    db = client[DATABASE_NAME]

    print("===================================")
    print("MongoDB Connected Successfully")
    print("Database:", DATABASE_NAME)
    print("===================================")

except ConnectionFailure as e:
    print("===================================")
    print("MongoDB Connection Failed")
    print("Error:", e)
    print("===================================")