
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """
    Allows access only to Admin users.
    """

    def has_permission(self, request, view):

        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsStaff(BasePermission):
    """
    Allows access only to Staff users.
    """

    def has_permission(self, request, view):

        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'staff'
        )


class IsAdminOrStaff(BasePermission):
    """
    Allows access to both Admin and Staff users.
    """

    def has_permission(self, request, view):

        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ['admin', 'staff']
        )
