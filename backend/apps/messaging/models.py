"""Messaging: private conversations between a member and a professional.

A Thread exists for one member and one professional. Either side can write while
the member has a pending or active coaching subscription with that professional.
A Message can carry one attachment (PDF or image). Files are stored under
MEDIA_ROOT but are never served directly: only the two participants can download
them through /api/messages/attachments/<id>/.
"""
from django.conf import settings
from django.db import models


class Thread(models.Model):
    member = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='member_threads')
    professional = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='professional_threads')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']
        constraints = [models.UniqueConstraint(fields=['member', 'professional'], name='one_thread_per_pair')]

    def __str__(self):
        return f'{self.member.full_name} <-> {self.professional.full_name}'


class Message(models.Model):
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    text = models.CharField(max_length=2000, blank=True)
    attachment = models.FileField(upload_to='messages/%Y/%m/', blank=True)
    attachment_name = models.CharField(max_length=200, blank=True)
    attachment_size = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['created_at', 'id']
