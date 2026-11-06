from django.urls import path

from .views import (
    health,
    register,
    login,
    me,
    logout,
    forgot_password,
    reset_password,
    change_password,
)
from rest_framework_simplejwt.views import TokenRefreshView


urlpatterns = [

    path(
        "health/",
        health,
        name="auth-health",
    ),

    path(
        "register/",
        register,
        name="register",
    ),

    path(
        "login/",
        login,
        name="login",
    ),

    path(
        "me/",
        me,
        name="current-user",
    ),

    path(
        "logout/",
        logout,
        name="logout",
    ),
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
    path(
        "forgot-password/",
        forgot_password,
        name="forgot-password",
    ),
    path(
        "reset-password/",
        reset_password,
        name="reset-password",
    ),
    path(
        "change-password/",
        change_password,
        name="change-password",
    ),
]