"""Read and write a user's progress data.

The React profile dashboard works on one document
`{goals, weights, measurements, settings}` (see frontend/js/pages/fitness-data.js).
`export_for` builds that document from the database and `replace_from` saves
it back. The smaller functions below (`log_weight`, `change_weight_by`, ...)
are what the AI assistant's tools call.
"""
import uuid
from datetime import date as date_type

from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import GOAL_UNITS, Goal, Measurement, TrackerSettings, WeightEntry

MEASUREMENT_FIELDS = ['height', 'waist', 'chest', 'hips']
MAX_RECORDS = 1000


def _num(value):
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if number == number and abs(number) != float('inf') else None


def _parse_date(value):
    if not isinstance(value, str):
        return None
    try:
        return date_type.fromisoformat(value)
    except ValueError:
        return None


def _clean_number(value):
    return int(value) if float(value).is_integer() else round(value, 2)


# ── Export ─────────────────────────────────────────────────────────────────

def settings_of(user):
    settings, _ = TrackerSettings.objects.get_or_create(user=user)
    return settings


def export_for(user):
    settings = settings_of(user)
    return {
        'goals': [
            {
                'id': goal.client_id, 'title': goal.title, 'unit': goal.unit,
                'target': _clean_number(goal.target), 'current': _clean_number(goal.current),
                'deadline': goal.deadline.isoformat() if goal.deadline else '',
            }
            for goal in user.goals.all()
        ],
        'weights': [
            {'id': entry.client_id, 'date': entry.date.isoformat(), 'weight': _clean_number(entry.weight_kg), 'notes': entry.notes}
            for entry in user.weight_entries.all()
        ],
        'measurements': [
            {
                'id': entry.client_id, 'date': entry.date.isoformat(), 'notes': entry.notes,
                **{field: None if getattr(entry, field) is None else _clean_number(getattr(entry, field)) for field in MEASUREMENT_FIELDS},
            }
            for entry in user.measurements.all()
        ],
        'settings': {
            'weightUnit': settings.weight_unit, 'chartRange': settings.chart_range,
            'historyOrder': settings.history_order, 'showBio': settings.show_bio,
        },
    }


# ── Validation (mirrors validState in fitness-data.js) ─────────────────────

def validate_goal(record):
    errors = {}
    title = record.get('title')
    if not isinstance(title, str) or not 2 <= len(title.strip()) <= 80:
        errors['title'] = 'Use a title between 2 and 80 characters.'
    if record.get('unit') not in GOAL_UNITS:
        errors['unit'] = 'Choose a goal unit.'
    target, current = _num(record.get('target')), _num(record.get('current'))
    if target is None or not 0 < target <= 100000:
        errors['target'] = 'Enter a target greater than 0 and no more than 100,000.'
    if current is None or not 0 <= current <= 100000:
        errors['current'] = 'Enter progress between 0 and 100,000.'
    if record.get('deadline') and not _parse_date(record.get('deadline')):
        errors['deadline'] = 'Enter a valid deadline or leave it empty.'
    return errors


def _validate_log(record, today):
    errors = {}
    day = _parse_date(record.get('date'))
    if not day or day > today:
        errors['date'] = 'Choose a valid date that is not in the future.'
    notes = record.get('notes', '')
    if not isinstance(notes, str) or len(notes) > 200:
        errors['notes'] = 'Notes cannot exceed 200 characters.'
    return errors


def validate_weight(record, today=None):
    errors = _validate_log(record, today or date_type.today())
    weight = _num(record.get('weight'))
    if weight is None or not 20 <= weight <= 500:
        errors['weight'] = 'Enter a weight between 20 and 500 kg.'
    return errors


def validate_measurement(record, today=None):
    errors = _validate_log(record, today or date_type.today())
    values = {field: record.get(field) for field in MEASUREMENT_FIELDS}
    if all(value in ('', None) for value in values.values()):
        errors['height'] = 'Enter at least one measurement.'
    for field, value in values.items():
        if value in ('', None):
            continue
        low, high = (50, 250) if field == 'height' else (10, 300)
        number = _num(value)
        if number is None or not low <= number <= high:
            errors[field] = f'Enter {field} between {low} and {high} cm, or leave it empty.'
    return errors


