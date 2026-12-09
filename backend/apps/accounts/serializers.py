from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import ACTIVITY_LEVELS, User
from .validation import email_error, name_error, password_error


def django_password_error(password, user):
    """Run Django's AUTH_PASSWORD_VALIDATORS and return the first message, if any."""
    try:
        password_validation.validate_password(password, user)
    except DjangoValidationError as exc:
        return exc.messages[0]
    return None


class RegistrationSerializer(serializers.Serializer):
    fullName = serializers.CharField(allow_blank=True, max_length=200)
    email = serializers.CharField(allow_blank=True, max_length=300)
    password = serializers.CharField(allow_blank=True, max_length=200, trim_whitespace=False)
    confirmPassword = serializers.CharField(allow_blank=True, max_length=200, trim_whitespace=False)

    def validate(self, data):
        errors = {}
        if message := name_error(data['fullName']):
            errors['fullName'] = message
        if message := email_error(data['email']):
            errors['email'] = message
        elif User.objects.filter(email__iexact=data['email'].strip()).exists():
            errors['email'] = 'An account already uses this email. Please log in instead.'
        if message := password_error(data['password']):
            errors['password'] = message
        else:
            candidate = User(email=data['email'].strip().lower(), full_name=data['fullName'].strip())
            if message := django_password_error(data['password'], candidate):
                errors['password'] = message
        if not data['confirmPassword']:
            errors['confirmPassword'] = 'Confirm your password.'
        elif data['confirmPassword'] != data['password']:
            errors['confirmPassword'] = 'Passwords do not match.'
        if errors:
            raise serializers.ValidationError(errors)
        return data


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField(max_length=300)
    password = serializers.CharField(max_length=128, trim_whitespace=False)


class ProfileUpdateSerializer(serializers.Serializer):
    fullName = serializers.CharField(allow_blank=True, max_length=200)
    email = serializers.CharField(allow_blank=True, max_length=300)
    bio = serializers.CharField(allow_blank=True, max_length=500, required=False, default='')
    activityLevel = serializers.CharField(allow_blank=True, required=False, default='')
    profilePicture = serializers.CharField(allow_blank=True, required=False, max_length=2800000, trim_whitespace=False)

    def validate_profilePicture(self, value):
        from .profile_picture import normalize_profile_picture
        return normalize_profile_picture(value)

    def validate(self, data):
        errors = {}
        user = self.context['user']
        if message := name_error(data['fullName']):
            errors['fullName'] = message
        if message := email_error(data['email']):
            errors['email'] = message
        elif User.objects.filter(email__iexact=data['email'].strip()).exclude(pk=user.pk).exists():
            errors['email'] = 'Another account already uses this email.'
        if data['activityLevel'] and data['activityLevel'] not in ACTIVITY_LEVELS:
            errors['activityLevel'] = 'Choose an activity level from the list.'
        if errors:
            raise serializers.ValidationError(errors)
        return data


class PasswordChangeSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(allow_blank=True, max_length=200, trim_whitespace=False)
    newPassword = serializers.CharField(allow_blank=True, max_length=200, trim_whitespace=False)
    confirmPassword = serializers.CharField(allow_blank=True, max_length=200, trim_whitespace=False)

    def validate(self, data):
        user = self.context['user']
        errors = {}
        if not data['currentPassword'].strip() or not user.check_password(data['currentPassword']):
            errors['currentPassword'] = 'Your current password is incorrect.'
        if message := password_error(data['newPassword']):
            errors['newPassword'] = message
        elif data['newPassword'] == data['currentPassword']:
            errors['newPassword'] = 'Choose a password different from your current password.'
        elif message := django_password_error(data['newPassword'], user):
            errors['newPassword'] = message
        if not data['confirmPassword']:
            errors['confirmPassword'] = 'Confirm your new password.'
        elif data['confirmPassword'] != data['newPassword']:
            errors['confirmPassword'] = 'Passwords do not match.'
        if errors:
            raise serializers.ValidationError(errors)
        return data
