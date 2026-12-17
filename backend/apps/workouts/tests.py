from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User

HISTORY = [{
    'id': 'session-1', 'routineId': 'push-day', 'startedAt': '2026-11-01T18:00:00Z', 'durationMin': 50,
    'exercises': [{'ex': 'bench-press', 'sets': [{'weight': 60, 'reps': 8}, {'weight': 62.5, 'reps': 6}]},
                  {'ex': 'push-up', 'sets': [{'weight': 0, 'reps': 20}]}],
}]


class WorkoutTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(User.objects.create_user(email='a@example.com', password='Training42', full_name='A User'))

    def test_history_round_trip(self):
        """UT-30 (LI-SR-4.5): Save and reload workout history."""
        self.assertEqual(self.client.put('/api/workouts/history/', HISTORY, format='json').status_code, 200)
        self.assertEqual(self.client.get('/api/workouts/history/').json(), HISTORY)

    def test_rejects_invalid_history(self):
        """UT-31 (LI-SR-4.5): Invalid session."""
        bad = [{**HISTORY[0], 'durationMin': 0}]
        self.assertEqual(self.client.put('/api/workouts/history/', bad, format='json').status_code, 400)

    def test_active_workout(self):
        """UT-32 (LI-SR-4.6): Save, read and clear an active session."""
        state = {'routineId': 'push-day', 'startedAt': 1, 'exercises': []}
        self.client.put('/api/workouts/active/', state, format='json')
        self.assertEqual(self.client.get('/api/workouts/active/').json(), state)
        self.client.delete('/api/workouts/active/')
        self.assertIsNone(self.client.get('/api/workouts/active/').json())
