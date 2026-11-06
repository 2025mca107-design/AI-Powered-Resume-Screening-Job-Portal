from rest_framework import serializers


class JobApplicationSerializer(serializers.Serializer):

    job_id = serializers.CharField(
        max_length=100
    )

    resume_id = serializers.CharField(
        max_length=100
    )

    cover_letter = serializers.CharField(
        required=False,
        allow_blank=True
    )