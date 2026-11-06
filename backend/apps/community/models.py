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
