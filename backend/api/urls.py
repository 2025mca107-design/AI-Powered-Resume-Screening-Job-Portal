from django.urls import path

from .views import (
    api_home,
    mongodb_status,
    mongodb_test,
)


urlpatterns = [

    # API Home
    path(
        "",
        api_home,
        name="api-home"
    ),

    # MongoDB Status
    path(
        "mongodb-status/",
        mongodb_status,
        name="mongodb-status"
    ),

    # MongoDB Test
    path(
        "mongodb-test/",
        mongodb_test,
        name="mongodb-test"
    ),

]