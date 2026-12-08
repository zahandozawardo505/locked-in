from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Post


class PostListView(APIView):
    """GET: posts members wrote. POST {category, content}: write a post."""

    def get_permissions(self):
        return [AllowAny()] if self.request.method == 'GET' else [IsAuthenticated()]

    def get(self, request):
        posts = Post.objects.filter(is_hidden=False).select_related('author', 'author__professional_profile')[:100]
        return Response([services.post_json(post) for post in posts])

    def post(self, request):
        post = services.create_post(request.user, request.data.get('category'), request.data.get('content'))
        return Response(services.post_json(post), status=status.HTTP_201_CREATED)


class ActivityView(APIView):
    """GET ?posts=101,102,p3 returns like counts, your likes and comments for those posts."""
    permission_classes = [AllowAny]

    def get(self, request):
        keys = [key.strip() for key in request.query_params.get('posts', '').split(',') if key.strip()]
        return Response(services.activity(keys, request.user))


class LikeView(APIView):
    def post(self, request, post_key):
        return Response(services.toggle_like(request.user, post_key))


class CommentListView(APIView):
    def post(self, request, post_key):
        comment = services.add_comment(request.user, post_key, request.data.get('text'))
        return Response(services.comment_json(comment), status=status.HTTP_201_CREATED)
