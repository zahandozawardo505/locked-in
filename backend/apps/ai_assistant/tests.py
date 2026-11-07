import re
from datetime import date, timedelta

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.administration.models import SiteSettings
from apps.progress import services as progress

from .engine import AssistantEngine, EngineReply, ToolCall


class ScriptedEngine(AssistantEngine):
    """Test engine: turns a few fixed sentences into tool calls so the
    permission, confirmation and saving pipeline can be tested without a model."""
    name = 'scripted'

    def reply(self, context):
        text = context.message
        if match := re.search(r'lost (\d+(?:\.\d+)?) kg', text):
            return EngineReply(text='Updating', tool_calls=[ToolCall('change_weight', {'delta_kg': -float(match.group(1))}), ToolCall('navigate', {'page': 'weight_history'})])
        if match := re.search(r'weigh (\d+(?:\.\d+)?) kg', text):
            return EngineReply(text='Logging', tool_calls=[ToolCall('log_weight', {'weight_kg': float(match.group(1))})])
        return EngineReply(text='OK')


@override_settings(AI_ASSISTANT_ENGINE='apps.ai_assistant.tests.ScriptedEngine')
class PipelineTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='A User')
        progress.log_weight(self.user, 80, day=date.today() - timedelta(days=3))
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def chat(self, message, **extra):
        return self.client.post('/api/assistant/chat/', {'message': message, 'page': '/profile', **extra}, format='json').json()

    def test_write_needs_permission_then_confirmation(self):
        result = self.chat('I lost 2 kg this week')
        self.assertEqual(result['navigate'], '/profile#history')
        action = result['actions'][0]
        self.assertEqual(action['status'], 'needs_permission')
        self.assertEqual(progress.latest_weight(self.user).weight_kg, 80)

        self.client.patch('/api/assistant/settings/', {'canEditData': True}, format='json')
        action = self.chat('I lost 2 kg', conversationId=result['conversationId'])['actions'][0]
        self.assertEqual(action['status'], 'needs_confirmation')
        confirmed = self.client.post(f"/api/assistant/actions/{action['id']}/confirm/").json()
        self.assertEqual(confirmed['action']['status'], 'done')
        self.assertEqual(confirmed['refresh'], ['fitness'])
        self.assertEqual(progress.latest_weight(self.user).weight_kg, 78)
        self.assertEqual(self.client.post(f"/api/assistant/actions/{action['id']}/confirm/").status_code, 400)

    def test_edits_without_confirmation_when_user_allows(self):
        self.client.patch('/api/assistant/settings/', {'canEditData': True, 'confirmChanges': False}, format='json')
        result = self.chat('I weigh 79.5 kg')
        self.assertEqual(result['actions'][0]['status'], 'done')
        self.assertEqual(result['refresh'], ['fitness'])
        self.assertEqual(progress.latest_weight(self.user).weight_kg, 79.5)

    def test_rejecting_an_action(self):
        self.client.patch('/api/assistant/settings/', {'canEditData': True}, format='json')
        action = self.chat('I weigh 79 kg')['actions'][0]
        self.assertEqual(self.client.post(f"/api/assistant/actions/{action['id']}/reject/").json()['action']['status'], 'rejected')
        self.assertEqual(progress.latest_weight(self.user).weight_kg, 80)

    def test_failed_tool_is_reported(self):
        self.client.patch('/api/assistant/settings/', {'canEditData': True, 'confirmChanges': False}, format='json')
        action = self.chat('I weigh 900 kg')['actions'][0]
        self.assertEqual(action['status'], 'failed')


class EchoToolEngine(AssistantEngine):
    """Test engine: asks for one read tool, then answers with what it got back."""
    name = 'test'

    def reply(self, context):
        if context.history and context.history[-1].role == 'tool':
            return EngineReply(text=f'Tool said: {context.history[-1].content}')
        return EngineReply(text='Checking', tool_calls=[ToolCall('get_today_nutrition', {}), ToolCall('not_a_tool', {})])


class AssistantTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='a@example.com', password='Training42', full_name='A User')
        progress.log_weight(self.user, 80, day=date.today() - timedelta(days=3))
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def chat(self, message, **extra):
        return self.client.post('/api/assistant/chat/', {'message': message, 'page': '/profile', **extra}, format='json').json()

    def test_default_engine_does_nothing(self):
        self.client.patch('/api/assistant/settings/', {'canEditData': True, 'confirmChanges': False}, format='json')
        for message in ['I lost 2 kg', 'I weigh 79 kg', 'show my progress', 'take me to the tracker']:
            result = self.chat(message)
            self.assertIn("isn't connected yet", result['reply']['text'])
            self.assertEqual(result['actions'], [])
            self.assertFalse(result.get('navigate'))
            self.assertFalse(result.get('refresh'))
        self.assertEqual(progress.latest_weight(self.user).weight_kg, 80)

    @override_settings(AI_ASSISTANT_ENGINE='apps.ai_assistant.tests.EchoToolEngine')
    def test_custom_engine_gets_read_tool_results(self):
        result = self.chat('How much did I eat?')
        self.assertTrue(result['reply']['text'].startswith('Tool said:'))
        self.assertIn("'cal': 0", result['reply']['text'])
        messages = self.client.get(f"/api/assistant/conversations/{result['conversationId']}/messages/").json()
        self.assertEqual([m['role'] for m in messages], ['user', 'assistant'])

    def test_read_permission_and_site_switch(self):
        self.client.patch('/api/assistant/settings/', {'canReadData': False}, format='json')
        self.assertEqual(self.client.get('/api/assistant/context/').json()['snapshot'], {})
        settings = SiteSettings.load()
        settings.ai_assistant_enabled = False
        settings.save()
        self.assertEqual(self.client.post('/api/assistant/chat/', {'message': 'hi'}, format='json').status_code, 403)

    def test_tool_schemas_are_published(self):
        names = {tool['name'] for tool in self.client.get('/api/assistant/tools/').json()}
        self.assertTrue({'log_weight', 'change_weight', 'add_meal', 'navigate', 'get_progress_summary'} <= names)

    def test_conversations_are_private(self):
        conversation_id = self.chat('hello')['conversationId']
        other = APIClient()
        other.force_authenticate(User.objects.create_user(email='b@example.com', password='Training42', full_name='B'))
        self.assertEqual(other.post('/api/assistant/chat/', {'message': 'hi', 'conversationId': conversation_id}, format='json').status_code, 404)
