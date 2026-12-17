import json

from django.db import transaction
from django.db.models import Count, Min, Q
from rest_framework.exceptions import ValidationError

from apps.accounts.models import User
from apps.accounts.services import create_account

from .models import PROFESSIONAL_TYPES, PortalDocument, ProfessionalProfile

MAX_PORTAL_BYTES = 2_000_000


@transaction.atomic
def register_professional(*, full_name, email, password, professional_type, bio='', application=None):
    if professional_type not in PROFESSIONAL_TYPES:
        raise ValidationError({'professionalType': 'Choose Coach, Nutritionist, or Both.'})
    user = create_account(full_name=full_name, email=email, password=password, role=User.Role.PROFESSIONAL, bio=bio)
    if application is not None and (not isinstance(application, dict) or len(json.dumps(application)) > 20_000):
        raise ValidationError({'detail': 'The application details are not valid.'})
    ProfessionalProfile.objects.create(user=user, professional_type=professional_type, application=application or {})
    return user


def portal_for(user):
    document = PortalDocument.objects.filter(user=user).first()
    return document.data if document else None


def save_portal(user, data):
    if not isinstance(data, dict) or len(json.dumps(data)) > MAX_PORTAL_BYTES:
        raise ValidationError({'detail': 'The portal data is not valid or is too large.'})
    PortalDocument.objects.update_or_create(user=user, defaults={'data': data})
    return data


def directory():
    profiles = (ProfessionalProfile.objects.select_related('user').filter(user__is_active=True)
                .annotate(plan_count=Count('user__coaching_plans', filter=Q(user__coaching_plans__is_active=True)),
                          lowest_price=Min('user__coaching_plans__price', filter=Q(user__coaching_plans__is_active=True))))
    return [
        {'id': str(profile.user_id), 'fullName': profile.user.full_name, 'professionalType': profile.professional_type,
         'bio': profile.user.bio, 'verified': profile.verified, 'planCount': profile.plan_count,
         'fromPrice': float(profile.lowest_price) if profile.lowest_price is not None else None,
         'specialties': profile.application.get('specialties', '') if isinstance(profile.application, dict) else ''}
        for profile in profiles
    ]
