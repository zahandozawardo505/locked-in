import json

from django.contrib.auth import get_user_model, login
from django.db import transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.bootstrap import bootstrap_for
from apps.accounts.permissions import IsPlatformAdmin

from . import services
from .models import AdminDocument, SiteSettings

MAX_ADMIN_BYTES = 2_000_000


class PublicSettingsView(APIView):
    """Announcement banner and feature switches every visitor needs."""
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(SiteSettings.load().public())


class AdminStoreView(APIView):
    """GET or PUT the admin dashboard document. Saving also updates SiteSettings."""
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        document = AdminDocument.objects.order_by('pk').first()
        return JsonResponse(document.data if document else None, safe=False)

    @transaction.atomic
    def put(self, request):
        data = request.data
        if not isinstance(data, dict) or len(json.dumps(data)) > MAX_ADMIN_BYTES:
            raise ValidationError({'detail': 'The admin data is not valid or is too large.'})
        AdminDocument.objects.update_or_create(pk=1, defaults={'data': data})
        settings_data = data.get('settings') if isinstance(data.get('settings'), dict) else {}
        announcement = settings_data.get('announcement') if isinstance(settings_data.get('announcement'), dict) else {}
        settings = SiteSettings.load()
        settings.announcement_enabled = bool(announcement.get('enabled', settings.announcement_enabled))
        settings.announcement_text = str(announcement.get('text', settings.announcement_text))[:300]
        settings.announcement_type = str(announcement.get('type', settings.announcement_type))[:10]
        settings.allow_registration = bool(settings_data.get('allowRegistration', settings.allow_registration))
        settings.ai_assistant_enabled = bool(settings_data.get('aiAssistantEnabled', settings.ai_assistant_enabled))
        settings.site_name = str(settings_data.get('siteName', settings.site_name))[:80]
        settings.save()
        return Response(data)


class UserListView(APIView):
    """Real accounts stored in the database, for the admin dashboard."""
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        return Response(services.list_admin_users())

    def post(self, request):
        user = services.create_admin_user(request.data if isinstance(request.data, dict) else {})
        return Response(services.admin_user_json(user), status=status.HTTP_201_CREATED)


class UserDetailView(APIView):
    """Update or delete a real user account from the admin dashboard."""
    permission_classes = [IsPlatformAdmin]

    def patch(self, request, user_id):
        user = services.update_admin_user(request.user, user_id, request.data if isinstance(request.data, dict) else {})
        return Response(services.admin_user_json(user))

    def delete(self, request, user_id):
        services.delete_admin_user(request.user, user_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ImpersonateUserView(APIView):
    """Switch the administrator's server session to another active user account."""
    permission_classes = [IsPlatformAdmin]

    def post(self, request, user_id):
        target = services.get_target_user(user_id)
        if target.pk == request.user.pk:
            raise ValidationError({'detail': 'You are already signed in as this account.'})
        if not target.is_active:
            raise ValidationError({'detail': 'Reactivate this account before logging in as this user.'})

        admin_id = request.user.pk
        admin_name = request.user.full_name
        services.append_admin_audit_log(
            admin_name=f'{admin_name} (Admin)',
            action='Logged in as User',
            target_label=f'{target.full_name} ({target.email})',
            details=f'Administrator {admin_name} started a session as {target.full_name}.',
            severity='info',
        )
        login(request, target, backend='django.contrib.auth.backends.ModelBackend')
        request.session['impersonator_id'] = admin_id
        get_token(request)
        return Response(bootstrap_for(target, request=request))
