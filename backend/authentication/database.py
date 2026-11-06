from api.mongodb import get_database


db = get_database()

users_collection = db["users"]
refresh_tokens_collection = db["refresh_tokens"]
password_reset_collection = db["password_resets"]