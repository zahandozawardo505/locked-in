"""Body progress tracking: goals, weigh-ins, body measurements and chart settings.

`client_id` keeps the id the React app gave each record, so the frontend can
edit and delete records it already shows without a lookup.
"""
from django.conf import settings
from django.db import models

GOAL_UNITS = ['sessions', 'minutes', 'km', 'kg', 'reps']


class Goal(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='goals')
    client_id = models.CharField(max_length=80)
    title = models.CharField(max_length=80)
    unit = models.CharField(max_length=10, choices=[(unit, unit) for unit in GOAL_UNITS])
    target = models.FloatField()
    current = models.FloatField(default=0)
    deadline = models.DateField(null=True, blank=True)
    position = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['position', 'id']
        constraints = [models.UniqueConstraint(fields=['user', 'client_id'], name='unique_goal_client_id')]

    def __str__(self):
        return f'{self.title} ({self.current}/{self.target} {self.unit})'


class WeightEntry(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='weight_entries')
    client_id = models.CharField(max_length=80)
    date = models.DateField()
    weight_kg = models.FloatField()
    notes = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date']
        verbose_name_plural = 'weight entries'
        constraints = [
            models.UniqueConstraint(fields=['user', 'date'], name='one_weight_per_day'),
            models.UniqueConstraint(fields=['user', 'client_id'], name='unique_weight_client_id'),
        ]

    def __str__(self):
        return f'{self.user_id} {self.date}: {self.weight_kg} kg'


class Measurement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='measurements')
    client_id = models.CharField(max_length=80)
    date = models.DateField()
    height = models.FloatField(null=True, blank=True)
    waist = models.FloatField(null=True, blank=True)
    chest = models.FloatField(null=True, blank=True)
    hips = models.FloatField(null=True, blank=True)
    notes = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date']
        constraints = [
            models.UniqueConstraint(fields=['user', 'date'], name='one_measurement_per_day'),
            models.UniqueConstraint(fields=['user', 'client_id'], name='unique_measurement_client_id'),
        ]


class TrackerSettings(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tracker_settings')
    weight_unit = models.CharField(max_length=2, choices=[('kg', 'kg'), ('lb', 'lb')], default='kg')
    chart_range = models.CharField(max_length=3, choices=[('all', 'all'), ('30', '30'), ('90', '90')], default='all')
    history_order = models.CharField(max_length=6, choices=[('newest', 'newest'), ('oldest', 'oldest')], default='newest')
    show_bio = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'tracker settings'
