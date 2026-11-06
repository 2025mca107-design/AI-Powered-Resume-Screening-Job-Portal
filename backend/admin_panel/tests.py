from types import SimpleNamespace

from django.test import SimpleTestCase

from authentication.authentication import MongoJWTAuthentication
from authentication.permissions import IsAdminRole
from .views import AdminUsersView


class AdminAccessTests(SimpleTestCase):
    def test_admin_routes_require_mongo_jwt_authentication(self):
        self.assertEqual(
            AdminUsersView.authentication_classes,
            [MongoJWTAuthentication],
        )
        self.assertEqual(
            AdminUsersView.permission_classes,
            [IsAdminRole],
        )

    def test_admin_permission_rejects_non_admin_roles(self):
        permission = IsAdminRole()

        self.assertFalse(permission.has_permission(
            SimpleNamespace(
                user=SimpleNamespace(
                    is_authenticated=True,
                    role="recruiter",
                )
            ),
            None,
        ))
        self.assertTrue(permission.has_permission(
            SimpleNamespace(
                user=SimpleNamespace(
                    is_authenticated=True,
                    role="admin",
                )
            ),
            None,
        ))
