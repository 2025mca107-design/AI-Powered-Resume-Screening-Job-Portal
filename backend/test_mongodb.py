from utils.mongodb import client, db

try:
    client.admin.command("ping")

    print("\nMongoDB is RUNNING")
    print("Database:", db.name)

    print("\nCollections:")
    for collection in db.list_collection_names():
        print("-", collection)

except Exception as e:
    print("\nMongoDB ERROR:")
    print(e)