from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils.crypto import get_random_string
from rest_framework.exceptions import NotFound, ValidationError

from apps.accounts.models import User
from apps.accounts.services import create_account, profile_for
from apps.professionals.models import ProfessionalProfile

from .models import AdminDocument

ADMIN_ROLE_TO_SERVER = {
    'Admin': (User.Role.ADMIN, None),
    'Administrator': (User.Role.ADMIN, None),
    'Coach': (User.Role.PROFESSIONAL, 'Personal Trainer'),
    'Nutritionist': (User.Role.PROFESSIONAL, 'Sports Nutritionist'),
    'Member': (User.Role.MEMBER, None),
}


def admin_user_json(user):
    pro_profile = getattr(user, 'professional_profile', None) if user.is_professional else None
    verified = bool(user.is_platform_admin or (pro_profile and pro_profile.verified))
    application = pro_profile.application if pro_profile and pro_profile.application else None
    return {
        **profile_for(user),
        'isActive': user.is_active,
        'lastLogin': user.last_login,
        'dateJoined': user.date_joined.isoformat(),
        'verified': verified,
        'application': application,
    }


def list_admin_users():
    users = get_user_model().objects.select_related('professional_profile').order_by('-date_joined', '-id')
    return [admin_user_json(user) for user in users]


def get_target_user(user_id):
    user = get_user_model().objects.select_related('professional_profile').filter(pk=user_id).first()
    if user is None:
        raise NotFound('User account not found.')
    return user


@transaction.atomic
def create_admin_user(data):
    full_name = str(data.get('fullName') or data.get('name') or '').strip()
    email = str(data.get('email') or '').strip().lower()
    admin_role = str(data.get('adminRole') or data.get('role') or 'Member').strip()
    bio = str(data.get('bio') or '').strip()[:500]
    raw_password = str(data.get('password') or '').strip()
    verified = bool(data.get('verified', True))

    if len(full_name) < 2:
        raise ValidationError({'fullName': 'Enter a full name of at least 2 characters.'})
    if not email or '@' not in email:
        raise ValidationError({'email': 'Enter a valid email address.'})
    if User.objects.filter(email__iexact=email).exists():
        raise ValidationError({'email': 'An account with this email already exists.'})

    role, pro_type = ADMIN_ROLE_TO_SERVER.get(admin_role, (User.Role.MEMBER, None))
    password = raw_password if len(raw_password) >= 8 else f'LockedIn{get_random_string(8)}'
    user = create_account(full_name=full_name, email=email, password=password, role=role, bio=bio)
    if role == User.Role.ADMIN:
        user.is_staff = True
        user.is_superuser = True
        user.save(update_fields=['is_staff', 'is_superuser'])
    elif role == User.Role.PROFESSIONAL:
        ProfessionalProfile.objects.create(
            user=user,
            professional_type=pro_type or 'Personal Trainer',
            verified=verified,
            application={},
        )
    return user


@transaction.atomic
def update_admin_user(actor, user_id, data):
    target = get_target_user(user_id)
    update_fields = []

    if 'fullName' in data or 'name' in data:
        full_name = str(data.get('fullName') if 'fullName' in data else data.get('name') or '').strip()
        if len(full_name) < 2:
            raise ValidationError({'fullName': 'Enter a full name of at least 2 characters.'})
        target.full_name = full_name
        update_fields.append('full_name')

    if 'email' in data:
        email = str(data.get('email') or '').strip().lower()
        if not email or '@' not in email:
            raise ValidationError({'email': 'Enter a valid email address.'})
        if User.objects.exclude(pk=target.pk).filter(email__iexact=email).exists():
            raise ValidationError({'email': 'An account with this email already exists.'})
        target.email = email
        update_fields.append('email')

    if 'bio' in data:
        target.bio = str(data.get('bio') or '').strip()[:500]
        update_fields.append('bio')

    if 'isActive' in data:
        next_active = bool(data.get('isActive'))
        if target.pk == actor.pk and not next_active:
            raise ValidationError({'detail': 'You cannot suspend or deactivate your own administrator account.'})
        target.is_active = next_active
        update_fields.append('is_active')

    if 'adminRole' in data:
        admin_role = str(data.get('adminRole') or '').strip()
        if admin_role in ADMIN_ROLE_TO_SERVER:
            next_role, pro_type = ADMIN_ROLE_TO_SERVER[admin_role]
            if target.pk == actor.pk and next_role != User.Role.ADMIN:
                raise ValidationError({'detail': 'You cannot remove administrator access from your own account.'})
            target.role = next_role
            target.is_staff = next_role == User.Role.ADMIN
            target.is_superuser = next_role == User.Role.ADMIN
            update_fields.extend(['role', 'is_staff', 'is_superuser'])
            if next_role == User.Role.PROFESSIONAL:
                profile, _ = ProfessionalProfile.objects.get_or_create(
                    user=target,
                    defaults={'professional_type': pro_type or 'Personal Trainer'},
                )
                if pro_type and profile.professional_type != pro_type and profile.professional_type != 'Dual Specialist':
                    profile.professional_type = pro_type
                    profile.save(update_fields=['professional_type'])

    if update_fields:
        target.save(update_fields=list(dict.fromkeys(update_fields)))

    if 'verified' in data and target.role == User.Role.PROFESSIONAL:
        profile, _ = ProfessionalProfile.objects.get_or_create(
            user=target,
            defaults={'professional_type': 'Personal Trainer'},
        )
        profile.verified = bool(data.get('verified'))
        profile.save(update_fields=['verified'])

    target.refresh_from_db()
    return target


@transaction.atomic
def delete_admin_user(actor, user_id):
    target = get_target_user(user_id)
    if target.pk == actor.pk:
        raise ValidationError({'detail': 'You cannot delete your own currently signed-in administrator account.'})
    target.delete()


def append_admin_audit_log(admin_name, action, target_label, details, severity='info'):
    document = AdminDocument.objects.order_by('pk').first()
    if not document or not isinstance(document.data, dict):
        return
    from django.utils import timezone
    data = dict(document.data)
    logs = list(data.get('auditLog') or [])
    logs.insert(0, {
        'id': int(timezone.now().timestamp() * 1000),
        'timestamp': timezone.now().isoformat(),
        'admin': admin_name,
        'action': action,
        'target': target_label,
        'details': details,
        'severity': severity,
    })
    data['auditLog'] = logs[:150]
    document.data = data
    document.save(update_fields=['data', 'updated_at'])
