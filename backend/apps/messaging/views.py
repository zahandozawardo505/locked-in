from django.http import FileResponse
from rest_framework import serializers, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services


class OpenThreadSerializer(serializers.Serializer):
    user = serializers.IntegerField()


class ThreadsView(APIView):
    def get(self, request):
        return Response({'threads': services.threads_for(request.user), 'contacts': services.contacts_for(request.user)})

    def post(self, request):
        serializer = OpenThreadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(services.open_thread(request.user, serializer.validated_data['user']), status=status.HTTP_201_CREATED)


class MessagesView(APIView):
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request, thread_id):
        try:
            after = int(request.query_params.get('after', 0))
        except ValueError:
            after = 0
        return Response(services.messages_for(request.user, thread_id, after))

    def post(self, request, thread_id):
        message = services.send_message(request.user, thread_id, request.data.get('text', ''), request.FILES.get('attachment'))
        return Response(message, status=status.HTTP_201_CREATED)


class AttachmentView(APIView):
    def get(self, request, message_id):
        message = services.attachment_for(request.user, message_id)
        response = FileResponse(message.attachment.open('rb'), as_attachment=True, filename=message.attachment_name)
        response['X-Content-Type-Options'] = 'nosniff'
        return response
