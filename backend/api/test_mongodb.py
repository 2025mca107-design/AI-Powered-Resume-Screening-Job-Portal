from .mongodb import client, db


def test_mongodb_connection():
    try:
        client.admin.command("ping")
        print("MongoDB connected successfully!")
        print("Database:", db.name)
    except Exception as e:
        print("MongoDB connection failed:", e)


if __name__ == "__main__":
    test_mongodb_connection()