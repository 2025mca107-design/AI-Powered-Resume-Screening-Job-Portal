from rest_framework import serializers


class JobRecommendationSerializer(
    serializers.Serializer
):

    resume_id = serializers.CharField(
        max_length=100
    )

    limit = serializers.IntegerField(
        required=False,
        default=10,
        min_value=1,
        max_value=50
    )


class CandidateRecommendationSerializer(
    serializers.Serializer
):

    job_id = serializers.CharField(
        max_length=100
    )

    limit = serializers.IntegerField(
        required=False,
        default=20,
        min_value=1,
        max_value=100
    )