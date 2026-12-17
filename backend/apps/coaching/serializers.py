from decimal import Decimal

from rest_framework import serializers

from .models import CoachingPlan, Subscription


class PlanSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=CoachingPlan.Kind.choices, required=False)
    title = serializers.CharField(max_length=120)
    description = serializers.CharField(max_length=1000, allow_blank=True, required=False)
    price = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal('0'), max_value=Decimal('100000'))
    billing = serializers.ChoiceField(choices=['/mo', '/wk', 'one-time'], required=False)
    featured = serializers.BooleanField(required=False)
    active = serializers.BooleanField(required=False)
    includes = serializers.ListField(child=serializers.CharField(max_length=200, allow_blank=True), required=False, max_length=20)
    content = serializers.JSONField(required=False)


class SubscribeSerializer(serializers.Serializer):
    plan = serializers.IntegerField()
    goal = serializers.CharField(max_length=200, allow_blank=True, required=False, default='')
    note = serializers.CharField(max_length=1000, allow_blank=True, required=False, default='')


class StatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[Subscription.Status.ACTIVE, Subscription.Status.DECLINED,
                                              Subscription.Status.CANCELLED])
