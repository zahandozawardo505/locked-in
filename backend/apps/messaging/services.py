"""Messaging rules: who may talk to whom, and which files may be sent."""
import os

from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import User
from apps.coaching.models import Subscription
from apps.coaching.services import has_open_relationship

from .models import Message, Thread

MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
# Extension -> magic bytes the file must start with.
ALLOWED_FILES = {
    '.pdf': [b'%PDF-'],
    '.png': [b'\x89PNG\r\n\x1a\n'],
    '.jpg': [b'\xff\xd8\xff'],
    '.jpeg': [b'\xff\xd8\xff'],
    '.gif': [b'GIF87a', b'GIF89a'],
    '.webp': [b'RIFF'],
}


def check_attachment(upload):
    """Accept only small PDFs and images whose content matches their extension."""
    extension = os.path.splitext(upload.name)[1].lower()
    if extension not in ALLOWED_FILES:
        raise ValidationError({'attachment': 'Send a PDF or an image (PNG, JPG, GIF or WebP).'})
    if upload.size > MAX_ATTACHMENT_BYTES:
        raise ValidationError({'attachment': 'Files can be at most 5 MB.'})
    head = upload.read(12)
    upload.seek(0)
    if not any(head.startswith(magic) for magic in ALLOWED_FILES[extension]) or (extension == '.webp' and head[8:12] != b'WEBP'):
        raise ValidationError({'attachment': 'The file content does not match its type.'})
    return os.path.basename(upload.name)[:200]


def other_party(thread, user):
    return thread.professional if thread.member_id == user.id else thread.member


def message_json(message, user):
    return {
        'id': message.id, 'text': message.text, 'mine': message.sender_id == user.id,
        'senderName': message.sender.full_name, 'createdAt': message.created_at.isoformat(),
        'read': message.read_at is not None,
        'attachment': {'name': message.attachment_name, 'size': message.attachment_size,
                       'url': f'/api/messages/attachments/{message.id}/'} if message.attachment else None,
    }


def thread_json(thread, user, unread=0):
    other = other_party(thread, user)
    last = thread.messages.order_by('-created_at', '-id').select_related('sender').first()
    return {
        'id': thread.id, 'with': {'id': str(other.id), 'fullName': other.full_name, 'role': other.role},
        'canWrite': has_open_relationship(thread.member, thread.professional),
        'unread': unread, 'updatedAt': thread.updated_at.isoformat(),
        'last': message_json(last, user) if last else None,
    }


def threads_for(user):
    threads = (Thread.objects.filter(Q(member=user) | Q(professional=user))
               .select_related('member', 'professional')
               .annotate(unread_count=Count('messages', filter=Q(messages__read_at__isnull=True) & ~Q(messages__sender=user))))
    return [thread_json(thread, user, thread.unread_count) for thread in threads]


def contacts_for(user):
    """People this user may start a conversation with (open subscriptions)."""
    open_status = [Subscription.Status.PENDING, Subscription.Status.ACTIVE]
    if user.role == User.Role.PROFESSIONAL:
        people = User.objects.filter(subscriptions__plan__professional=user, subscriptions__status__in=open_status)
    else:
        people = User.objects.filter(coaching_plans__subscriptions__member=user, coaching_plans__subscriptions__status__in=open_status)
    return [{'id': str(person.id), 'fullName': person.full_name, 'role': person.role} for person in people.distinct()]


def open_thread(user, other_id):
    other = get_object_or_404(User, pk=other_id, is_active=True)
    if user.role == User.Role.PROFESSIONAL:
        member, professional = other, user
    else:
        member, professional = user, other
    if not has_open_relationship(member, professional):
        raise PermissionDenied('You can message a professional once you have requested or joined one of their plans.')
    thread, _ = Thread.objects.get_or_create(member=member, professional=professional)
    return thread_json(thread, user)


def thread_for(user, thread_id):
    thread = get_object_or_404(Thread.objects.select_related('member', 'professional'), pk=thread_id)
    if user.id not in (thread.member_id, thread.professional_id):
        raise PermissionDenied('This conversation belongs to someone else.')
    return thread


def messages_for(user, thread_id, after=0):
    thread = thread_for(user, thread_id)
    thread.messages.filter(read_at__isnull=True).exclude(sender=user).update(read_at=timezone.now())
    messages = thread.messages.filter(id__gt=after).select_related('sender')
    return {'thread': thread_json(thread, user), 'messages': [message_json(message, user) for message in messages]}


def send_message(user, thread_id, text='', upload=None):
    thread = thread_for(user, thread_id)
    if not has_open_relationship(thread.member, thread.professional):
        raise PermissionDenied('This coaching relationship has ended, so new messages are closed.')
    text = (text or '').strip()
    if not text and upload is None:
        raise ValidationError({'text': 'Write a message or attach a file.'})
    message = Message(thread=thread, sender=user, text=text[:2000])
    if upload is not None:
        message.attachment_name = check_attachment(upload)
        message.attachment_size = upload.size
        message.attachment = upload
    message.save()
    thread.save(update_fields=['updated_at'])
    return message_json(message, user)


def attachment_for(user, message_id):
    message = get_object_or_404(Message.objects.select_related('thread'), pk=message_id)
    if user.id not in (message.thread.member_id, message.thread.professional_id) or not message.attachment:
        raise PermissionDenied('You cannot open this file.')
    return message
