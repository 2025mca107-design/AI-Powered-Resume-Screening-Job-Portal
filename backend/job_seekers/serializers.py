from rest_framework import serializers


class JobSeekerProfileSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=100, required=False)
    last_name = serializers.CharField(max_length=100, required=False)

    phone = serializers.CharField(max_length=20, required=False)

    date_of_birth = serializers.DateField(required=False)

    gender = serializers.CharField(max_length=30, required=False)

    address = serializers.CharField(required=False)

    city = serializers.CharField(max_length=100, required=False)
    state = serializers.CharField(max_length=100, required=False)
    country = serializers.CharField(max_length=100, required=False)

    pincode = serializers.CharField(max_length=20, required=False)

    headline = serializers.CharField(max_length=255, required=False)

    summary = serializers.CharField(required=False)

    current_job_title = serializers.CharField(
        max_length=150,
        required=False
    )

    total_experience = serializers.FloatField(
        required=False,
        min_value=0
    )

    skills = serializers.ListField(
        child=serializers.CharField(max_length=100),
        required=False
    )

    education = serializers.ListField(
        child=serializers.DictField(),
        required=False
    )

    experience = serializers.ListField(
        child=serializers.DictField(),
        required=False
    )

    projects = serializers.ListField(
        child=serializers.DictField(),
        required=False
    )

    certifications = serializers.ListField(
        child=serializers.DictField(),
        required=False
    )

    linkedin_url = serializers.URLField(required=False)

    github_url = serializers.URLField(required=False)

    portfolio_url = serializers.URLField(required=False)

    profile_photo = serializers.CharField(
        required=False,
        allow_blank=True
    )