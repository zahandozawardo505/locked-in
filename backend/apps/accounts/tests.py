from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.administration.models import SiteSettings

REGISTRATION = {'fullName': 'Lina Park', 'email': 'Lina@Example.com', 'password': 'Training42', 'confirmPassword': 'Training42'}


class AuthFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_register_logs_in_and_returns_bootstrap(self):
        """UT-01 (LI-SR-1.1, LI-SR-1.2): Register a new member."""
        response = self.client.post('/api/auth/register/', REGISTRATION, format='json')
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['user']['email'], 'lina@example.com')
        self.assertEqual(data['user']['role'], 'member')
        self.assertEqual(data['fitness']['goals'], [])
        self.assertEqual(self.client.get('/api/auth/me/').json()['fullName'], 'Lina Park')

    def test_register_reports_field_errors(self):
        """UT-02 (LI-SR-1.2): Registration with several bad fields."""
        User.objects.create_user(email='lina@example.com', password='Training42', full_name='Lina')
        response = self.client.post('/api/auth/register/', {**REGISTRATION, 'confirmPassword': 'nope', 'fullName': 'L'}, format='json')
        self.assertEqual(response.status_code, 400)
        errors = response.json()['errors']
        self.assertIn('email', errors)
        self.assertIn('confirmPassword', errors)
        self.assertIn('fullName', errors)

    def test_register_rejects_weak_password(self):
        """UT-03 (LI-SR-1.2, LI-SR-1.3): Common password is refused."""
        response = self.client.post('/api/auth/register/', {**REGISTRATION, 'password': 'password1', 'confirmPassword': 'password1'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('password', response.json()['errors'])

    def test_registration_can_be_paused_by_admins(self):
        """UT-04 (LI-SR-1.1, LI-SR-7.1): Sign-up while registration is closed."""
        settings = SiteSettings.load()
        settings.allow_registration = False
        settings.save()
        response = self.client.post('/api/auth/register/', REGISTRATION, format='json')
        self.assertEqual(response.status_code, 403)

    def test_login_logout(self):
        """UT-05 (LI-SR-1.3): Wrong password, then good login and logout."""
        User.objects.create_user(email='lina@example.com', password='Training42', full_name='Lina Park')
        bad = self.client.post('/api/auth/login/', {'email': 'lina@example.com', 'password': 'wrong'}, format='json')
        self.assertEqual(bad.status_code, 400)
        good = self.client.post('/api/auth/login/', {'email': ' LINA@example.com ', 'password': 'Training42'}, format='json')
        self.assertEqual(good.status_code, 200)
        self.assertEqual(self.client.get('/api/auth/bootstrap/').status_code, 200)
        self.client.post('/api/auth/logout/')
        self.assertEqual(self.client.get('/api/auth/bootstrap/').json(), {'user': None})
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 403)

    def test_profile_update_and_password_change(self):
        """UT-06 (LI-SR-1.5): Edit profile and change password."""
        user = User.objects.create_user(email='lina@example.com', password='Training42', full_name='Lina Park')
        User.objects.create_user(email='taken@example.com', password='Training42', full_name='Other')
        self.client.force_authenticate(user)
        taken = self.client.patch('/api/auth/me/', {'fullName': 'Lina P', 'email': 'taken@example.com'}, format='json')
        self.assertIn('email', taken.json()['errors'])
        ok = self.client.patch('/api/auth/me/', {'fullName': 'Lina P', 'email': 'new@example.com', 'bio': 'Hi', 'activityLevel': 'Very active'}, format='json')
        self.assertEqual(ok.json()['email'], 'new@example.com')
        wrong = self.client.post('/api/auth/password/', {'currentPassword': 'nope', 'newPassword': 'Stronger55', 'confirmPassword': 'Stronger55'}, format='json')
        self.assertIn('currentPassword', wrong.json()['errors'])
        changed = self.client.post('/api/auth/password/', {'currentPassword': 'Training42', 'newPassword': 'Stronger55', 'confirmPassword': 'Stronger55'}, format='json')
        self.assertEqual(changed.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password('Stronger55'))

    def test_writes_require_csrf_token(self):
        """UT-07 (LI-SR-1.3): Write without and with CSRF token."""
        client = APIClient(enforce_csrf_checks=True)
        User.objects.create_user(email='lina@example.com', password='Training42', full_name='Lina Park')
        client.login(username='lina@example.com', password='Training42')
        self.assertEqual(client.put('/api/progress/', {}, format='json').status_code, 403)
        token = client.get('/api/auth/csrf/').cookies['csrftoken'].value
        response = client.patch('/api/auth/me/', {'fullName': 'Lina', 'email': 'lina@example.com'}, format='json', HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 200)


class SeedTests(TestCase):
    def test_seed_demo_creates_login_page_accounts(self):
        """UT-08 (LI-SR-1.1, LI-SR-1.4): Demo accounts can log in."""
        from django.core.management import call_command
        call_command('seed_demo', verbosity=0, stdout=open('nul' if __import__('os').name == 'nt' else '/dev/null', 'w'))
        client = APIClient()
        response = client.post('/api/auth/login/', {'email': 'pro@lockedin.com', 'password': 'Pro12345'}, format='json')
        data = response.json()
        self.assertEqual(data['user']['role'], 'professional')
        self.assertEqual(data['user']['professionalType'], 'Dual Specialist')
        self.assertEqual(len(data['fitness']['weights']), 5)
        self.assertEqual(len(data['nutrition']['days']), 5)
        self.assertEqual(len(data['workouts']['history']), 6)  # two rounds of three routines
        self.assertIn('portal', data)
