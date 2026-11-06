from apps.progress import services as progress
from apps.workouts import services as workouts

from .registry import READ, WRITE, tool


@tool(
    name='get_progress_summary',
    description="Read the user's latest weight, weight change over the last 30 days, goals and recent workouts.",
    parameters={'type': 'object', 'properties': {}, 'additionalProperties': False},
    kind=READ,
    summarize=lambda: 'Read your progress summary',
)
def get_progress_summary(user):
    weights = list(user.weight_entries.order_by('-date')[:30])
    latest = weights[0] if weights else None
    oldest = weights[-1] if weights else None
    return {
        'latestWeightKg': latest.weight_kg if latest else None,
        'latestWeightDate': latest.date.isoformat() if latest else None,
        'changeKg': round(latest.weight_kg - oldest.weight_kg, 1) if latest and oldest and latest != oldest else 0,
        'goals': [{'id': goal.client_id, 'title': goal.title, 'current': goal.current, 'target': goal.target, 'unit': goal.unit}
                  for goal in user.goals.all()],
        'recentWorkouts': workouts.recent_summary(user),
    }


@tool(
    name='log_weight',
    description="Save the user's body weight in kilograms for a date (today if no date is given).",
    parameters={
        'type': 'object',
        'properties': {
            'weight_kg': {'type': 'number', 'minimum': 20, 'maximum': 500},
            'date': {'type': 'string', 'format': 'date', 'description': 'YYYY-MM-DD, not in the future'},
            'notes': {'type': 'string', 'maxLength': 200},
        },
        'required': ['weight_kg'],
        'additionalProperties': False,
    },
    kind=WRITE,
    summarize=lambda weight_kg, date=None, notes='': f'Log {weight_kg:g} kg{" on " + date if date else " for today"}',
    refresh=['fitness'],
)
def log_weight(user, weight_kg, date=None, notes=''):
    from datetime import date as date_type
    day = date_type.fromisoformat(date) if date else None
    entry = progress.log_weight(user, weight_kg, day=day, notes=notes or 'Logged by assistant')
    return {'id': entry.client_id, 'date': entry.date.isoformat(), 'weightKg': entry.weight_kg}


@tool(
    name='change_weight',
    description='Apply a weight change the user reports, such as "I lost 2 kg" (delta_kg = -2), to their latest weigh-in and save it for today.',
    parameters={
        'type': 'object',
        'properties': {'delta_kg': {'type': 'number', 'minimum': -50, 'maximum': 50}},
        'required': ['delta_kg'],
        'additionalProperties': False,
    },
    kind=WRITE,
    summarize=lambda delta_kg: f'Change your weight by {delta_kg:+g} kg from your last weigh-in',
    refresh=['fitness'],
)
def change_weight(user, delta_kg):
    previous = progress.latest_weight(user)
    entry = progress.change_weight_by(user, delta_kg, notes='Logged by assistant')
    return {'previousKg': previous.weight_kg if previous else None, 'newKg': entry.weight_kg, 'date': entry.date.isoformat()}


@tool(
    name='update_goal_progress',
    description='Set how far the user has got on one of their goals. Use get_progress_summary first to find the goal id.',
    parameters={
        'type': 'object',
        'properties': {'goal_id': {'type': 'string'}, 'current': {'type': 'number', 'minimum': 0, 'maximum': 100000}},
        'required': ['goal_id', 'current'],
        'additionalProperties': False,
    },
    kind=WRITE,
    summarize=lambda goal_id, current: f'Set goal progress to {current:g}',
    refresh=['fitness'],
)
def update_goal_progress(user, goal_id, current):
    goal = progress.set_goal_progress(user, goal_id, current)
    return {'id': goal.client_id, 'title': goal.title, 'current': goal.current, 'target': goal.target}
