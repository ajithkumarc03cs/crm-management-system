
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

from .views import (
    AdminDashboardView,
    StaffDashboardView,
    CRMDashboardView,
    DashboardStatsView
)


urlpatterns = [
    path(
        'token/',
        TokenObtainPairView.as_view(),
        name='token-obtain-pair'
    ),

    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),

    path(
        'admin-dashboard/',
        AdminDashboardView.as_view(),
        name='admin-dashboard'
    ),

    path(
        'staff-dashboard/',
        StaffDashboardView.as_view(),
        name='staff-dashboard'
    ),

    path(
        'dashboard/',
        CRMDashboardView.as_view(),
        name='crm-dashboard'
    ),

    path(
        'dashboard/stats/',
        DashboardStatsView.as_view(),
        name='dashboard-stats'
    ),
]
