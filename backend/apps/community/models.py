"""Community feed.

The feed shows sample posts that are defined in frontend/js/pages/community-posts.js
(ids such as "101") plus posts members write (stored in Post). Likes and
comments point at a `post_key` so they work for both: "101" for a sample post,
"p42" for Post #42.
"""
from django.conf import settings
from django.db import models

CATEGORIES = ['tips', 'nutrition', 'progress', 'questions', 'motivation', 'workouts']


class Post(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='community_posts')
    category = models.CharField(max_length=20, choices=[(category, category) for category in CATEGORIES])
    # Plain text. The frontend must escape it before rendering.
    content = models.TextField(max_length=3000)
    created_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(null=True, blank=True)
    is_hidden = models.BooleanField(default=False, help_text='Hidden by a moderator.')

    class Meta:
        ordering = ['-created_at']

    @property
    def key(self):
        return f'p{self.pk}'


class Comment(models.Model):
    post_key = models.CharField(max_length=20, db_index=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='community_comments')
    text = models.CharField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']


class Like(models.Model):
    post_key = models.CharField(max_length=20, db_index=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='community_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['post_key', 'user'], name='one_like_per_user_per_post')]


class Report(models.Model):
    """A member flags a post or another member. Administrators review it on /admin/reports."""
    class Target(models.TextChoices):
        POST = 'post', 'Post'
        USER = 'user', 'User'

    class Status(models.TextChoices):
        OPEN = 'open', 'Open'
        REVIEW = 'under-review', 'Under review'
        RESOLVED = 'resolved', 'Resolved'

    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reports_filed')
    target_type = models.CharField(max_length=10, choices=Target.choices)
    post_key = models.CharField(max_length=20, blank=True)
    target_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True,
                                    related_name='reports_received')
    target_name = models.CharField(max_length=100)
    reason = models.CharField(max_length=60)
    details = models.CharField(max_length=500, blank=True)
    content_preview = models.CharField(max_length=300, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    action_taken = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
