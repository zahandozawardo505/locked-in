from django.contrib.auth import login
from django.http import JsonResponse
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.bootstrap import bootstrap_for
from apps.accounts.permissions import IsProfessional
from apps.accounts.serializers import RegistrationSerializer
from apps.accounts.views import ensure_registration_open

from . import services


class ProfessionalRegistrationSerializer(RegistrationSerializer):
    professionalType = serializers.CharField(allow_blank=True, max_length=40)
    bio = serializers.CharField(allow_blank=True, required=False, default='', max_length=2000)
    application = serializers.DictField(required=False, default=dict)


class RegisterProfessionalView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = 'auth'

    def post(self, request):
        ensure_registration_open()
        serializer = ProfessionalRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = services.register_professional(
            full_name=data['fullName'], email=data['email'], password=data['password'],
            professional_type=data['professionalType'], bio=data['bio'], application=data['application'],
        )
        login(request, user, backend='django.contrib.auth.backends.ModelBackend')
        return Response(bootstrap_for(user), status=status.HTTP_201_CREATED)


class PortalView(APIView):
    permission_classes = [IsProfessional]

    def get(self, request):
        return JsonResponse(services.portal_for(request.user), safe=False)

    def put(self, request):
        return Response(services.save_portal(request.user, request.data))


class DirectoryView(APIView):
    """Public list of professionals who signed up on the site."""
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(services.directory())
