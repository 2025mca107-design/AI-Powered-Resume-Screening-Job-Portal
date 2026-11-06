from api.mongodb import get_database


db = get_database()

notifications_collection = db["notifications"]