def _validate_document(data, today):
    if not isinstance(data, dict):
        raise ValidationError({'detail': 'Send an object with goals, weights, measurements and settings.'})
    for key in ['goals', 'weights', 'measurements']:
        records = data.get(key)
        if not isinstance(records, list) or len(records) > MAX_RECORDS:
            raise ValidationError({key: f'Send {key} as a list of at most {MAX_RECORDS} records.'})
        ids = [record.get('id') if isinstance(record, dict) else None for record in records]
        if any(not isinstance(i, str) or not i or len(i) > 80 for i in ids) or len(set(ids)) != len(ids):
            raise ValidationError({key: 'Every record needs a unique id.'})
        validator = {'goals': validate_goal, 'weights': validate_weight, 'measurements': validate_measurement}[key]
        for index, record in enumerate(records):
            errors = validator(record) if key == 'goals' else validator(record, today)
            if errors:
                raise ValidationError({key: f'Record {index + 1}: {next(iter(errors.values()))}'})
        if key != 'goals':
            dates = [record['date'] for record in records]
            if len(set(dates)) != len(dates):
                raise ValidationError({key: 'Only one entry per date is allowed.'})
    settings = data.get('settings')
    if (not isinstance(settings, dict) or settings.get('weightUnit') not in ('kg', 'lb')
            or settings.get('chartRange') not in ('all', '30', '90')
            or settings.get('historyOrder') not in ('newest', 'oldest')
            or not isinstance(settings.get('showBio'), bool)):
        raise ValidationError({'settings': 'Settings are not valid.'})


# ── Writes ─────────────────────────────────────────────────────────────────

@transaction.atomic
def replace_from(user, data, today=None):
    """Replace all progress data with the document the React app sends."""
    _validate_document(data, today or date_type.today())
    user.goals.all().delete()
    user.weight_entries.all().delete()
    user.measurements.all().delete()
    Goal.objects.bulk_create([
        Goal(
            user=user, client_id=record['id'], title=record['title'].strip(), unit=record['unit'],
            target=_num(record['target']), current=_num(record['current']),
            deadline=_parse_date(record.get('deadline') or ''), position=index,
        )
        for index, record in enumerate(data['goals'])
    ])
    WeightEntry.objects.bulk_create([
        WeightEntry(user=user, client_id=record['id'], date=_parse_date(record['date']),
                    weight_kg=_num(record['weight']), notes=(record.get('notes') or '').strip())
        for record in data['weights']
    ])
    Measurement.objects.bulk_create([
        Measurement(
            user=user, client_id=record['id'], date=_parse_date(record['date']), notes=(record.get('notes') or '').strip(),
            **{field: None if record.get(field) in ('', None) else _num(record[field]) for field in MEASUREMENT_FIELDS},
        )
        for record in data['measurements']
    ])
    settings = settings_of(user)
    settings.weight_unit = data['settings']['weightUnit']
    settings.chart_range = data['settings']['chartRange']
    settings.history_order = data['settings']['historyOrder']
    settings.show_bio = data['settings']['showBio']
    settings.save()
    return export_for(user)


def latest_weight(user):
    return user.weight_entries.order_by('-date').first()


@transaction.atomic
def log_weight(user, weight_kg, day=None, notes=''):
    """Record a weigh-in. A second entry on the same day replaces the first."""
    day = day or date_type.today()
    record = {'date': day.isoformat(), 'weight': weight_kg, 'notes': notes}
    errors = validate_weight(record)
    if errors:
        raise ValidationError(errors)
    if user.weight_entries.count() >= MAX_RECORDS and not user.weight_entries.filter(date=day).exists():
        raise ValidationError({'weight': f'You can keep at most {MAX_RECORDS} weight entries.'})
    entry, _ = WeightEntry.objects.update_or_create(
        user=user, date=day,
        defaults={'weight_kg': round(float(weight_kg), 2), 'notes': notes.strip()[:200]},
        create_defaults={'client_id': f'weight-{uuid.uuid4()}', 'weight_kg': round(float(weight_kg), 2), 'notes': notes.strip()[:200]},
    )
    return entry


def change_weight_by(user, delta_kg, day=None, notes=''):
    """Apply a change such as "I lost 2 kg" to the most recent weigh-in."""
    previous = latest_weight(user)
    if previous is None:
        raise ValidationError({'weight': 'There is no earlier weigh-in to change. Log your current weight instead.'})
    return log_weight(user, previous.weight_kg + float(delta_kg), day=day, notes=notes)


def delete_weight(user, client_id):
    deleted, _ = user.weight_entries.filter(client_id=client_id).delete()
    return bool(deleted)


@transaction.atomic
def add_goal(user, title, unit, target, current=0, deadline=''):
    record = {'title': title, 'unit': unit, 'target': target, 'current': current, 'deadline': deadline}
    errors = validate_goal(record)
    if errors:
        raise ValidationError(errors)
    if user.goals.count() >= MAX_RECORDS:
        raise ValidationError({'title': f'You can keep at most {MAX_RECORDS} goals.'})
    return Goal.objects.create(
        user=user, client_id=f'goal-{uuid.uuid4()}', title=title.strip(), unit=unit, target=_num(target),
        current=_num(current), deadline=_parse_date(deadline or ''), position=user.goals.count(),
    )


def set_goal_progress(user, client_id, current):
    goal = user.goals.filter(client_id=client_id).first()
    if goal is None:
        raise ValidationError({'goal': 'That goal does not exist.'})
    value = _num(current)
    if value is None or not 0 <= value <= 100000:
        raise ValidationError({'current': 'Enter progress between 0 and 100,000.'})
    goal.current = value
    goal.save(update_fields=['current', 'updated_at'])
    return goal
