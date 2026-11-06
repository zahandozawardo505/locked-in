from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User


class AdministrationTests(TestCase):
    def test_public_settings_and_admin_only_store(self):
        self.assertTrue(APIClient().get('/api/site/settings/').json()['announcement']['enabled'])
        member = APIClient()
        member.force_authenticate(User.objects.create_user(email='m@example.com', password='Training42', full_name='Member'))
        self.assertEqual(member.put('/api/site/admin-store/', {'settings': {}}, format='json').status_code, 403)
        self.assertEqual(member.get('/api/site/users/').status_code, 403)

        admin = APIClient()
        admin.force_authenticate(User.objects.create_user(email='n@example.com', password='Training42', full_name='Nina', role='admin'))
        store = {'settings': {'announcement': {'enabled': False, 'text': 'Maintenance tonight', 'type': 'warning'}, 'aiAssistantEnabled': False}}
        self.assertEqual(admin.put('/api/site/admin-store/', store, format='json').status_code, 200)
        settings = APIClient().get('/api/site/settings/').json()
        self.assertEqual(settings['announcement'], {'enabled': False, 'text': 'Maintenance tonight', 'type': 'warning'})
        self.assertFalse(settings['aiAssistantEnabled'])
        self.assertEqual(len(admin.get('/api/site/users/').json()), 2)
