import re

from django.db import IntegrityError, transaction
from django.db.models import Count
from rest_framework.exceptions import ValidationError

from .models import CATEGORIES, Comment, Like, Post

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
            'createdAt': post.created_at.isoformat()}
