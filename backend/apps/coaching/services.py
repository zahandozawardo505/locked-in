"""Coaching rules: who may create plans, subscribe, and accept or cancel."""
import json

from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import User

from .models import CoachingPlan, Subscription

MAX_CONTENT_BYTES = 50_000


def clean_sections(content):
    """Keep only {"sections": [{"title": str, "items": [str]}]} and enforce a size limit."""
    if content in (None, ''):
        return {'sections': []}
    if not isinstance(content, dict) or not isinstance(content.get('sections', []), list):
        raise ValidationError({'content': 'Plan content must be a list of sections.'})
    sections = []
    for section in content.get('sections', []):
        if not isinstance(section, dict):
            raise ValidationError({'content': 'Each section needs a title and items.'})
        title = str(section.get('title', '')).strip()[:120]
        items = [str(item).strip()[:300] for item in section.get('items', []) if str(item).strip()]
        if title or items:
            sections.append({'title': title or 'Section', 'items': items[:50]})
    cleaned = {'sections': sections[:40]}
    if len(json.dumps(cleaned)) > MAX_CONTENT_BYTES:
        raise ValidationError({'content': 'The plan content is too long.'})
    return cleaned


def plan_json(plan, *, with_content=False, owner=False):
    data = {
        'id': plan.id, 'kind': plan.kind, 'title': plan.title, 'description': plan.description,
        'price': float(plan.price), 'billing': plan.billing, 'featured': plan.featured, 'active': plan.is_active,
        'includes': plan.includes, 'professional': {'id': str(plan.professional_id), 'fullName': plan.professional.full_name},
    }
    if with_content or owner:
        data['content'] = plan.content or {'sections': []}
    if owner:
        subs = list(plan.subscriptions.all())
        data['pendingCount'] = sum(1 for sub in subs if sub.status == Subscription.Status.PENDING)
        data['activeCount'] = sum(1 for sub in subs if sub.status == Subscription.Status.ACTIVE)
    return data


def subscription_json(sub, *, for_professional=False):
    active = sub.status == Subscription.Status.ACTIVE
    data = {
        'id': sub.id, 'status': sub.status, 'goal': sub.goal, 'note': sub.note,
        'createdAt': sub.created_at.isoformat(), 'decidedAt': sub.decided_at.isoformat() if sub.decided_at else None,
        'plan': plan_json(sub.plan, with_content=active or for_professional),
    }
    if for_professional:
        data['member'] = {'id': str(sub.member_id), 'fullName': sub.member.full_name, 'email': sub.member.email}
    return data


def professional_or_404(professional_id):
    return get_object_or_404(User.objects.select_related('professional_profile'), pk=professional_id,
                             role=User.Role.PROFESSIONAL, is_active=True)


def public_profile(professional_id, viewer=None):
    pro = professional_or_404(professional_id)
    profile = getattr(pro, 'professional_profile', None)
    application = profile.application if profile else {}
    plans = pro.coaching_plans.filter(is_active=True).select_related('professional')
    mine = {}
    if viewer is not None and viewer.is_authenticated:
        for sub in Subscription.objects.filter(member=viewer, plan__professional=pro).order_by('created_at'):
            mine[sub.plan_id] = sub.status
    return {
        'id': str(pro.id), 'fullName': pro.full_name, 'bio': pro.bio,
        'professionalType': profile.professional_type if profile else '', 'verified': bool(profile and profile.verified),
        'experience': application.get('experience', ''), 'specialties': application.get('specialties', ''),
        'certifications': application.get('certifications', ''),
        'plans': [{**plan_json(plan), 'mySubscription': mine.get(plan.id)} for plan in plans],
    }


def plans_for_owner(user):
    return [plan_json(plan, owner=True) for plan in
            user.coaching_plans.select_related('professional').prefetch_related('subscriptions')]


def _apply_plan_fields(plan, data):
    for field in ('kind', 'title', 'description', 'price', 'billing', 'featured'):
        if field in data:
            setattr(plan, field, data[field])
    if 'active' in data:
        plan.is_active = data['active']
    if 'includes' in data:
        plan.includes = [str(item).strip()[:200] for item in data['includes'] if str(item).strip()][:20]
    if 'content' in data:
        plan.content = clean_sections(data['content'])


def create_plan(user, data):
    plan = CoachingPlan(professional=user, content={'sections': []})
    _apply_plan_fields(plan, data)
    plan.save()
    return plan_json(plan, owner=True)


def update_plan(user, plan_id, data):
    plan = get_object_or_404(CoachingPlan, pk=plan_id, professional=user)
    _apply_plan_fields(plan, data)
    plan.save()
    return plan_json(plan, owner=True)


def delete_plan(user, plan_id):
    """Delete a plan nobody joined; a plan with subscribers is paused so their history stays."""
    plan = get_object_or_404(CoachingPlan, pk=plan_id, professional=user)
    if plan.subscriptions.exists():
        plan.is_active = False
        plan.save(update_fields=['is_active', 'updated_at'])
        return 'paused'
    plan.delete()
    return 'deleted'


def subscribe(member, plan_id, goal='', note=''):
    if member.role != User.Role.MEMBER:
        raise PermissionDenied('Only member accounts can subscribe to a plan.')
    plan = get_object_or_404(CoachingPlan.objects.select_related('professional'), pk=plan_id, is_active=True)
    try:
        with transaction.atomic():
            sub = Subscription.objects.create(member=member, plan=plan, goal=goal[:200], note=note[:1000])
    except IntegrityError:
        raise ValidationError({'detail': 'You already have a request or subscription for this plan.'})
    return subscription_json(sub)


def subscriptions_for_member(member):
    subs = Subscription.objects.filter(member=member).select_related('plan__professional')
    return [subscription_json(sub) for sub in subs]


def subscribers_for_professional(user):
    subs = Subscription.objects.filter(plan__professional=user).select_related('plan__professional', 'member')
    return [subscription_json(sub, for_professional=True) for sub in subs]


ALLOWED = {
    # (who, from status) -> statuses they may move to
    ('professional', Subscription.Status.PENDING): {Subscription.Status.ACTIVE, Subscription.Status.DECLINED},
    ('professional', Subscription.Status.ACTIVE): {Subscription.Status.CANCELLED},
    ('member', Subscription.Status.PENDING): {Subscription.Status.CANCELLED},
    ('member', Subscription.Status.ACTIVE): {Subscription.Status.CANCELLED},
}


def change_status(user, subscription_id, status):
    sub = get_object_or_404(Subscription.objects.select_related('plan__professional', 'member'), pk=subscription_id)
    if sub.member_id == user.id:
        who = 'member'
    elif sub.plan.professional_id == user.id:
        who = 'professional'
    else:
        raise PermissionDenied('This subscription belongs to someone else.')
    if status not in ALLOWED.get((who, sub.status), set()):
        raise ValidationError({'status': f'A {sub.status} subscription cannot be changed to {status}.'})
    sub.status = status
    sub.decided_at = timezone.now()
    sub.save(update_fields=['status', 'decided_at'])
    return subscription_json(sub, for_professional=who == 'professional')


def has_open_relationship(member, professional):
    """Messaging is allowed while a subscription is pending or active."""
    return Subscription.objects.filter(member=member, plan__professional=professional,
                                       status__in=[Subscription.Status.PENDING, Subscription.Status.ACTIVE]).exists()
