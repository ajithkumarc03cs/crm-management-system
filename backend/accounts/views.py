
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .serializers import DashboardResponseSerializer
from .permissions import IsAdmin, IsStaff, IsAdminOrStaff

from leads.models import Lead
from students.models import Student


class AdminDashboardView(APIView):
    serializer_class = DashboardResponseSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return Response({
            "message": "Welcome Admin",
            "role": request.user.role
        })


class StaffDashboardView(APIView):
    serializer_class = DashboardResponseSerializer
    permission_classes = [IsAuthenticated, IsStaff]

    def get(self, request):
        return Response({
            "message": "Welcome Staff",
            "role": request.user.role
        })


class CRMDashboardView(APIView):
    serializer_class = DashboardResponseSerializer
    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    def get(self, request):
        return Response({
            "message": "Welcome to CRM Dashboard",
            "role": request.user.role
        })


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    def get(self, request):
        user = request.user

        # Admin can see all records
        if user.role == 'admin':
            leads = Lead.objects.all()
            students = Student.objects.all()

        # Staff can see only their records
        else:
            leads = Lead.objects.filter(assigned_to=user)
            students = Student.objects.filter(
                registered_by=user
            )

        total_leads = leads.count()

        new_leads = leads.filter(status='new').count()

        contacted_leads = leads.filter(
            status='contacted'
        ).count()

        interested_leads = leads.filter(
            status='interested'
        ).count()

        converted_leads = leads.filter(
            status='converted'
        ).count()

        total_students = students.count()

        conversion_rate = (
            round((converted_leads / total_leads) * 100, 2)
            if total_leads > 0
            else 0
        )

        return Response({
            "role": user.role,
            "total_leads": total_leads,
            "new_leads": new_leads,
            "contacted_leads": contacted_leads,
            "interested_leads": interested_leads,
            "converted_leads": converted_leads,
            "total_students": total_students,
            "conversion_rate": conversion_rate
        })
