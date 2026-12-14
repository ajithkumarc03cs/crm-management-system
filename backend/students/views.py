
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import (
    ValidationError,
    PermissionDenied
)

from django.db import transaction
from django.shortcuts import get_object_or_404

from .models import Student
from .serializers import StudentSerializer

from accounts.permissions import IsAdminOrStaff
from leads.models import Lead


class StudentListCreateView(generics.ListCreateAPIView):

    serializer_class = StudentSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdminOrStaff
    ]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'admin':
            return Student.objects.all().order_by(
                '-registration_date'
            )

        return Student.objects.filter(
            registered_by=user
        ).order_by('-registration_date')

    @transaction.atomic
    def perform_create(self, serializer):

        lead_id = self.request.data.get('lead')

        lead = get_object_or_404(
            Lead.objects.select_for_update(),
            id=lead_id
        )

        user = self.request.user

        # Staff can register only their assigned leads.
        if (
            user.role == 'staff'
            and lead.assigned_to_id != user.id
        ):
            raise PermissionDenied(
                "You can register only your assigned leads."
            )

        # Prevent duplicate student registration.
        if Student.objects.filter(lead=lead).exists():
            raise ValidationError({
                "lead": (
                    "This lead is already registered as a student."
                )
            })

        # Only interested leads can become students.
        if lead.status != 'interested':
            raise ValidationError({
                "lead": (
                    "Only interested leads can be registered as students."
                )
            })

        # Create student using lead details.
        serializer.save(
            lead=lead,
            full_name=lead.full_name,
            phone=lead.phone,
            email=lead.email,
            course=lead.course_interested,
            registered_by=user
        )

        # Update lead status after successful registration.
        lead.status = 'converted'

        lead.save(
            update_fields=['status', 'updated_at']
        )


class StudentDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = StudentSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdminOrStaff
    ]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'admin':
            return Student.objects.all()

        return Student.objects.filter(
            registered_by=user
        )

    @transaction.atomic
    def perform_destroy(self, instance):

        lead = instance.lead

        # Restore lead status when student is deleted.
        lead.status = 'interested'

        lead.save(
            update_fields=['status', 'updated_at']
        )

        instance.delete()
