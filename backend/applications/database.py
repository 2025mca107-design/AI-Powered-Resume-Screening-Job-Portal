from api.mongodb import get_database


db = get_database()

applications_collection = db["applications"]
