from rest_framework.permissions import BasePermission


class IsPlatformAdmin(BasePermission):
    message = 'Only Locked-In administrators can do this.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_platform_admin)


class IsProfessional(BasePermission):
    message = 'The Pro Portal is only available to professional accounts.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_professional)
