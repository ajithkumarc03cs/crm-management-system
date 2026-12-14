from rest_framework import serializers


class DashboardResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    role = serializers.CharField()