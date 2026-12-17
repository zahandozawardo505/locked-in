"""Workout logging. A finished WorkoutSession holds the sets that were completed.

The exercise and routine catalogues still live in frontend/js/pages/workouts.js;
`exercise_id` and `routine_id` refer to those ids (for example "bench-press").
"""
from django.conf import settings
from django.db import models


class WorkoutSession(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='workout_sessions')
    client_id = models.CharField(max_length=80)
    routine_id = models.CharField(max_length=80)
    started_at = models.DateTimeField()
    duration_min = models.PositiveIntegerField()

    class Meta:
        ordering = ['started_at']
        constraints = [models.UniqueConstraint(fields=['user', 'client_id'], name='unique_workout_client_id')]

    def __str__(self):
        return f'{self.routine_id} on {self.started_at:%Y-%m-%d}'


class WorkoutSet(models.Model):
    session = models.ForeignKey(WorkoutSession, on_delete=models.CASCADE, related_name='sets')
    exercise_id = models.CharField(max_length=80)
    exercise_order = models.PositiveIntegerField()
    set_order = models.PositiveIntegerField()
    weight = models.FloatField()
    reps = models.PositiveIntegerField()

    class Meta:
        ordering = ['exercise_order', 'set_order']


class ActiveWorkout(models.Model):
    """The workout in progress, saved after every set so another device can resume it."""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='active_workout')
    state = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)


class CustomRoutine(models.Model):
    """A routine a member built from the exercise catalogue.

    `exercises` is a list like the built-in routines in workouts.js:
    [{"ex": "bench-press", "sets": 3, "reps": "8-10", "rest": 90, "weight": 40}].
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='custom_routines')
    client_id = models.CharField(max_length=80)
    name = models.CharField(max_length=80)
    goal = models.CharField(max_length=30, blank=True)
    description = models.CharField(max_length=300, blank=True)
    exercises = models.JSONField(default=list)
    position = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position', 'id']
        constraints = [models.UniqueConstraint(fields=['user', 'client_id'], name='unique_custom_routine_client_id')]

    def __str__(self):
        return self.name
