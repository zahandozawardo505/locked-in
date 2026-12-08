"""Everything the React app caches for the signed-in user, in one response.

Each feature app exposes `export_for(user)` in its services module. Adding a
new feature means adding one line here and one cache entry in
frontend/js/api/sync.js.
"""
from apps.ai_assistant import services as assistant
from apps.nutrition import services as nutrition
from apps.professionals import services as professionals
from apps.progress import services as progress
from apps.workouts import services as workouts

from .models import User
from .services import profile_for


def bootstrap_for(user, request=None):
    data = {
        'user': profile_for(user),
        'fitness': progress.export_for(user),
        'nutrition': nutrition.export_for(user),
        'workouts': workouts.export_for(user),
        'assistant': assistant.settings_for(user),
    }
    if request is not None:
        impersonator_id = request.session.get('impersonator_id')
        if impersonator_id and str(impersonator_id) != str(user.pk):
            impersonator = User.objects.filter(
                pk=impersonator_id,
                is_active=True,
                role=User.Role.ADMIN,
            ).first()
            if impersonator is not None:
                data['impersonator'] = {
                    'id': str(impersonator.pk),
                    'fullName': impersonator.full_name,
                }
    if user.is_professional:
        data['portal'] = professionals.portal_for(user)
    if user.is_platform_admin:
        from apps.administration.models import AdminDocument, SiteSettings
        from apps.administration.services import list_admin_users
        document = AdminDocument.objects.order_by('pk').first()
        data['adminStore'] = document.data if document else None
        data['adminUsers'] = list_admin_users()
        data['siteSettings'] = SiteSettings.load().public()
    return data
