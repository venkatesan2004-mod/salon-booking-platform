from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    """
    Allows access only to admin users.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_admin

class IsSalonOwner(permissions.BasePermission):
    """
    Allows access only to salon owners.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_salon_owner

class IsSalonManager(permissions.BasePermission):
    """
    Allows access only to salon managers.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_salon_manager

class IsSalonStaff(permissions.BasePermission):
    """
    Allows access only to salon staff.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_staff_member

class IsSalonOwnerOrManager(permissions.BasePermission):
    """
    Allows access to salon owners and managers.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (
            request.user.is_salon_owner or request.user.is_salon_manager
        )

class IsCustomer(permissions.BasePermission):
    """
    Allows access only to customers.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_customer

class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Object-level permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user