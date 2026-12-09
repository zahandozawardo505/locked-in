from django.db import transaction

from .models import User


def profile_for(user):
    """The profile shape the React app already uses (see js/pages/demo-profiles.js)."""
    profile = {
        'id': str(user.pk),
        'fullName': user.full_name,
        'email': user.email,
        'role': user.role,
        'memberSince': user.date_joined.strftime('%B %Y'),
        'bio': user.bio,
        'activityLevel': user.activity_level,
        'profilePicture': user.profile_picture,
    }
    if user.is_professional and hasattr(user, 'professional_profile'):
        profile['professionalType'] = user.professional_profile.professional_type
    return profile


@transaction.atomic
def create_account(*, full_name, email, password, role=User.Role.MEMBER, bio=''):
    return User.objects.create_user(
        email=email.strip().lower(), password=password, full_name=full_name.strip(), role=role, bio=bio.strip()[:500],
    )
