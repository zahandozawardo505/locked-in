import shutil
import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.coaching.models import CoachingPlan, Subscription

MEDIA = tempfile.mkdtemp()


def client_for(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


@override_settings(MEDIA_ROOT=MEDIA)
class MessagingTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def setUp(self):
        self.pro = User.objects.create_user(email='pro@example.com', password='Coaching42', full_name='Coach Kim', role='professional')
        self.member = User.objects.create_user(email='m@example.com', password='Training42', full_name='Member One')
        self.plan = CoachingPlan.objects.create(professional=self.pro, title='Plan', price=50)
        self.pro_client = client_for(self.pro)
        self.member_client = client_for(self.member)

    def subscribe(self, status='active'):
        return Subscription.objects.create(member=self.member, plan=self.plan, status=status)

    def test_messages_need_a_subscription(self):
        """UT-109 (LI-SR-5.8): A member cannot message a professional without a subscription."""
        response = self.member_client.post('/api/messages/threads/', {'user': self.pro.id}, format='json')
        self.assertEqual(response.status_code, 403)
        self.subscribe('pending')
        self.assertEqual(self.member_client.get('/api/messages/threads/').json()['contacts'][0]['fullName'], 'Coach Kim')
        self.assertEqual(self.member_client.post('/api/messages/threads/', {'user': self.pro.id}, format='json').status_code, 201)

    def test_conversation_and_read_receipts(self):
        """UT-110 (LI-SR-5.8): Member and professional exchange messages; unread counts clear on open."""
        self.subscribe()
        thread = self.member_client.post('/api/messages/threads/', {'user': self.pro.id}, format='json').json()
        sent = self.member_client.post(f'/api/messages/threads/{thread["id"]}/messages/', {'text': 'Hi coach'}, format='json')
        self.assertEqual(sent.status_code, 201)
        self.assertEqual(self.pro_client.get('/api/messages/threads/').json()['threads'][0]['unread'], 1)
        opened = self.pro_client.get(f'/api/messages/threads/{thread["id"]}/messages/').json()
        self.assertEqual([m['text'] for m in opened['messages']], ['Hi coach'])
        self.assertEqual(self.pro_client.get('/api/messages/threads/').json()['threads'][0]['unread'], 0)
        self.pro_client.post(f'/api/messages/threads/{thread["id"]}/messages/', {'text': 'Welcome'}, format='json')
        newer = self.member_client.get(f'/api/messages/threads/{thread["id"]}/messages/?after={sent.json()["id"]}').json()
        self.assertEqual([m['text'] for m in newer['messages']], ['Welcome'])
        self.assertEqual(self.member_client.post(f'/api/messages/threads/{thread["id"]}/messages/', {'text': ' '}, format='json').status_code, 400)

    def test_pdf_attachment_only_for_participants(self):
        """UT-111 (LI-SR-5.8, LI-SR-1.4): A PDF is sent and only the two participants can download it."""
        self.subscribe()
        thread = self.member_client.post('/api/messages/threads/', {'user': self.pro.id}, format='json').json()
        pdf = SimpleUploadedFile('plan.pdf', b'%PDF-1.4 test file', content_type='application/pdf')
        sent = self.pro_client.post(f'/api/messages/threads/{thread["id"]}/messages/', {'text': 'Your plan', 'attachment': pdf}, format='multipart')
        self.assertEqual(sent.status_code, 201)
        url = sent.json()['attachment']['url']
        download = self.member_client.get(url)
        self.assertEqual(download.status_code, 200)
        self.assertEqual(b''.join(download.streaming_content), b'%PDF-1.4 test file')
        outsider = client_for(User.objects.create_user(email='o@example.com', password='Training42', full_name='Other'))
        self.assertEqual(outsider.get(url).status_code, 403)
        self.assertEqual(outsider.get(f'/api/messages/threads/{thread["id"]}/messages/').status_code, 403)

    def test_rejects_unsafe_files_and_closed_relationships(self):
        """UT-112 (LI-SR-5.8): Wrong file types are refused and cancelled subscriptions close the chat."""
        sub = self.subscribe()
        thread = self.member_client.post('/api/messages/threads/', {'user': self.pro.id}, format='json').json()
        url = f'/api/messages/threads/{thread["id"]}/messages/'
        fake = SimpleUploadedFile('virus.pdf', b'MZ not a pdf', content_type='application/pdf')
        self.assertEqual(self.member_client.post(url, {'attachment': fake}, format='multipart').status_code, 400)
        script = SimpleUploadedFile('run.exe', b'MZ', content_type='application/octet-stream')
        self.assertEqual(self.member_client.post(url, {'attachment': script}, format='multipart').status_code, 400)
        sub.status = 'cancelled'
        sub.save()
        self.assertEqual(self.member_client.post(url, {'text': 'Still there?'}, format='json').status_code, 403)
        self.assertFalse(self.member_client.get('/api/messages/threads/').json()['threads'][0]['canWrite'])
