"""Workout history in the shape frontend/js/pages/workouts.js stores:

    {"id", "routineId", "startedAt", "durationMin", "exercises": [{"ex", "sets": [{"weight", "reps"}]}]}
"""
import json
from datetime import datetime
from datetime import timezone as dt_timezone

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import ActiveWorkout, CustomRoutine, WorkoutSession, WorkoutSet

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
    return {'history': history_for(user), 'active': active.state if active else None, 'routines': routines_for(user)}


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


MAX_ROUTINES = 50
GOALS = {'', 'Strength', 'Muscle gain', 'Fat loss', 'Endurance'}


def routines_for(user):
    return [{'id': routine.client_id, 'name': routine.name, 'goal': routine.goal, 'description': routine.description,
             'exercises': routine.exercises} for routine in user.custom_routines.all()]


def _validate_routine(index, routine):
    where = f'Routine {index}'
    if not isinstance(routine, dict):
        raise ValidationError({'routines': f'{where} must be an object.'})
    if not isinstance(routine.get('id'), str) or not routine['id'].startswith('custom-') or len(routine['id']) > 80:
        raise ValidationError({'routines': f'{where} needs an id that starts with "custom-".'})
    name = routine.get('name')
    if not isinstance(name, str) or not name.strip() or len(name) > 80 or any(ch in name for ch in '<>'):
        raise ValidationError({'routines': f'{where} needs a name of at most 80 characters.'})
    if routine.get('goal', '') not in GOALS or len(str(routine.get('description', ''))) > 300:
        raise ValidationError({'routines': f'{where} has an invalid goal or description.'})
    exercises = routine.get('exercises')
    if not isinstance(exercises, list) or not 1 <= len(exercises) <= 20:
        raise ValidationError({'routines': f'{where} needs between 1 and 20 exercises.'})
    for item in exercises:
        if not isinstance(item, dict) or not isinstance(item.get('ex'), str) or not item['ex'] or len(item['ex']) > 80:
            raise ValidationError({'routines': f'{where} has an exercise without an id.'})
        sets, rest, weight = item.get('sets'), item.get('rest'), item.get('weight')
        if (not isinstance(sets, int) or isinstance(sets, bool) or not 1 <= sets <= 10
                or not isinstance(rest, int) or isinstance(rest, bool) or not 0 <= rest <= 600
                or not isinstance(weight, (int, float)) or isinstance(weight, bool) or not 0 <= weight <= 1000
                or not isinstance(item.get('reps'), str) or not item['reps'] or len(item['reps']) > 10):
            raise ValidationError({'routines': f'{where} has an exercise with invalid sets, reps, rest or weight.'})


@transaction.atomic
def replace_routines(user, routines):
    if not isinstance(routines, list) or len(routines) > MAX_ROUTINES:
        raise ValidationError({'routines': f'Send at most {MAX_ROUTINES} routines as a list.'})
    ids = set()
    for index, routine in enumerate(routines, start=1):
        _validate_routine(index, routine)
        if routine['id'] in ids:
            raise ValidationError({'routines': f'Routine {index} repeats an id.'})
        ids.add(routine['id'])
    user.custom_routines.all().delete()
    CustomRoutine.objects.bulk_create([
        CustomRoutine(user=user, client_id=routine['id'], name=routine['name'].strip(), goal=routine.get('goal', ''),
                      description=str(routine.get('description', '')).strip(), position=position,
                      exercises=[{key: item[key] for key in ('ex', 'sets', 'reps', 'rest', 'weight')} for item in routine['exercises']])
        for position, routine in enumerate(routines)
    ])
    return routines_for(user)
