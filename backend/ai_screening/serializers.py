from rest_framework import serializers


class ScreeningSerializer(
    serializers.Serializer
):

    job_id = serializers.CharField(
        max_length=100
    )

    resume_id = serializers.CharField(
        max_length=100
    )