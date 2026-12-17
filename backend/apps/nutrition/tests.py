from datetime import date

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User

from . import services

DOCUMENT = {
    'targets': {'calories': 2200, 'protein': 150, 'carbs': 220, 'fat': 70},
    'days': [{'date': '2026-11-01', 'sample': False, 'meals': [{'id': 1, 'name': 'Oats', 'cal': 420, 'protein': 26, 'carbs': 58, 'fat': 10.5}]}],
}


class NutritionTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='A User')
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_document_round_trip(self):
        """UT-21 (LI-SR-3.1, LI-SR-3.3): Save and reload the food diary."""
        self.assertEqual(self.client.put('/api/nutrition/', DOCUMENT, format='json').status_code, 200)
        self.assertEqual(self.client.get('/api/nutrition/').json(), DOCUMENT)

    def test_rejects_bad_meals(self):
        """UT-22 (LI-SR-3.1): Invalid meal."""
        bad = {'targets': None, 'days': [{'date': '2026-11-01', 'sample': False, 'meals': [{'id': 1, 'name': '', 'cal': 99999, 'protein': 0, 'carbs': 0, 'fat': 0}]}]}
        self.assertEqual(self.client.put('/api/nutrition/', bad, format='json').status_code, 400)

    def test_add_meal(self):
        """UT-23 (LI-SR-3.1, LI-SR-3.2): Add meals to today."""
        services.add_meal(self.user, 'Chicken & rice', 650, 48, 78, 16)
        response = self.client.post('/api/nutrition/meals/', {'name': 'Apple', 'cal': 95}, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['id'], 2)
        meals = self.user.nutrition_days.get(date=date.today()).meals.all()
        self.assertEqual(sum(meal.calories for meal in meals), 745)
