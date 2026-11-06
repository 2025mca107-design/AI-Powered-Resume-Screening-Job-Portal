from api.mongodb import get_database


db = get_database()

ai_screening_collection = db["ai_screening"]