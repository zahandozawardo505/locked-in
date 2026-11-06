"""Storage for the AI companion.

Conversations and messages are kept so the model can use earlier turns and so
the AI team can review real conversations (with consent) when building
training data. Every change the assistant makes to a user's data is recorded
as an AssistantAction, so it can be shown, confirmed, audited and undone.
"""
from django.conf import settings
from django.db import models


class AssistantSettings(models.Model):
    """What a user allows the assistant to do. Changed from the assistant panel."""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assistant_settings')
    can_read_data = models.BooleanField(default=True, help_text='Use my goals, weight and meals to answer.')
    can_edit_data = models.BooleanField(default=False, help_text='Log weight, meals and goal progress for me.')
    confirm_changes = models.BooleanField(default=True, help_text='Ask me before saving any change.')
    allow_training_use = models.BooleanField(default=False, help_text='My anonymised chats may be used to improve the model.')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'assistant settings'


class Conversation(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assistant_conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']


class Message(models.Model):
    class Role(models.TextChoices):
        USER = 'user', 'User'
        ASSISTANT = 'assistant', 'Assistant'
        TOOL = 'tool', 'Tool result'

    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=10, choices=Role.choices)
    content = models.TextField(max_length=4000)
    # Page the user was on, tool name and arguments, model name, latency, etc.
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at', 'id']


class AssistantAction(models.Model):
    class Status(models.TextChoices):
        NEEDS_PERMISSION = 'needs_permission', 'Needs permission'
        NEEDS_CONFIRMATION = 'needs_confirmation', 'Waiting for confirmation'
        DONE = 'done', 'Done'
        REJECTED = 'rejected', 'Rejected by user'
        FAILED = 'failed', 'Failed'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assistant_actions')
    message = models.ForeignKey(Message, on_delete=models.SET_NULL, null=True, blank=True, related_name='actions')
    tool = models.CharField(max_length=60)
    arguments = models.JSONField(default=dict)
    summary = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=Status.choices)
    result = models.JSONField(default=dict, blank=True)
    error = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
