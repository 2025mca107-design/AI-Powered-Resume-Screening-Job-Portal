from rest_framework import serializers


class CompanyProfileSerializer(serializers.Serializer):
    company_name = serializers.CharField(
        max_length=200
    )

    industry = serializers.CharField(
        max_length=150,
        required=False
    )

    company_size = serializers.CharField(
        max_length=100,
        required=False
    )

    website = serializers.URLField(
        required=False,
        allow_blank=True
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    phone = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True
    )

    email = serializers.EmailField(
        required=False
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    city = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True
    )

    state = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True
    )

    country = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True
    )

    pincode = serializers.CharField(
        max_length=20,
        required=False,
        allow_blank=True
    )


class RecruiterProfileSerializer(serializers.Serializer):
    first_name = serializers.CharField(
        max_length=100,
        required=False
    )

    last_name = serializers.CharField(
        max_length=100,
        required=False
    )

    designation = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True
    )

    department = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True
    )

    phone = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True
    )

    bio = serializers.CharField(
        required=False,
        allow_blank=True
    )

class JobSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    description = serializers.CharField()
    required_skills = serializers.ListField(
        child=serializers.CharField(max_length=100),
        allow_empty=False,
    )
    experience_required = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
    )
    education_required = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
    )
    job_type = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True,
    )
    work_mode = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True,
    )
    salary_min = serializers.FloatField(required=False, allow_null=True)
    salary_max = serializers.FloatField(required=False, allow_null=True)
    location = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
    )
    openings = serializers.IntegerField(required=False, min_value=1)
    application_deadline = serializers.DateField(
        required=False,
        allow_null=True,
    )
    status = serializers.ChoiceField(
        choices=["draft", "active", "closed"],
        required=False,
        default="active",
    )