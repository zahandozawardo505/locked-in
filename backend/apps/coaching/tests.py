from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.professionals.models import ProfessionalProfile

PLAN = {'kind': 'workout', 'title': '4-day strength', 'description': 'Upper/lower split', 'price': '60.00',
        'includes': ['Weekly check-in'], 'content': {'sections': [{'title': 'Day 1', 'items': ['Bench press 4x8', ' ']}]}}


def client_for(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


class CoachingTests(TestCase):
    def setUp(self):
        self.pro = User.objects.create_user(email='pro@example.com', password='Coaching42', full_name='Coach Kim', role='professional')
        ProfessionalProfile.objects.create(user=self.pro, professional_type='Personal Trainer', verified=True)
        self.member = User.objects.create_user(email='m@example.com', password='Training42', full_name='Member One')
        self.pro_client = client_for(self.pro)
        self.member_client = client_for(self.member)

    def create_plan(self, **extra):
        response = self.pro_client.post('/api/coaching/plans/', {**PLAN, **extra}, format='json')
        self.assertEqual(response.status_code, 201)
        return response.json()

    def test_professional_creates_plan_and_public_profile_hides_content(self):
        """UT-105 (LI-SR-5.3, LI-SR-5.7): Professional publishes a plan; public profile lists it without content."""
        plan = self.create_plan()
        self.assertEqual(plan['content'], {'sections': [{'title': 'Day 1', 'items': ['Bench press 4x8']}]})
        profile = APIClient().get(f'/api/coaching/professionals/{self.pro.id}/').json()
        self.assertEqual(profile['fullName'], 'Coach Kim')
        self.assertEqual(profile['plans'][0]['title'], '4-day strength')
        self.assertNotIn('content', profile['plans'][0])
        self.assertEqual(self.member_client.post('/api/coaching/plans/', PLAN, format='json').status_code, 403)

    def test_subscription_lifecycle_unlocks_content(self):
        """UT-106 (LI-SR-5.4, LI-SR-5.7): Member subscribes, professional accepts, member sees the plan content."""
        plan = self.create_plan()
        created = self.member_client.post('/api/coaching/subscriptions/', {'plan': plan['id'], 'goal': 'Get stronger'}, format='json')
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()['status'], 'pending')
        self.assertNotIn('content', created.json()['plan'])
        again = self.member_client.post('/api/coaching/subscriptions/', {'plan': plan['id']}, format='json')
        self.assertEqual(again.status_code, 400)
        subscribers = self.pro_client.get('/api/coaching/subscribers/').json()
        self.assertEqual(subscribers[0]['member']['fullName'], 'Member One')
        accepted = self.pro_client.patch(f'/api/coaching/subscriptions/{created.json()["id"]}/', {'status': 'active'}, format='json')
        self.assertEqual(accepted.json()['status'], 'active')
        mine = self.member_client.get('/api/coaching/subscriptions/').json()
        self.assertEqual(mine[0]['plan']['content']['sections'][0]['items'], ['Bench press 4x8'])
        cancelled = self.member_client.patch(f'/api/coaching/subscriptions/{created.json()["id"]}/', {'status': 'cancelled'}, format='json')
        self.assertEqual(cancelled.json()['status'], 'cancelled')

    def test_status_rules_and_ownership(self):
        """UT-107 (LI-SR-5.4, LI-SR-1.4): Members cannot accept their own request; outsiders cannot touch it."""
        plan = self.create_plan()
        sub = self.member_client.post('/api/coaching/subscriptions/', {'plan': plan['id']}, format='json').json()
        self.assertEqual(self.member_client.patch(f'/api/coaching/subscriptions/{sub["id"]}/', {'status': 'active'}, format='json').status_code, 400)
        other = client_for(User.objects.create_user(email='o@example.com', password='Training42', full_name='Other'))
        self.assertEqual(other.patch(f'/api/coaching/subscriptions/{sub["id"]}/', {'status': 'cancelled'}, format='json').status_code, 403)
        self.assertEqual(self.pro_client.post('/api/coaching/subscriptions/', {'plan': plan['id']}, format='json').status_code, 403)

    def test_delete_plan_pauses_when_it_has_subscribers(self):
        """UT-108 (LI-SR-5.3): Deleting a plan with subscribers pauses it instead."""
        empty = self.create_plan(title='Empty plan')
        used = self.create_plan(title='Used plan')
        self.member_client.post('/api/coaching/subscriptions/', {'plan': used['id']}, format='json')
        self.assertEqual(self.pro_client.delete(f'/api/coaching/plans/{empty["id"]}/').json()['result'], 'deleted')
        self.assertEqual(self.pro_client.delete(f'/api/coaching/plans/{used["id"]}/').json()['result'], 'paused')
        titles = [plan['title'] for plan in APIClient().get(f'/api/coaching/professionals/{self.pro.id}/').json()['plans']]
        self.assertEqual(titles, [])
        bad = self.pro_client.post('/api/coaching/plans/', {**PLAN, 'content': 'not a dict'}, format='json')
        self.assertEqual(bad.status_code, 400)
