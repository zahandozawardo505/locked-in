"""Coaching: professionals publish plans, members subscribe to them.

A CoachingPlan is a priced offer (a workout plan, a meal plan or full coaching)
written by a professional. `content` holds the plan itself as sections of items,
for example {"sections": [{"title": "Day 1 - Push", "items": ["Bench press 4x8"]}]}.
A Subscription links a member to a plan. The professional accepts or declines it;
the member can cancel it. Members only see `content` while their subscription is active.
"""
from django.conf import settings
from django.db import models
from django.db.models import Q


class CoachingPlan(models.Model):
    class Kind(models.TextChoices):
        WORKOUT = 'workout', 'Workout plan'
        MEAL = 'meal', 'Meal plan'
        COACHING = 'coaching', 'Coaching'

    professional = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='coaching_plans')
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.COACHING)
    title = models.CharField(max_length=120)
    description = models.CharField(max_length=1000, blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    billing = models.CharField(max_length=12, default='/mo')
    featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    includes = models.JSONField(default=list, blank=True)
    content = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['price', 'id']

    def __str__(self):
        return f'{self.title} by {self.professional.full_name}'


class Subscription(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Waiting for the professional'
        ACTIVE = 'active', 'Active'
        DECLINED = 'declined', 'Declined'
        CANCELLED = 'cancelled', 'Cancelled'

    member = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='subscriptions')
    plan = models.ForeignKey(CoachingPlan, on_delete=models.CASCADE, related_name='subscriptions')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    goal = models.CharField(max_length=200, blank=True)
    note = models.CharField(max_length=1000, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    decided_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [models.UniqueConstraint(fields=['member', 'plan'], condition=Q(status__in=['pending', 'active']),
                                               name='one_open_subscription_per_plan')]

    def __str__(self):
        return f'{self.member.full_name} -> {self.plan.title} ({self.status})'
