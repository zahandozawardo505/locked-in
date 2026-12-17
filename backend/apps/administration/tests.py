from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User


class AdministrationTests(TestCase):
    def test_public_settings_and_admin_only_store(self):
        """UT-13 (LI-SR-1.4, LI-SR-7.1): Only admins change site settings."""
        self.assertTrue(APIClient().get('/api/site/settings/').json()['announcement']['enabled'])
        member = APIClient()
        member.force_authenticate(User.objects.create_user(email='m@example.com', password='Training42', full_name='Member'))
        self.assertEqual(member.put('/api/site/admin-store/', {'settings': {}}, format='json').status_code, 403)
        self.assertEqual(member.get('/api/site/users/').status_code, 403)

        admin = APIClient()
        admin.force_authenticate(User.objects.create_user(email='n@example.com', password='Training42', full_name='Nina', role='admin'))
        store = {'settings': {'announcement': {'enabled': False, 'text': 'Maintenance tonight', 'type': 'warning'}, 'allowRegistration': False}}
        self.assertEqual(admin.put('/api/site/admin-store/', store, format='json').status_code, 200)
        settings = APIClient().get('/api/site/settings/').json()
        self.assertEqual(settings['announcement'], {'enabled': False, 'text': 'Maintenance tonight', 'type': 'warning'})
        self.assertFalse(settings['allowRegistration'])
        self.assertNotIn('aiAssistantEnabled', settings)
        self.assertEqual(len(admin.get('/api/site/users/').json()), 2)

    def test_newly_registered_accounts_show_in_admin_users_and_bootstrap(self):
        """UT-14 (LI-SR-5.1, LI-SR-7.1, LI-SR-7.2): New sign-ups reach the admin; admin verifies a pro."""
        admin_user = User.objects.create_user(email='admin@lockedin.com', password='Training42', full_name='Nina Rossi', role='admin')

        visitor = APIClient()
        reg_member = visitor.post(
            '/api/auth/register/',
            {'fullName': 'Tariq Mansour', 'email': 'tariq@example.com', 'password': 'Training42', 'confirmPassword': 'Training42'},
            format='json',
        )
        self.assertEqual(reg_member.status_code, 201)

        pro_visitor = APIClient()
        reg_pro = pro_visitor.post(
            '/api/professionals/register/',
            {
                'fullName': 'Elena Rostova',
                'email': 'elena@example.com',
                'password': 'Training42',
                'confirmPassword': 'Training42',
                'professionalType': 'Sports Nutritionist',
                'bio': 'Clinical sports nutritionist helping endurance athletes perform.',
                'application': {'certifications': 'RD, CISSN', 'experience': '6-10 years'},
            },
            format='json',
        )
        self.assertEqual(reg_pro.status_code, 201)

        admin = APIClient()
        admin.force_authenticate(admin_user)
        users = admin.get('/api/site/users/').json()
        self.assertEqual([u['email'] for u in users], ['elena@example.com', 'tariq@example.com', 'admin@lockedin.com'])
        self.assertFalse(users[0]['verified'])
        self.assertEqual(users[0]['application']['certifications'], 'RD, CISSN')

        boot = admin.get('/api/auth/bootstrap/').json()
        self.assertEqual([u['email'] for u in boot['adminUsers']], ['elena@example.com', 'tariq@example.com', 'admin@lockedin.com'])

        # Admin can verify the professional and suspend/reactivate a user, but cannot delete themselves.
        elena_id = users[0]['id']
        verified = admin.patch(f'/api/site/users/{elena_id}/', {'verified': True}, format='json')
        self.assertEqual(verified.status_code, 200)
        self.assertTrue(verified.json()['verified'])

        self.assertEqual(admin.delete(f'/api/site/users/{admin_user.pk}/').status_code, 400)

    def test_impersonate_user_and_stop_impersonating(self):
        """UT-15 (LI-SR-7.1, LI-SR-1.3): Admin logs in as a user and returns."""
        admin_user = User.objects.create_user(email='admin@lockedin.com', password='Training42', full_name='Nina Rossi', role='admin')
        member_user = User.objects.create_user(email='alex@example.com', password='Training42', full_name='Alex Smith', role='member')
        suspended_user = User.objects.create_user(
            email='suspended@example.com', password='Training42', full_name='Suspended User', role='member', is_active=False
        )

        # Non-admins and guests cannot impersonate anyone.
        guest = APIClient()
        self.assertEqual(guest.post(f'/api/site/users/{member_user.pk}/impersonate/').status_code, 403)

        member_client = APIClient()
        member_client.login(username='alex@example.com', password='Training42')
        self.assertEqual(member_client.post(f'/api/site/users/{admin_user.pk}/impersonate/').status_code, 403)
        self.assertEqual(member_client.post('/api/auth/stop-impersonating/').status_code, 403)

        # CSRF-enforced session impersonation flow for an authenticated admin.
        admin_client = APIClient(enforce_csrf_checks=True)
        admin_client.login(username='admin@lockedin.com', password='Training42')
        csrf_token = admin_client.get('/api/auth/csrf/').cookies['csrftoken'].value

        # Without CSRF token, POST is rejected.
        self.assertEqual(admin_client.post(f'/api/site/users/{member_user.pk}/impersonate/').status_code, 403)

        # Admin cannot impersonate self or a suspended account.
        self.assertEqual(
            admin_client.post(f'/api/site/users/{admin_user.pk}/impersonate/', HTTP_X_CSRFTOKEN=csrf_token).status_code,
            400,
        )
        self.assertEqual(
            admin_client.post(f'/api/site/users/{suspended_user.pk}/impersonate/', HTTP_X_CSRFTOKEN=csrf_token).status_code,
            400,
        )

        # Impersonating an active member switches the server session and records the impersonator.
        switched = admin_client.post(f'/api/site/users/{member_user.pk}/impersonate/', HTTP_X_CSRFTOKEN=csrf_token)
        self.assertEqual(switched.status_code, 200)
        switched_data = switched.json()
        self.assertEqual(switched_data['user']['email'], 'alex@example.com')
        self.assertEqual(switched_data['impersonator']['fullName'], 'Nina Rossi')
        self.assertEqual(admin_client.get('/api/auth/me/').json()['email'], 'alex@example.com')

        # Returning to admin restores the original administrator session.
        new_csrf = switched.cookies['csrftoken'].value if 'csrftoken' in switched.cookies else admin_client.cookies['csrftoken'].value
        returned = admin_client.post('/api/auth/stop-impersonating/', HTTP_X_CSRFTOKEN=new_csrf)
        self.assertEqual(returned.status_code, 200)
        returned_data = returned.json()
        self.assertEqual(returned_data['user']['email'], 'admin@lockedin.com')
        self.assertNotIn('impersonator', returned_data)
        self.assertEqual(admin_client.get('/api/auth/me/').json()['email'], 'admin@lockedin.com')

    def test_full_end_to_end_journey_across_all_four_features(self):
        """UT-16 (LI-SR-1.1, LI-SR-6.1, LI-SR-6.2, LI-SR-7.1): Register, post, admin banner, impersonate, comment."""
        import os
        from django.core.management import call_command

        with open('nul' if os.name == 'nt' else '/dev/null', 'w') as sink:
            call_command('seed_demo', verbosity=0, stdout=sink)

        client = APIClient(enforce_csrf_checks=True)
        csrf = lambda: client.get('/api/auth/csrf/').cookies['csrftoken'].value if 'csrftoken' not in client.cookies or not client.cookies['csrftoken'].value else client.cookies['csrftoken'].value

        # 1. Register a brand-new member account
        token = client.get('/api/auth/csrf/').cookies['csrftoken'].value
        reg = client.post(
            '/api/auth/register/',
            {'fullName': 'Nour El-Din', 'email': 'nour@example.com', 'password': 'Training42', 'confirmPassword': 'Training42'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(reg.status_code, 201)
        nour_id = reg.json()['user']['id']

        # 2. Publish a community post as Nour and verify it is served by the feed API
        created_post = client.post(
            '/api/community/posts/',
            {'category': 'workout', 'content': 'First upper-body session locked in! #PushDay'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf(),
        )
        self.assertEqual(created_post.status_code, 201)
        post_key = created_post.json()['id']
        feed = APIClient().get('/api/community/posts/').json()
        self.assertEqual(feed[0]['id'], post_key)
        self.assertEqual(feed[0]['author']['name'], 'Nour El-Din')

        # 3. Log out, then sign in as the seeded admin
        client.post('/api/auth/logout/', HTTP_X_CSRFTOKEN=csrf())
        token = client.get('/api/auth/csrf/').cookies['csrftoken'].value
        admin_login = client.post(
            '/api/auth/login/',
            {'email': 'admin@lockedin.com', 'password': 'Admin123'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(admin_login.status_code, 200)
        # Newly registered account is right at the top of adminUsers in bootstrap and /api/site/users/
        self.assertEqual(admin_login.json()['adminUsers'][0]['email'], 'nour@example.com')
        self.assertEqual(client.get('/api/site/users/').json()[0]['email'], 'nour@example.com')

        # 4. Update the site announcement banner and verify public settings serve it
        save_banner = client.put(
            '/api/site/admin-store/',
            {
                'settings': {
                    'announcement': {'enabled': True, 'text': 'Summer Shred Starts Today!', 'type': 'warning'},
                    'allowRegistration': True,
                    'siteName': 'Locked-In Fitness',
                },
                'auditLog': [],
            },
            format='json',
            HTTP_X_CSRFTOKEN=csrf(),
        )
        self.assertEqual(save_banner.status_code, 200)
        public_banner = APIClient().get('/api/site/settings/').json()['announcement']
        self.assertEqual(public_banner, {'enabled': True, 'text': 'Summer Shred Starts Today!', 'type': 'warning'})

        # 5. Admin logs in as the newly registered user, posts a comment as them, and returns to admin
        impersonated = client.post(f'/api/site/users/{nour_id}/impersonate/', HTTP_X_CSRFTOKEN=csrf())
        self.assertEqual(impersonated.status_code, 200)
        self.assertEqual(impersonated.json()['user']['email'], 'nour@example.com')
        self.assertEqual(impersonated.json()['impersonator']['fullName'], 'Nina Rossi (Admin)')

        cmt = client.post(
            f'/api/community/posts/{post_key}/comments/',
            {'text': 'Posted while signed in as Nour!'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf(),
        )
        self.assertEqual(cmt.status_code, 201)
        self.assertEqual(cmt.json()['author']['name'], 'Nour El-Din')

        back_to_admin = client.post('/api/auth/stop-impersonating/', HTTP_X_CSRFTOKEN=csrf())
        self.assertEqual(back_to_admin.status_code, 200)
        self.assertEqual(back_to_admin.json()['user']['email'], 'admin@lockedin.com')
        self.assertEqual(back_to_admin.json()['adminStore']['auditLog'][0]['action'], 'Logged in as User')
