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

from .services import profile_for


def bootstrap_for(user):
    data = {
        'user': profile_for(user),
        'fitness': progress.export_for(user),
        'nutrition': nutrition.export_for(user),
        'workouts': workouts.export_for(user),
        'assistant': assistant.settings_for(user),
    }
    if user.is_professional:
        data['portal'] = professionals.portal_for(user)
    if user.is_platform_admin:
        from apps.administration.models import AdminDocument
        document = AdminDocument.objects.order_by('pk').first()
        data['adminStore'] = document.data if document else None
    return data
