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


class ModerationTests(TestCase):
    def setUp(self):
        self.author = User.objects.create_user(email='a@example.com', password='Training42', full_name='Alex Smith', bio='Lifter')
        self.other = User.objects.create_user(email='b@example.com', password='Training42', full_name='Bea Jones')
        self.admin = User.objects.create_user(email='admin@example.com', password='Training42', full_name='Admin', role='admin')
        self.author_client, self.other_client, self.admin_client = APIClient(), APIClient(), APIClient()
        self.author_client.force_authenticate(self.author)
        self.other_client.force_authenticate(self.other)
        self.admin_client.force_authenticate(self.admin)
        self.key = self.author_client.post('/api/community/posts/', {'category': 'tips', 'content': 'Sleep 8 hours'}, format='json').json()['id']

    def test_author_edits_and_deletes_own_post(self):
        """UT-122 (LI-SR-6.4): Authors edit and delete their own posts; others cannot."""
        self.assertEqual(self.other_client.patch(f'/api/community/posts/{self.key}/', {'content': 'Hacked'}, format='json').status_code, 403)
        edited = self.author_client.patch(f'/api/community/posts/{self.key}/', {'content': 'Sleep 8-9 hours', 'category': 'question'}, format='json').json()
        self.assertEqual((edited['content'], edited['category']), ('Sleep 8-9 hours', 'questions'))
        self.assertIsNotNone(edited['editedAt'])
        self.assertEqual(self.author_client.patch('/api/community/posts/101/', {'content': 'x'}, format='json').status_code, 400)
        self.assertEqual(self.other_client.delete(f'/api/community/posts/{self.key}/').status_code, 403)
        self.assertEqual(self.author_client.delete(f'/api/community/posts/{self.key}/').json()['result'], 'deleted')
        self.assertEqual(APIClient().get('/api/community/posts/').json(), [])

    def test_reports_reach_admins_who_can_remove_content(self):
        """UT-123 (LI-SR-6.3, LI-SR-7.3): Member reports a post and a user; admin resolves and removes the post."""
        post_report = self.other_client.post('/api/community/reports/', {'targetType': 'post', 'postKey': self.key, 'reason': 'Spam or misleading content'}, format='json')
        self.assertEqual(post_report.status_code, 201)
        self.assertEqual(post_report.json()['targetName'], 'Alex Smith')
        user_report = self.other_client.post('/api/community/reports/', {'targetType': 'user', 'userId': self.author.id, 'reason': 'Fake account or bot', 'details': 'Copies posts'}, format='json')
        self.assertEqual(user_report.json()['targetType'], 'user')
        self.assertEqual(self.other_client.get('/api/community/reports/').status_code, 403)
        reports = self.admin_client.get('/api/community/reports/').json()
        self.assertEqual(len(reports), 2)
        resolved = self.admin_client.patch(f'/api/community/reports/{post_report.json()["id"]}/', {'status': 'resolved', 'actionTaken': 'Removed', 'removeContent': True}, format='json')
        self.assertEqual(resolved.json()['status'], 'resolved')
        self.assertEqual(APIClient().get('/api/community/posts/').json(), [])

    def test_report_validation(self):
        """UT-124 (LI-SR-6.3): Reports need a known reason and target, and nobody reports themselves."""
        bad_reason = self.other_client.post('/api/community/reports/', {'targetType': 'post', 'postKey': self.key, 'reason': 'Bored'}, format='json')
        self.assertEqual(bad_reason.status_code, 400)
        self_report = self.author_client.post('/api/community/reports/', {'targetType': 'user', 'userId': self.author.id, 'reason': 'Other reason'}, format='json')
        self.assertEqual(self_report.status_code, 400)
        self.assertEqual(self.other_client.post('/api/community/reports/', {'targetType': 'user', 'userId': 'x', 'reason': 'Other reason'}, format='json').status_code, 400)
        self.assertEqual(APIClient().post('/api/community/reports/', {'targetType': 'post', 'postKey': '101', 'reason': 'Other reason'}, format='json').status_code, 403)

    def test_public_member_profile(self):
        """UT-125 (LI-SR-6.4): Anyone can open a member's community profile with counts and recent posts."""
        self.other_client.post(f'/api/community/posts/{self.key}/like/')
        profile = APIClient().get(f'/api/community/users/{self.author.id}/').json()
        self.assertEqual((profile['name'], profile['bio'], profile['postCount'], profile['likesReceived']), ('Alex Smith', 'Lifter', 1, 1))
        self.assertEqual(profile['recentPosts'][0]['content'], 'Sleep 8 hours')
        self.assertNotIn('email', profile)
