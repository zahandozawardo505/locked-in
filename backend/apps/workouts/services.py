"""Workout history in the shape frontend/js/pages/workouts.js stores:

    {"id", "routineId", "startedAt", "durationMin", "exercises": [{"ex", "sets": [{"weight", "reps"}]}]}
"""
import json
from datetime import datetime
from datetime import timezone as dt_timezone

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import ActiveWorkout, WorkoutSession, WorkoutSet

MAX_SESSIONS = 5000
MAX_ACTIVE_BYTES = 200_000


def _clean(value):
    return int(value) if float(value).is_integer() else round(value, 2)


def history_for(user):
    sessions = user.workout_sessions.prefetch_related('sets')
    history = []
    for session in sessions:
        exercises = []
        for workout_set in session.sets.all():
            if not exercises or exercises[-1]['_order'] != workout_set.exercise_order:
                exercises.append({'_order': workout_set.exercise_order, 'ex': workout_set.exercise_id, 'sets': []})
            exercises[-1]['sets'].append({'weight': _clean(workout_set.weight), 'reps': workout_set.reps})
        history.append({
            'id': session.client_id,
            'routineId': session.routine_id,
            'startedAt': session.started_at.isoformat().replace('+00:00', 'Z'),
            'durationMin': session.duration_min,
            'exercises': [{'ex': item['ex'], 'sets': item['sets']} for item in exercises],
        })
    return history


def export_for(user):
    active = ActiveWorkout.objects.filter(user=user).first()
    return {'history': history_for(user), 'active': active.state if active else None}


def _parse_started(value):
    if not isinstance(value, str):
        return None
    try:
        parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError:
        return None
    return parsed if timezone.is_aware(parsed) else parsed.replace(tzinfo=dt_timezone.utc)


def _validate_history(history):
    if not isinstance(history, list) or len(history) > MAX_SESSIONS:
        raise ValidationError({'history': 'Send history as a list.'})
    ids = set()
    for index, session in enumerate(history, start=1):
        where = f'Session {index}'
        if not isinstance(session, dict):
            raise ValidationError({'history': f'{where} must be an object.'})
        if not isinstance(session.get('id'), str) or not session['id'] or len(session['id']) > 80 or session['id'] in ids:
            raise ValidationError({'history': f'{where} needs a unique id.'})
        ids.add(session['id'])
        if not isinstance(session.get('routineId'), str) or not session['routineId'] or len(session['routineId']) > 80:
            raise ValidationError({'history': f'{where} needs a routineId.'})
        if _parse_started(session.get('startedAt')) is None:
            raise ValidationError({'history': f'{where} has an invalid startedAt.'})
        duration = session.get('durationMin')
        if not isinstance(duration, int) or isinstance(duration, bool) or not 0 < duration <= 1440:
            raise ValidationError({'history': f'{where} needs a duration between 1 and 1440 minutes.'})
        exercises = session.get('exercises')
        if not isinstance(exercises, list) or len(exercises) > 100:
            raise ValidationError({'history': f'{where} has invalid exercises.'})
        for exercise in exercises:
            if not isinstance(exercise, dict) or not isinstance(exercise.get('ex'), str) or not isinstance(exercise.get('sets'), list) or len(exercise['sets']) > 100:
                raise ValidationError({'history': f'{where} has an invalid exercise.'})
            for workout_set in exercise['sets']:
                weight, reps = workout_set.get('weight') if isinstance(workout_set, dict) else None, workout_set.get('reps') if isinstance(workout_set, dict) else None
                if (not isinstance(weight, (int, float)) or isinstance(weight, bool) or not 0 <= weight <= 1000
                        or not isinstance(reps, int) or isinstance(reps, bool) or not 0 <= reps <= 1000):
                    raise ValidationError({'history': f'{where} has a set with an invalid weight or reps.'})


@transaction.atomic
def replace_history(user, history):
    _validate_history(history)
    user.workout_sessions.all().delete()
    for session_data in history:
        session = WorkoutSession.objects.create(
            user=user, client_id=session_data['id'], routine_id=session_data['routineId'],
            started_at=_parse_started(session_data['startedAt']), duration_min=session_data['durationMin'],
        )
        WorkoutSet.objects.bulk_create([
            WorkoutSet(session=session, exercise_id=exercise['ex'], exercise_order=exercise_index,
                       set_order=set_index, weight=workout_set['weight'], reps=workout_set['reps'])
            for exercise_index, exercise in enumerate(session_data['exercises'])
            for set_index, workout_set in enumerate(exercise['sets'])
        ])
    return history_for(user)


def save_active(user, state):
    if state is None:
        ActiveWorkout.objects.filter(user=user).delete()
        return None
    if not isinstance(state, dict) or len(json.dumps(state)) > MAX_ACTIVE_BYTES:
        raise ValidationError({'active': 'The workout in progress is not valid.'})
    ActiveWorkout.objects.update_or_create(user=user, defaults={'state': state})
    return state


def recent_summary(user, limit=5):
    """Short history used as context for the AI assistant."""
    sessions = user.workout_sessions.order_by('-started_at')[:limit]
    return [
        {'routineId': session.routine_id, 'date': session.started_at.date().isoformat(), 'durationMin': session.duration_min,
         'sets': session.sets.count()}
        for session in sessions
    ]
