from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .bootstrap import bootstrap_for
from .models import User
from .serializers import LoginSerializer, PasswordChangeSerializer, ProfileUpdateSerializer, RegistrationSerializer
from .services import create_account, profile_for


def ensure_registration_open():
    from apps.administration.models import SiteSettings
    if not SiteSettings.load().allow_registration:
        raise PermissionDenied('New sign-ups are paused by the site administrators.')


@method_decorator(ensure_csrf_cookie, name='dispatch')
class CsrfView(APIView):
    """Sets the csrftoken cookie. The React app calls this once before any write."""
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'ok': True})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = 'auth'

    def post(self, request):
        ensure_registration_open()
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = create_account(full_name=data['fullName'], email=data['email'], password=data['password'])
        login(request, user, backend='django.contrib.auth.backends.ModelBackend')
        return Response(bootstrap_for(user), status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = 'auth'

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            request,
            username=serializer.validated_data['email'].strip().lower(),
            password=serializer.validated_data['password'],
        )
        if user is None:
            return Response({'detail': 'Incorrect email or password.', 'errors': {}}, status=status.HTTP_400_BAD_REQUEST)
        login(request, user)
        return Response(bootstrap_for(user))


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response({'ok': True})


class MeView(APIView):
    def get(self, request):
        return Response(profile_for(request.user))

    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, context={'user': request.user})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = request.user
        user.full_name = data['fullName'].strip()
        user.email = data['email'].strip().lower()
        user.bio = data['bio'].strip()
        user.activity_level = data['activityLevel']
        if 'profilePicture' in data:
            user.profile_picture = data['profilePicture']
        user.save(update_fields=['full_name', 'email', 'bio', 'activity_level', 'profile_picture'])
        return Response(profile_for(user))


class PasswordView(APIView):
    throttle_scope = 'auth'

    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={'user': request.user})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['newPassword'])
        request.user.save(update_fields=['password'])
        update_session_auth_hash(request, request.user)
        return Response({'ok': True})


class StopImpersonatingView(APIView):
    """Return to the original administrator session after 'Log in as this user'."""

    def post(self, request):
        impersonator_id = request.session.get('impersonator_id')
        if not impersonator_id:
            raise PermissionDenied('There is no active administrator session to return to.')
        admin_user = User.objects.filter(
            pk=impersonator_id,
            is_active=True,
            role=User.Role.ADMIN,
        ).first()
        if admin_user is None:
            request.session.pop('impersonator_id', None)
            raise PermissionDenied('The administrator account is no longer active.')
        login(request, admin_user, backend='django.contrib.auth.backends.ModelBackend')
        get_token(request)
        return Response(bootstrap_for(admin_user, request=request))


@method_decorator(ensure_csrf_cookie, name='dispatch')
class BootstrapView(APIView):
    """The signed-in user's data, or {"user": null} for guests (so page loads never 403)."""
    permission_classes = [AllowAny]

    def get(self, request):
        if not request.user.is_authenticated:
            return Response({'user': None})
        return Response(bootstrap_for(request.user, request=request))
