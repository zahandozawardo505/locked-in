import json

from django.contrib.auth import get_user_model
from django.db import transaction
from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsPlatformAdmin
from apps.accounts.services import profile_for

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
        users = get_user_model().objects.all()
        return Response([{**profile_for(user), 'isActive': user.is_active, 'lastLogin': user.last_login} for user in users])
