from rest_framework.permissions import BasePermission

class IsVerifiedDoctor(BasePermission):
    """
    Allows access only to authenticated users who are verified doctors.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            getattr(request.user, 'is_doctor', False)
        )
