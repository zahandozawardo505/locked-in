import re

from django.db import IntegrityError, transaction
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import User

from .models import CATEGORIES, Comment, Like, Post, Report

POST_KEY = re.compile(r'^(p\d{1,10}|\d{1,10})$')
CATEGORY_ALIASES = {
    'workout': 'workouts',
    'question': 'questions',
}


def check_key(post_key):
    if not POST_KEY.match(post_key or ''):
        raise ValidationError({'post': 'Unknown post.'})
    if post_key.startswith('p') and not Post.objects.filter(pk=int(post_key[1:]), is_hidden=False).exists():
        raise ValidationError({'post': 'Unknown post.'})
    return post_key


def initials(name):
    return ''.join(part[0] for part in name.split()[:2]).upper()


def author_of(user):
    pro_profile = getattr(user, 'professional_profile', None) if user.is_professional else None
    role = pro_profile.professional_type if pro_profile else user.get_role_display()
    verified = bool(user.is_platform_admin or (pro_profile and pro_profile.verified))
    return {
        'id': str(user.pk),
        'name': user.full_name,
        'initials': initials(user.full_name),
        'role': role,
        'verified': verified,
    }


def comment_json(comment):
    return {'id': comment.pk, 'author': author_of(comment.author), 'text': comment.text, 'createdAt': comment.created_at.isoformat()}


def activity(post_keys, user):
    keys = [key for key in post_keys if POST_KEY.match(key)][:200]
    likes = dict(Like.objects.filter(post_key__in=keys).values_list('post_key').annotate(n=Count('id')))
    liked = set()
    if user.is_authenticated:
        liked = set(Like.objects.filter(post_key__in=keys, user=user).values_list('post_key', flat=True))
    comments = {}
    for comment in Comment.objects.filter(post_key__in=keys).select_related('author', 'author__professional_profile'):
        comments.setdefault(comment.post_key, []).append(comment_json(comment))
    return {key: {'likes': likes.get(key, 0), 'liked': key in liked, 'comments': comments.get(key, [])} for key in keys}


@transaction.atomic
def toggle_like(user, post_key):
    check_key(post_key)
    deleted, _ = Like.objects.filter(user=user, post_key=post_key).delete()
    if not deleted:
        try:
            Like.objects.create(user=user, post_key=post_key)
        except IntegrityError:
            pass
    return {'liked': not deleted, 'likes': Like.objects.filter(post_key=post_key).count()}


def add_comment(user, post_key, text):
    check_key(post_key)
    text = (text or '').strip()
    if not text or len(text) > 500:
        raise ValidationError({'text': 'Write a comment of up to 500 characters.'})
    return Comment.objects.create(post_key=post_key, author=user, text=text)


def create_post(user, category, content):
    content = (content or '').strip()
    normalized_category = CATEGORY_ALIASES.get((category or '').strip().lower(), (category or '').strip().lower())
    if normalized_category not in CATEGORIES:
        raise ValidationError({'category': 'Choose a category.'})
    if not content or len(content) > 3000:
        raise ValidationError({'content': 'Write a post of up to 3,000 characters.'})
    return Post.objects.create(author=user, category=normalized_category, content=content)


def post_json(post):
    return {'id': post.key, 'author': author_of(post.author), 'category': post.category, 'content': post.content,
            'createdAt': post.created_at.isoformat(), 'editedAt': post.edited_at.isoformat() if post.edited_at else None}


def _member_post(post_key):
    if not re.match(r'^p\d{1,10}$', post_key or ''):
        raise ValidationError({'post': 'Only posts written by members can be changed.'})
    return get_object_or_404(Post.objects.select_related('author'), pk=int(post_key[1:]), is_hidden=False)


def edit_post(user, post_key, category=None, content=None):
    post = _member_post(post_key)
    if post.author_id != user.id:
        raise PermissionDenied('You can only edit your own posts.')
    if content is not None:
        content = content.strip()
        if not content or len(content) > 3000:
            raise ValidationError({'content': 'Write a post of up to 3,000 characters.'})
        post.content = content
    if category is not None:
        normalized = CATEGORY_ALIASES.get(category.strip().lower(), category.strip().lower())
        if normalized not in CATEGORIES:
            raise ValidationError({'category': 'Choose a category.'})
        post.category = normalized
    post.edited_at = timezone.now()
    post.save(update_fields=['content', 'category', 'edited_at'])
    return post


