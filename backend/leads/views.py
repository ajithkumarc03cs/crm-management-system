
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Lead
from .serializers import LeadSerializer
from accounts.permissions import IsAdminOrStaff


class LeadListCreateView(generics.ListCreateAPIView):

    serializer_class = LeadSerializer

    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    def get_queryset(self):

        user = self.request.user

        if user.role == 'admin':
            return Lead.objects.all().order_by('-created_at')

        return Lead.objects.filter(
            assigned_to=user
        ).order_by('-created_at')

    def perform_create(self, serializer):

        user = self.request.user

        assigned_to = user

        if user.role == 'admin':
            assigned_to = serializer.validated_data.get(
                'assigned_to', user
            )

        serializer.save(
            created_by=user,
            assigned_to=assigned_to
        )


class LeadDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = LeadSerializer

    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    def get_queryset(self):

        user = self.request.user

        if user.role == 'admin':
            return Lead.objects.all()

        return Lead.objects.filter(assigned_to=user)
