from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User


class CommunityTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='Alex Smith')
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_likes_toggle_and_comments_are_saved(self):
        self.assertEqual(self.client.post('/api/community/posts/101/like/').json(), {'liked': True, 'likes': 1})
        self.client.post('/api/community/posts/101/comments/', {'text': 'Great tips'}, format='json')
        activity = APIClient().get('/api/community/activity/?posts=101,102').json()
        self.assertEqual(activity['101']['likes'], 1)
        self.assertFalse(activity['101']['liked'])
        self.assertEqual(activity['101']['comments'][0]['author']['initials'], 'AS')
        self.assertEqual(activity['102'], {'likes': 0, 'liked': False, 'comments': []})
        self.assertEqual(self.client.post('/api/community/posts/101/like/').json(), {'liked': False, 'likes': 0})

    def test_guests_cannot_write_and_keys_are_checked(self):
        guest = APIClient()
        self.assertEqual(guest.post('/api/community/posts/101/like/').status_code, 403)
        self.assertEqual(self.client.post('/api/community/posts/p999/like/').status_code, 400)
        self.assertEqual(self.client.post('/api/community/posts/101/comments/', {'text': ''}, format='json').status_code, 400)

    def test_member_posts(self):
        created = self.client.post('/api/community/posts/', {'category': 'tips', 'content': '<b>Sleep</b> more'}, format='json').json()
        self.assertEqual(created['content'], '<b>Sleep</b> more')  # stored as text; the page escapes it
        self.assertEqual(self.client.post(f"/api/community/posts/{created['id']}/like/").json()['likes'], 1)
