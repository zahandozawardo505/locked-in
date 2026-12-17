from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsPlatformAdmin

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


class PostDetailView(APIView):
    """PATCH {category?, content?}: edit your own post. DELETE: remove your own post (admins hide any)."""

    def patch(self, request, post_key):
        post = services.edit_post(request.user, post_key, request.data.get('category'), request.data.get('content'))
        return Response(services.post_json(post))

    def delete(self, request, post_key):
        return Response({'result': services.delete_post(request.user, post_key)})


class ReportListView(APIView):
    """POST: any member reports a post or a user. GET: administrators list every report."""

    def get_permissions(self):
        return [IsPlatformAdmin()] if self.request.method == 'GET' else [IsAuthenticated()]

    def get(self, request):
        return Response(services.all_reports())

    def post(self, request):
        data = request.data
        report = services.file_report(request.user, data.get('targetType'), data.get('reason'), data.get('details', ''),
                                      str(data.get('postKey') or ''), data.get('userId'))
        return Response(report, status=status.HTTP_201_CREATED)


class ReportDetailView(APIView):
    permission_classes = [IsPlatformAdmin]

    def patch(self, request, report_id):
        data = request.data
        return Response(services.update_report(request.user, report_id, data.get('status'), data.get('actionTaken', ''),
                                               bool(data.get('removeContent'))))


class MemberProfileView(APIView):
    """Public community profile: name, role, bio, counts and recent posts."""
    permission_classes = [AllowAny]

    def get(self, request, user_id):
        return Response(services.public_profile(user_id))
