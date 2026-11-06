"""Read and write the food diary.

The React tracker page works on `{days: [{date, sample, meals: [...]}], targets}`
(see frontend/js/pages/nutrition-history.js). `add_meal` and `day_totals` are
used by the AI assistant's tools.
"""
from datetime import date as date_type

from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import Meal, NutritionDay, NutritionTargets

NUTRIENTS = {'cal': 'calories', 'protein': 'protein', 'carbs': 'carbs', 'fat': 'fat'}
MAX_DAYS = 3660
MAX_MEALS_PER_DAY = 1000


def _num(value):
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if number == number and abs(number) != float('inf') else None


def _clean(value):
    return int(value) if float(value).is_integer() else round(value, 2)


def export_for(user):
    targets = NutritionTargets.objects.filter(user=user).first()
    days = user.nutrition_days.prefetch_related('meals')
    return {
        'targets': None if targets is None else {
            'calories': _clean(targets.calories), 'protein': _clean(targets.protein),
            'carbs': _clean(targets.carbs), 'fat': _clean(targets.fat),
        },
        'days': [
            {
                'date': day.date.isoformat(),
                'sample': day.is_sample,
                'meals': [
                    {'id': meal.client_id, 'name': meal.name, **{short: _clean(getattr(meal, field)) for short, field in NUTRIENTS.items()}}
                    for meal in day.meals.all()
                ],
            }
            for day in days
        ],
    }


def validate_meal(meal):
    errors = {}
    name = meal.get('name')
    if not isinstance(name, str) or not name.strip() or len(name) > 100:
        errors['name'] = 'Enter a food name of up to 100 characters.'
    for short in NUTRIENTS:
        value = _num(meal.get(short))
        limit = 5000 if short == 'cal' else 500
        if value is None or not 0 <= value <= limit:
            errors[short] = f'Enter {short} between 0 and {limit}.'
    return errors


def _validate_document(data):
    if not isinstance(data, dict) or not isinstance(data.get('days'), list) or len(data['days']) > MAX_DAYS:
        raise ValidationError({'days': 'Send days as a list.'})
    dates = set()
    for day in data['days']:
        if not isinstance(day, dict):
            raise ValidationError({'days': 'Each day must be an object.'})
        try:
            parsed = date_type.fromisoformat(day.get('date'))
        except (TypeError, ValueError):
            raise ValidationError({'days': 'Each day needs a YYYY-MM-DD date.'})
        if parsed in dates:
            raise ValidationError({'days': 'Each date can appear only once.'})
        dates.add(parsed)
        if not isinstance(day.get('sample'), bool) or not isinstance(day.get('meals'), list) or len(day['meals']) > MAX_MEALS_PER_DAY:
            raise ValidationError({'days': f'Day {day.get("date")} is not valid.'})
        ids = set()
        for meal in day['meals']:
            if not isinstance(meal, dict) or not isinstance(meal.get('id'), int) or isinstance(meal.get('id'), bool) or meal['id'] <= 0 or meal['id'] in ids:
                raise ValidationError({'days': f'Meals on {day["date"]} need unique positive ids.'})
            ids.add(meal['id'])
            if errors := validate_meal(meal):
                raise ValidationError({'days': f'{day["date"]}: {next(iter(errors.values()))}'})
    targets = data.get('targets')
    if targets is not None and (not isinstance(targets, dict) or any(_num(targets.get(name)) is None or _num(targets.get(name)) < 0 for name in ['calories', 'protein', 'carbs', 'fat'])):
        raise ValidationError({'targets': 'Targets must be numbers of 0 or more.'})


@transaction.atomic
def replace_from(user, data):
    _validate_document(data)
    user.nutrition_days.all().delete()
    for day_data in data['days']:
        day = NutritionDay.objects.create(user=user, date=date_type.fromisoformat(day_data['date']), is_sample=day_data['sample'])
        Meal.objects.bulk_create([
            Meal(day=day, client_id=meal['id'], name=meal['name'].strip(), position=index,
                 **{field: _num(meal[short]) for short, field in NUTRIENTS.items()})
            for index, meal in enumerate(day_data['meals'])
        ])
    targets = data.get('targets')
    if targets is None:
        NutritionTargets.objects.filter(user=user).delete()
    else:
        NutritionTargets.objects.update_or_create(user=user, defaults={name: _num(targets[name]) for name in ['calories', 'protein', 'carbs', 'fat']})
    return export_for(user)


@transaction.atomic
def add_meal(user, name, cal, protein=0, carbs=0, fat=0, day=None):
    """Add one food to a day's diary (today by default)."""
    meal = {'name': name, 'cal': cal, 'protein': protein, 'carbs': carbs, 'fat': fat}
    if errors := validate_meal(meal):
        raise ValidationError(errors)
    day_obj, _ = NutritionDay.objects.get_or_create(user=user, date=day or date_type.today())
    if day_obj.meals.count() >= MAX_MEALS_PER_DAY:
        raise ValidationError({'name': 'This day already has the maximum number of meals.'})
    next_id = (day_obj.meals.order_by('-client_id').values_list('client_id', flat=True).first() or 0) + 1
    return Meal.objects.create(
        day=day_obj, client_id=next_id, name=name.strip(), position=day_obj.meals.count(),
        **{field: _num(meal[short]) for short, field in NUTRIENTS.items()},
    )


def day_totals(user, day=None):
    day_obj = user.nutrition_days.filter(date=day or date_type.today()).first()
    totals = {'cal': 0, 'protein': 0, 'carbs': 0, 'fat': 0}
    if day_obj:
        for meal in day_obj.meals.all():
            for short, field in NUTRIENTS.items():
                totals[short] += getattr(meal, field)
    return {key: _clean(value) for key, value in totals.items()}
