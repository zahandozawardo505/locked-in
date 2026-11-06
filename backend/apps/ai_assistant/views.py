from dataclasses import asdict

from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.administration.models import SiteSettings

from . import services
from .models import Conversation
from .tools import schemas


class ChatView(APIView):
    """POST {message, conversationId?, page?} -> reply, actions, navigate, refresh."""
    throttle_scope = 'assistant'

    def post(self, request):
        if not SiteSettings.load().ai_assistant_enabled:
            raise PermissionDenied('The assistant is turned off by the site administrators.')
        data = request.data
        page = str(data.get('page') or '/')[:200]
        return Response(services.handle_message(request.user, data.get('message'), data.get('conversationId'), page))


class SettingsView(APIView):
    """GET or PATCH what the assistant may do with your data."""

    def get(self, request):
        return Response(services.settings_for(request.user))

    def patch(self, request):
        return Response(services.update_settings(request.user, request.data))


class ActionConfirmView(APIView):
    def post(self, request, action_id):
        return Response(services.resolve_action(request.user, action_id, confirm=True))


class ActionRejectView(APIView):
    def post(self, request, action_id):
        return Response(services.resolve_action(request.user, action_id, confirm=False))


class ConversationListView(APIView):
    def get(self, request):
        conversations = Conversation.objects.filter(user=request.user)[:20]
        return Response([{'id': item.pk, 'updatedAt': item.updated_at.isoformat()} for item in conversations])


class ConversationMessagesView(APIView):
    def get(self, request, conversation_id):
        return Response(services.conversation_messages(request.user, conversation_id))


class ToolsView(APIView):
    """The tool schemas a model is given. Useful while designing prompts and training data."""

    def get(self, request):
        return Response(schemas())


class ContextView(APIView):
    """Exactly what the engine would receive for a message from you on `?page=`."""

    def get(self, request):
        context = services.AssistantContext(
            message=request.query_params.get('message', ''),
            user={'name': request.user.full_name, 'activityLevel': request.user.activity_level or None, 'role': request.user.role},
            snapshot=services.snapshot_for(request.user) if services.settings_of(request.user).can_read_data else {},
            page=request.query_params.get('page', '/'),
            history=[],
            tools=schemas(),
        )
        return Response(asdict(context))