def delete_post(user, post_key):
    """Authors delete their own posts; administrators hide any member post."""
    post = _member_post(post_key)
    if post.author_id == user.id:
        Comment.objects.filter(post_key=post_key).delete()
        Like.objects.filter(post_key=post_key).delete()
        post.delete()
        return 'deleted'
    if user.is_platform_admin:
        post.is_hidden = True
        post.save(update_fields=['is_hidden'])
        return 'hidden'
    raise PermissionDenied('You can only delete your own posts.')


# The labels of the report dialog on the community pages.
REPORT_REASONS = {'Spam or misleading content', 'Harassment or bullying', 'Dangerous health advice',
                  'Intellectual property violation', 'Fake account or bot', 'Other reason'}


def file_report(reporter, target_type, reason, details='', post_key='', user_id=None):
    if reason not in REPORT_REASONS:
        raise ValidationError({'reason': 'Choose a reason from the list.'})
    details = (details or '').strip()[:500]
    if target_type == Report.Target.POST:
        check_key(post_key)
        post = Post.objects.select_related('author').filter(pk=int(post_key[1:])).first() if post_key.startswith('p') else None
        target_user = post.author if post else None
        name = target_user.full_name if target_user else 'Sample post'
        preview = post.content[:300] if post else f'Sample post #{post_key}'
    elif target_type == Report.Target.USER:
        try:
            user_id = int(user_id)
        except (TypeError, ValueError):
            raise ValidationError({'userId': 'Unknown user.'})
        target_user = get_object_or_404(User, pk=user_id, is_active=True)
        name, preview = target_user.full_name, (target_user.bio or '')[:300]
        post_key = ''
    else:
        raise ValidationError({'targetType': 'Report a post or a user.'})
    if target_user and target_user.id == reporter.id:
        raise ValidationError({'detail': 'You cannot report yourself.'})
    report = Report.objects.create(reporter=reporter, target_type=target_type, post_key=post_key, target_user=target_user,
                                   target_name=name, reason=reason, details=details, content_preview=preview)
    return report_json(report)


def report_json(report):
    return {
        'id': report.id, 'targetType': report.target_type, 'postKey': report.post_key,
        'targetUserId': str(report.target_user_id) if report.target_user_id else None, 'targetName': report.target_name,
        'reason': report.reason, 'details': report.details, 'contentPreview': report.content_preview,
        'reportedBy': report.reporter.full_name, 'status': report.status, 'actionTaken': report.action_taken,
        'createdAt': report.created_at.isoformat(),
        'priority': 'high' if report.reason in ('Harassment or bullying', 'Dangerous health advice') else 'medium',
    }


def all_reports():
    return [report_json(report) for report in Report.objects.select_related('reporter')[:500]]


def update_report(admin, report_id, status, action_taken='', remove_content=False):
    report = get_object_or_404(Report.objects.select_related('reporter'), pk=report_id)
    if status not in Report.Status.values:
        raise ValidationError({'status': 'Unknown status.'})
    if remove_content and report.post_key.startswith('p'):
        Post.objects.filter(pk=int(report.post_key[1:])).update(is_hidden=True)
    report.status = status
    report.action_taken = (action_taken or '')[:300]
    report.resolved_at = timezone.now() if status == Report.Status.RESOLVED else None
    report.save(update_fields=['status', 'action_taken', 'resolved_at'])
    return report_json(report)


def public_profile(user_id):
    user = get_object_or_404(User.objects.select_related('professional_profile'), pk=user_id, is_active=True)
    posts = Post.objects.filter(author=user, is_hidden=False).select_related('author', 'author__professional_profile')
    keys = [post.key for post in posts]
    return {
        **author_of(user), 'bio': user.bio, 'memberSince': user.date_joined.strftime('%B %Y'),
        'isProfessional': user.is_professional,
        'postCount': len(keys), 'commentCount': Comment.objects.filter(author=user).count(),
        'likesReceived': Like.objects.filter(post_key__in=keys).count(),
        'recentPosts': [post_json(post) for post in posts[:5]],
    }
