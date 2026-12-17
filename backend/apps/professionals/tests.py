from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User

SIGNUP = {'fullName': 'Coach Kim', 'email': 'kim@example.com', 'password': 'Coaching42', 'confirmPassword': 'Coaching42',
          'professionalType': 'Personal Trainer', 'bio': 'Strength coach', 'application': {'experience': '3-5 years'}}


class ProfessionalTests(TestCase):
    def test_signup_creates_professional_and_portal_access(self):
        """UT-24 (LI-SR-5.1, LI-SR-5.2, LI-SR-5.3): Professional signs up."""
        client = APIClient()
        response = client.post('/api/professionals/register/', SIGNUP, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['user']['role'], 'professional')
        user = User.objects.get(email='kim@example.com')
        self.assertEqual(user.professional_profile.application, {'experience': '3-5 years'})
        self.assertFalse(user.professional_profile.verified)
        self.assertIsNone(client.get('/api/professionals/portal/').json())
        client.put('/api/professionals/portal/', {'clients': []}, format='json')
        self.assertEqual(client.get('/api/professionals/portal/').json(), {'clients': []})
        self.assertEqual(APIClient().get('/api/professionals/').json()[0]['fullName'], 'Coach Kim')

    def test_invalid_type_and_member_access(self):
        """UT-25 (LI-SR-5.1, LI-SR-1.4): Bad type and member access."""
        response = APIClient().post('/api/professionals/register/', {**SIGNUP, 'professionalType': 'Wizard'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(email='kim@example.com').exists())
        member = APIClient()
        member.force_authenticate(User.objects.create_user(email='m@example.com', password='Training42', full_name='Member'))
        self.assertEqual(member.get('/api/professionals/portal/').status_code, 403)
