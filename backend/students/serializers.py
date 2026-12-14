
from rest_framework import serializers
from .models import Student


class StudentSerializer(serializers.ModelSerializer):
    registered_by_name = serializers.CharField(
        source='registered_by.username',
        read_only=True
    )

    lead_name = serializers.CharField(
        source='lead.full_name',
        read_only=True
    )

    class Meta:
        model = Student
        fields = '__all__'

        read_only_fields = [
            'id',
            'student_id',
            'lead',
            'registration_date',
            'registered_by'
        ]

        extra_kwargs = {
            'full_name': {'required': False},
            'phone': {'required': False},
            'email': {
                'required': False,
                'allow_blank': True,
                'allow_null': True
            },
            'course': {'required': False}
        }
