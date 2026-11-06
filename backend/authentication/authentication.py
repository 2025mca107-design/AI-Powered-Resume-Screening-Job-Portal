from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed

from api.mongodb import get_users_collection


users_collection = get_users_collection()


class MongoJWTAuthentication(JWTAuthentication):

    def authenticate(self, request):
        header = self.get_header(request)

        if header is None:
            return None

        raw_token = self.get_raw_token(header)

        if raw_token is None:
            return None

        try:
            validated_token = self.get_validated_token(raw_token)
        except Exception as error:
            raise AuthenticationFailed(
                f"Invalid or expired token: {str(error)}"
            )

        user_id = validated_token.get("user_id")

        if not user_id:
            raise AuthenticationFailed(
                "Token does not contain user_id."
            )

        user = None

        # Try MongoDB ObjectId
        try:
            from bson import ObjectId

            if ObjectId.is_valid(str(user_id)):
                user = users_collection.find_one(
                    {"_id": ObjectId(str(user_id))}
                )
        except Exception:
            user = None

        # Try string ID
        if not user:
            user = users_collection.find_one(
                {"_id": str(user_id)}
            )

        if not user:
            raise AuthenticationFailed(
                "User does not exist in MongoDB."
            )

        if user.get("is_active") is False:
            raise AuthenticationFailed(
                "User account is inactive."
            )

        # Store MongoDB user information on request
        return (MongoUser(user), validated_token)


class MongoUser:

    def __init__(self, user_data):
        self.user_data = user_data
        self.id = str(user_data.get("_id"))
        self.pk = self.id
        self.email = user_data.get("email", "")
        self.first_name = user_data.get("first_name", "")
        self.last_name = user_data.get("last_name", "")
        self.role = user_data.get("role", "job_seeker")
        self.is_active = user_data.get("is_active", True)
        self.is_authenticated = True
        self.is_anonymous = False

    def __str__(self):
        return self.email

    def get_username(self):
        return self.email