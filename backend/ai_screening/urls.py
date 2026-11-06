from django.urls import path

from .views import screen_resume_api


urlpatterns = [
    path("screen/", screen_resume_api, name="screen-resume"),
]
