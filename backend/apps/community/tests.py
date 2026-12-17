from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User


class CommunityTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='Alex Smith')
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_likes_toggle_and_comments_are_saved(self):
        """UT-17 (LI-SR-6.2): Like twice and comment."""
        self.assertEqual(self.client.post('/api/community/posts/101/like/').json(), {'liked': True, 'likes': 1})
        self.client.post('/api/community/posts/101/comments/', {'text': 'Great tips'}, format='json')
        activity = APIClient().get('/api/community/activity/?posts=101,102').json()
        self.assertEqual(activity['101']['likes'], 1)
        self.assertFalse(activity['101']['liked'])
        self.assertEqual(activity['101']['comments'][0]['author']['initials'], 'AS')
        self.assertEqual(activity['102'], {'likes': 0, 'liked': False, 'comments': []})
        self.assertEqual(self.client.post('/api/community/posts/101/like/').json(), {'liked': False, 'likes': 0})

    def test_guests_cannot_write_and_keys_are_checked(self):
        """UT-18 (LI-SR-1.4, LI-SR-6.2): Guest writes and bad keys."""
        guest = APIClient()
        self.assertEqual(guest.post('/api/community/posts/101/like/').status_code, 403)
        self.assertEqual(self.client.post('/api/community/posts/p999/like/').status_code, 400)
        self.assertEqual(self.client.post('/api/community/posts/101/comments/', {'text': ''}, format='json').status_code, 400)

    def test_member_posts(self):
        """UT-19 (LI-SR-6.1): Member publishes a post."""
        created = self.client.post('/api/community/posts/', {'category': 'tips', 'content': '<b>Sleep</b> more'}, format='json').json()
        self.assertEqual(created['content'], '<b>Sleep</b> more')  # stored as text; the page escapes it
        self.assertEqual(self.client.post(f"/api/community/posts/{created['id']}/like/").json()['likes'], 1)

    def test_singular_ui_categories_and_feed_listing_with_activity(self):
        """UT-20 (LI-SR-6.1, LI-SR-6.2): Singular UI categories and the feed."""
        workout_post = self.client.post(
            '/api/community/posts/',
            {'category': 'workout', 'content': 'Hit a new squat PR today! #LegDay'},
            format='json',
        )
        self.assertEqual(workout_post.status_code, 201)
        post_data = workout_post.json()
        self.assertEqual(post_data['category'], 'workouts')
        self.assertEqual(post_data['author']['name'], 'Alex Smith')
        self.assertFalse(post_data['author']['verified'])

        question_post = self.client.post(
            '/api/community/posts/',
            {'category': 'question', 'content': 'Best warm-up for overhead press?'},
            format='json',
        )
        self.assertEqual(question_post.status_code, 201)
        self.assertEqual(question_post.json()['category'], 'questions')

        listed = APIClient().get('/api/community/posts/').json()
        self.assertEqual([item['id'] for item in listed], [question_post.json()['id'], post_data['id']])

        self.client.post(f"/api/community/posts/{post_data['id']}/like/")
        self.client.post(f"/api/community/posts/{post_data['id']}/comments/", {'text': 'Strong lift!'}, format='json')
        act = self.client.get(f"/api/community/activity/?posts=101,{post_data['id']}").json()
        self.assertEqual(act[post_data['id']]['likes'], 1)
        self.assertTrue(act[post_data['id']]['liked'])
        self.assertEqual(act[post_data['id']]['comments'][0]['text'], 'Strong lift!')
