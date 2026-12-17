from datetime import date, timedelta

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User

from . import services

TODAY = date.today().isoformat()
YESTERDAY = (date.today() - timedelta(days=1)).isoformat()
DOCUMENT = {
    'goals': [{'id': 'g1', 'title': 'Run more', 'unit': 'km', 'target': 40, 'current': 12.5, 'deadline': ''}],
    'weights': [{'id': 'w1', 'date': YESTERDAY, 'weight': 80.4, 'notes': 'Morning'}],
    'measurements': [{'id': 'm1', 'date': TODAY, 'height': 175, 'waist': 84, 'chest': None, 'hips': None, 'notes': ''}],
    'settings': {'weightUnit': 'lb', 'chartRange': '30', 'historyOrder': 'oldest', 'showBio': False},
}


class ProgressTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='A User')
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_document_round_trip(self):
        """UT-26 (LI-SR-2.1, LI-SR-2.4, LI-SR-2.6): Save and reload progress."""
        response = self.client.put('/api/progress/', DOCUMENT, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get('/api/progress/').json(), DOCUMENT)

    def test_rejects_invalid_documents(self):
        """UT-27 (LI-SR-2.1, LI-SR-2.2, LI-SR-2.3, LI-SR-2.6): Five invalid documents."""
        future = (date.today() + timedelta(days=2)).isoformat()
        cases = [
            {**DOCUMENT, 'weights': [{'id': 'w1', 'date': future, 'weight': 80, 'notes': ''}]},
            {**DOCUMENT, 'weights': [{'id': 'w1', 'date': TODAY, 'weight': 5, 'notes': ''}]},
            {**DOCUMENT, 'weights': [{'id': 'a', 'date': TODAY, 'weight': 80, 'notes': ''}, {'id': 'b', 'date': TODAY, 'weight': 81, 'notes': ''}]},
            {**DOCUMENT, 'goals': [{'id': 'g', 'title': 'x', 'unit': 'km', 'target': 1, 'current': 0}]},
            {**DOCUMENT, 'settings': {'weightUnit': 'stone'}},
        ]
        for case in cases:
            self.assertEqual(self.client.put('/api/progress/', case, format='json').status_code, 400, case)
        self.assertEqual(self.client.get('/api/progress/').json()['weights'], [])

    def test_log_weight(self):
        """UT-28 (LI-SR-2.1, LI-SR-2.2): Log weight twice on the same day."""
        self.client.post('/api/progress/weights/', {'weight': 80, 'date': YESTERDAY}, format='json')
        entry = services.log_weight(self.user, 77.5)
        self.assertEqual(entry.weight_kg, 77.5)
        self.assertEqual(entry.date, date.today())
        services.log_weight(self.user, 78)
        self.assertEqual(self.user.weight_entries.count(), 2)

    def test_data_is_private(self):
        """UT-29 (LI-SR-1.4): Users see only their own data."""
        self.client.put('/api/progress/', DOCUMENT, format='json')
        other = APIClient()
        other.force_authenticate(User.objects.create_user(email='b@example.com', password='Training42', full_name='B User'))
        self.assertEqual(other.get('/api/progress/').json()['goals'], [])
        self.assertEqual(APIClient().get('/api/progress/').status_code, 403)
