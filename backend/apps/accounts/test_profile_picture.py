import base64
from io import BytesIO

from PIL import Image
from django.test import TestCase
from rest_framework.test import APIClient

from .models import User


def picture(fmt='PNG', size=(64, 64)):
    output = BytesIO()
    Image.new('RGB', size, '#c8a76a').save(output, format=fmt)
    mime = {'PNG': 'png', 'JPEG': 'jpeg', 'WEBP': 'webp'}[fmt]
    return f'data:image/{mime};base64,' + base64.b64encode(output.getvalue()).decode('ascii')


class ProfilePictureTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='picture@example.com', password='Training42', full_name='Picture Tester')
        self.other = User.objects.create_user(email='other@example.com', password='Training42', full_name='Other Tester')
        self.client = APIClient()
        self.client.force_authenticate(self.user)
        self.details = {'fullName': self.user.full_name, 'email': self.user.email, 'bio': '', 'activityLevel': ''}

    def save_picture(self, value):
        return self.client.patch('/api/auth/me/', {**self.details, 'profilePicture': value}, format='json')

    def test_supported_formats_are_reencoded_and_persisted_in_profile_and_bootstrap(self):
        """UT-09 (LI-SR-1.5, LI-SR-5.6): Upload PNG, JPEG, WEBP pictures."""
        for fmt in ['PNG', 'JPEG', 'WEBP']:
            result = self.save_picture(picture(fmt))
            self.assertEqual(result.status_code, 200)
            saved = result.json()['profilePicture']
            self.assertTrue(saved.startswith('data:image/jpeg;base64,'))
            with Image.open(BytesIO(base64.b64decode(saved.split(',')[1]))) as image:
                self.assertEqual(image.size, (64, 64))
                self.assertEqual(image.format, 'JPEG')
            self.user.refresh_from_db()
            self.assertEqual(self.user.profile_picture, saved)
            self.assertEqual(self.client.get('/api/auth/bootstrap/').json()['user']['profilePicture'], saved)
        self.other.refresh_from_db()
        self.assertEqual(self.other.profile_picture, '')

    def test_removing_picture_and_omitting_field_preserve_expected_state(self):
        """UT-10 (LI-SR-1.5): Keep or remove a picture."""
        self.save_picture(picture())
        result = self.client.patch('/api/auth/me/', self.details, format='json')
        self.assertTrue(result.json()['profilePicture'])
        self.assertEqual(self.save_picture('').json()['profilePicture'], '')
        self.user.refresh_from_db()
        self.assertEqual(self.user.profile_picture, '')

    def test_rejects_svg_external_urls_malformed_mislabeled_and_oversized_images(self):
        """UT-11 (LI-SR-1.5): Unsafe or invalid pictures."""
        good = self.save_picture(picture()).json()['profilePicture']
        for value in ['https://example.com/photo.jpg', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/jpeg;base64,not-valid',
                      picture().replace('image/png', 'image/jpeg'), picture(size=(513, 64))]:
            result = self.save_picture(value)
            self.assertEqual(result.status_code, 400)
            self.assertIn('profilePicture', result.json()['errors'])
            self.user.refresh_from_db()
            self.assertEqual(self.user.profile_picture, good)

    def test_guest_cannot_change_picture(self):
        """UT-12 (LI-SR-1.4): Guest edits a picture."""
        self.client.force_authenticate(None)
        self.assertEqual(self.save_picture(picture()).status_code, 403)
